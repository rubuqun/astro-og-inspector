import type { DevToolbarMetadata, DevToolbarPlacement } from 'astro';
import { defineToolbarApp } from 'astro/toolbar';
import { site } from 'astro:config/client';
import { loadImages } from './image-loader.js';
import { readPageMetadata } from './page-metadata.js';
import { createPanel, type ImageItem } from './panel.js';
import { PANEL_STYLES } from './panel-styles.js';
import { describeImageSource } from './url-utils.js';

const VALID_PLACEMENTS = new Set<DevToolbarPlacement>([
	'bottom-left',
	'bottom-center',
	'bottom-right',
]);

function isPlacement(value: string | null | undefined): value is DevToolbarPlacement {
	return typeof value === 'string' && VALID_PLACEMENTS.has(value as DevToolbarPlacement);
}

// Astro 7.5.1 exposes `onToolbarPlacementUpdated` for live changes and
// `DevToolbarMetadata.__astro_dev_toolbar__.placement` for the static `astro.config`
// value, but provides no public getter for the effective initial placement when the
// user has overridden it in the toolbar Settings UI. Read the rendered toolbar attribute
// first so user overrides are respected without accessing undocumented localStorage keys,
// then fall back to the public config metadata if the internal DOM structure differs.
function getInitialToolbarPlacement(): DevToolbarPlacement | undefined {
	const renderedPlacement = document
		.querySelector('astro-dev-toolbar')
		?.shadowRoot?.querySelector('#dev-toolbar-root')
		?.getAttribute('data-placement');

	if (isPlacement(renderedPlacement)) {
		return renderedPlacement;
	}

	const configuredPlacement = (window as unknown as Partial<DevToolbarMetadata>)
		.__astro_dev_toolbar__?.placement;

	return isPlacement(configuredPlacement) ? configuredPlacement : undefined;
}

// Coalesces overlapping Astro navigation events and <head> mutations into one refresh.
const REFRESH_DEBOUNCE_MS = 100;

export default defineToolbarApp({
	init(canvas, app) {
		const styleElement = document.createElement('style');
		styleElement.textContent = PANEL_STYLES;

		const panel = createPanel();
		const windowElement = panel.element;

		const initialPlacement = getInitialToolbarPlacement();
		if (initialPlacement) {
			windowElement.placement = initialPlacement;
		}

		canvas.append(styleElement, windowElement);

		let isOpen = false;
		let imagesSignature = '';
		let refreshTimer: number | undefined;
		// Only image requests are cancellable; the listeners below live as long as the app.
		let imageLoadController: AbortController | null = null;

		panel.setPageUrl(window.location.href);
		panel.setSiteConfigured(Boolean(site));

		const refresh = (force: boolean): void => {
			window.clearTimeout(refreshTimer);

			const pageUrl = window.location.href;
			const baseUri = document.baseURI;
			const metadata = readPageMetadata(document.head);

			panel.setPageUrl(pageUrl);
			panel.setSiteConfigured(Boolean(site));
			panel.setTags(metadata.tags);

			const presentFormats = new Set(metadata.tags.map((tag) => tag.format));
			const items: ImageItem[] = metadata.images.map((image) => ({
				id: image.id,
				format: image.format,
				rootName: image.rootName,
				rawUrl: image.url,
				source: describeImageSource(image.url, baseUri, pageUrl),
			}));

			// Unchanged image declarations keep their loaded thumbnails and trigger no requests.
			const signature = JSON.stringify(
				items.map((item) => [item.id, item.format, item.rootName, item.rawUrl, item.source.href]),
			);
			if (!force && signature === imagesSignature) {
				panel.setFormatPresence(presentFormats);
				return;
			}
			imagesSignature = signature;

			imageLoadController?.abort();
			const controller = new AbortController();
			imageLoadController = controller;

			panel.setImages(items, presentFormats);
			loadImages(
				items.flatMap((item) =>
					item.source.href ? [{ id: item.id, href: item.source.href }] : [],
				),
				(id, state) => panel.setImageState(id, state),
				controller.signal,
			);
		};

		const scheduleRefresh = (): void => {
			if (!isOpen) {
				// Closed panels do no work; the next open reads fresh data anyway.
				return;
			}
			window.clearTimeout(refreshTimer);
			refreshTimer = window.setTimeout(() => refresh(false), REFRESH_DEBOUNCE_MS);
		};

		const headObserver = new MutationObserver(scheduleRefresh);

		const handleOutsideClick = (event: MouseEvent): void => {
			const clickedInsideToolbar = event
				.composedPath()
				.some(
					(node) => node instanceof Element && node.tagName.toLowerCase() === 'astro-dev-toolbar',
				);

			if (!clickedInsideToolbar) {
				app.toggleState({ state: false });
			}
		};

		app.onToggled(({ state }) => {
			if (state === isOpen) {
				return;
			}
			isOpen = state;

			if (state) {
				refresh(true);
				headObserver.observe(document.head, {
					childList: true,
					subtree: true,
					attributes: true,
					attributeFilter: ['content', 'property', 'name'],
				});
				document.addEventListener('click', handleOutsideClick, true);
			} else {
				headObserver.disconnect();
				window.clearTimeout(refreshTimer);
				imageLoadController?.abort();
				imageLoadController = null;
				document.removeEventListener('click', handleOutsideClick, true);
			}
		});

		app.onToolbarPlacementUpdated(({ placement }) => {
			windowElement.placement = placement;
		});

		document.addEventListener('astro:after-swap', scheduleRefresh);
		document.addEventListener('astro:page-load', scheduleRefresh);
	},
});
