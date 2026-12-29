import type { DevToolbarMetadata, DevToolbarPlacement } from 'astro';
import { defineToolbarApp } from 'astro/toolbar';
import { base, site } from 'astro:config/client';
import { createFileInfoClient, type PublicFileInfo } from './file-info.js';
import { createImageOverview, type OverviewModel } from './image-overview.js';
import { loadImages, type ImageLoadState } from './image-loader.js';
import { OVERVIEW_STYLES } from './overview-styles.js';
import { resourceKey, type ResourceFileInfo } from './overview-model.js';
import { readPageMetadata, type MetadataTag } from './page-metadata.js';
import { createPanel, type ImageItem } from './panel.js';
import { PANEL_STYLES } from './panel-styles.js';
import { createSocialCardsDialog, type SocialCardsModel } from './social-cards.js';
import { SOCIAL_CARDS_STYLES } from './social-cards-styles.js';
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
const MAX_CACHED_RESOURCE_SIZES = 500;

export default defineToolbarApp({
	init(canvas, app, server) {
		const styleElement = document.createElement('style');
		styleElement.textContent = PANEL_STYLES + OVERVIEW_STYLES + SOCIAL_CARDS_STYLES;

		const panel = createPanel();
		const windowElement = panel.element;
		const fileInfoClient = createFileInfoClient(server);

		const initialPlacement = getInitialToolbarPlacement();
		if (initialPlacement) {
			windowElement.placement = initialPlacement;
		}

		let isOpen = false;
		let imagesSignature = '';
		let refreshTimer: number | undefined;
		// Only image requests are cancellable; the listeners below live as long as the app.
		let imageLoadController: AbortController | null = null;

		// Shared by the Inspector thumbnails, Image Overview, and Social Cards Preview.
		let currentTags: readonly MetadataTag[] = [];
		let currentItems: readonly ImageItem[] = [];
		const imageStates = new Map<number, ImageLoadState>();
		// Browser-reported sizes survive reopening because cached images produce no new entries.
		const resourceSizes = new Map<string, number>();
		// Public file information reported by the dev server, by resource key.
		const publicFileInfo = new Map<string, PublicFileInfo>();
		let fileInfoController: AbortController | null = null;
		let fileInfoPending = false;
		let dialogsUpdateQueued = false;

		const overview = createImageOverview({
			fallbackFocus: windowElement,
			onClose: () => {
				fileInfoController?.abort();
				fileInfoController = null;
				fileInfoPending = false;
			},
		});

		const socialCards = createSocialCardsDialog({
			fallbackFocus: windowElement,
		});

		canvas.append(styleElement, windowElement, overview.element, socialCards.element);

		const buildOverviewModel = (): OverviewModel => {
			const fileInfo = new Map<string, ResourceFileInfo>();
			for (const item of currentItems) {
				if (item.source.href === null) {
					continue;
				}
				const key = resourceKey(item.source.href);
				const publicInfo = publicFileInfo.get(key);
				const browserSize = resourceSizes.get(key);
				if (publicInfo) {
					fileInfo.set(key, { size: publicInfo.size, modified: publicInfo.modified });
				} else if (browserSize !== undefined) {
					fileInfo.set(key, { size: browserSize, modified: null });
				}
			}

			return {
				pageUrl: window.location.href,
				pageOrigin: window.location.origin,
				images: currentItems,
				states: imageStates,
				fileInfo,
				fileInfoPending,
			};
		};

		const buildSocialCardsModel = (): SocialCardsModel => ({
			pageUrl: window.location.href,
			configuredSite: site,
			configuredBase: base,
			tags: currentTags,
			images: currentItems,
			states: imageStates,
		});

		const updateOverview = (): void => {
			if (overview.isOpen()) {
				overview.update(buildOverviewModel());
			}
		};

		const updateSocialCards = (): void => {
			if (socialCards.isOpen()) {
				socialCards.update(buildSocialCardsModel());
			}
		};

		// Image results can arrive in bursts; one render per microtask is enough.
		const scheduleDialogsUpdate = (): void => {
			if (dialogsUpdateQueued) {
				return;
			}
			dialogsUpdateQueued = true;
			queueMicrotask(() => {
				dialogsUpdateQueued = false;
				updateOverview();
				updateSocialCards();
			});
		};

		// Only same-origin URLs are ever sent to the dev server, as pathnames.
		const requestFileInfo = (): void => {
			fileInfoController?.abort();
			const controller = new AbortController();
			fileInfoController = controller;

			const pathByKey = new Map<string, string>();
			for (const item of currentItems) {
				if (item.source.href === null) {
					continue;
				}
				const url = new URL(item.source.href);
				if (url.origin === window.location.origin && url.protocol !== 'data:') {
					pathByKey.set(resourceKey(item.source.href), url.pathname);
				}
			}

			const paths = [...new Set(pathByKey.values())];
			if (paths.length === 0) {
				publicFileInfo.clear();
				fileInfoPending = false;
				return;
			}

			fileInfoPending = true;
			void fileInfoClient.request(paths, controller.signal).then((results) => {
				if (controller.signal.aborted) {
					return;
				}
				publicFileInfo.clear();
				for (const [key, path] of pathByKey) {
					const info = results.get(path);
					if (info) {
						publicFileInfo.set(key, info);
					}
				}
				fileInfoPending = false;
				updateOverview();
			});
		};

		panel.setPageUrl(window.location.href);
		panel.setSiteConfigured(Boolean(site));

		panel.onImagesClick((button) => {
			if (!isOpen) {
				return;
			}
			socialCards.close({ restoreFocus: false });
			overview.open(button);
			requestFileInfo();
			updateOverview();
		});

		panel.onSocialCardsClick((button) => {
			if (!isOpen) {
				return;
			}
			overview.close({ restoreFocus: false });
			socialCards.open(button);
			updateSocialCards();
		});

		const refresh = (force: boolean): void => {
			window.clearTimeout(refreshTimer);

			const pageUrl = window.location.href;
			const baseUri = document.baseURI;
			const metadata = readPageMetadata(document.head);
			currentTags = metadata.tags;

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
			currentItems = items;

			// Unchanged image declarations keep their loaded thumbnails and trigger no requests.
			const signature = JSON.stringify(
				items.map((item) => [item.id, item.format, item.rootName, item.rawUrl, item.source.href]),
			);
			if (force || signature !== imagesSignature) {
				imagesSignature = signature;

				imageLoadController?.abort();
				const controller = new AbortController();
				imageLoadController = controller;
				imageStates.clear();

				panel.setImages(items, presentFormats);
				loadImages(
					items.flatMap((item) =>
						item.source.href ? [{ id: item.id, href: item.source.href }] : [],
					),
					(id, state) => {
						imageStates.set(id, state);
						panel.setImageState(id, state);
						scheduleDialogsUpdate();
					},
					controller.signal,
					(key, bytes) => {
						if (resourceSizes.size >= MAX_CACHED_RESOURCE_SIZES) {
							const oldest = resourceSizes.keys().next().value;
							if (oldest !== undefined) {
								resourceSizes.delete(oldest);
							}
						}
						resourceSizes.set(resourceKey(key), bytes);
						scheduleDialogsUpdate();
					},
				);
			} else {
				panel.setFormatPresence(presentFormats);
			}

			// Open dialogs follow navigation and development updates.
			if (overview.isOpen()) {
				requestFileInfo();
				updateOverview();
			}
			updateSocialCards();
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
		const observeHead = (): void => {
			headObserver.disconnect();
			headObserver.observe(document.head, {
				childList: true,
				subtree: true,
				attributes: true,
				attributeFilter: ['content', 'property', 'name'],
			});
		};

		const handleAfterSwap = (): void => {
			if (!isOpen) {
				return;
			}
			observeHead();
			overview.ensureModal();
			socialCards.ensureModal();
			queueMicrotask(() => {
				if (isOpen) {
					overview.ensureModal();
					socialCards.ensureModal();
				}
			});
			scheduleRefresh();
		};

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
				observeHead();
				document.addEventListener('click', handleOutsideClick, true);
			} else {
				overview.close({ restoreFocus: false });
				socialCards.close({ restoreFocus: false });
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

		document.addEventListener('astro:after-swap', handleAfterSwap);
		document.addEventListener('astro:page-load', scheduleRefresh);
	},
});
