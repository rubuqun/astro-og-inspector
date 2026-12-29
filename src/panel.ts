import {
	FORMAT_LABELS,
	LOCALHOST_URL_MESSAGE,
	LOCAL_NETWORK_URL_MESSAGE,
	OG_INSPECTOR_ICON,
	PACKAGE_VERSION,
	PANEL_TITLE,
	SITE_NOT_SET_MESSAGE,
} from './constants.js';
import {
	BOOK_ICON,
	CODE_ICON,
	COPY_ICON,
	GRID_ICON,
	HEART_ICON,
	IMAGE_ICON,
	INFO_ICON,
	WARNING_ICON,
	errorIcon,
} from './icons.js';
import type { ImageLoadState } from './image-loader.js';
import type { MetadataFormat, MetadataTag } from './page-metadata.js';
import { classifyLocalUrl, type ImageSource } from './url-utils.js';

export interface ImageItem {
	readonly id: number;
	readonly format: MetadataFormat;
	readonly rootName: string;
	readonly rawUrl: string;
	readonly source: ImageSource;
}

export interface Panel {
	readonly element: HTMLElementTagNameMap['astro-dev-toolbar-window'];
	setPageUrl(url: string): void;
	setSiteConfigured(configured: boolean): void;
	setTags(tags: readonly MetadataTag[]): void;
	/** Replaces the image summary and resets every image to its initial (loading) state. */
	setImages(items: readonly ImageItem[], presentFormats: ReadonlySet<MetadataFormat>): void;
	/** Updates placeholder states when format presence changes without touching loaded thumbnails. */
	setFormatPresence(presentFormats: ReadonlySet<MetadataFormat>): void;
	setImageState(id: number, state: ImageLoadState): void;
	/** Registers the handler for the Images button; it receives the button for focus restoration. */
	onImagesClick(handler: (button: HTMLButtonElement) => void): void;
	/** Registers the handler for the Social Cards button; it receives the button for focus restoration. */
	onSocialCardsClick(handler: (button: HTMLButtonElement) => void): void;
}

interface CellRefs {
	readonly thumb: HTMLElement;
	readonly filename: HTMLElement;
	readonly detail: HTMLElement;
	readonly query: HTMLElement;
}

const FORMATS: readonly MetadataFormat[] = ['og', 'twitter'];
const TOOLTIP_ID = 'og-inspector-tooltip';
const COPY_FEEDBACK_MS = 1500;

function createElement<Tag extends keyof HTMLElementTagNameMap>(
	tag: Tag,
	className?: string,
	text?: string,
): HTMLElementTagNameMap[Tag] {
	const element = document.createElement(tag);
	if (className) {
		element.className = className;
	}
	if (text !== undefined) {
		// textContent keeps page-controlled values as plain text.
		element.textContent = text;
	}
	return element;
}

function createIconButton(label: string, icon: string, kind: string): HTMLButtonElement {
	const button = createElement('button', 'og-button');
	button.type = 'button';
	button.dataset['kind'] = kind;
	button.dataset['iconOnly'] = '';
	button.dataset['tooltip'] = label;
	button.setAttribute('aria-label', label);
	button.innerHTML = icon;
	return button;
}

function createLabelButton(label: string, icon: string, action: string): HTMLButtonElement {
	const button = createElement('button', 'og-button');
	button.type = 'button';
	button.dataset['action'] = action;
	button.innerHTML = icon;
	button.append(label);
	return button;
}

function formatTagCount(count: number): string {
	return `${count} ${count === 1 ? 'tag' : 'tags'}`;
}

export function createPanel(): Panel {
	const windowElement = document.createElement('astro-dev-toolbar-window');
	windowElement.setAttribute('role', 'region');
	windowElement.setAttribute('aria-labelledby', 'og-inspector-title');

	// Header.
	const headerElement = createElement('header', 'og-header');
	const titleGroupElement = createElement('div', 'og-title-group');
	const iconElement = createElement('span', 'og-icon');
	iconElement.setAttribute('aria-hidden', 'true');
	iconElement.innerHTML = OG_INSPECTOR_ICON;
	const titleElement = createElement('h1', 'og-title', PANEL_TITLE);
	titleElement.id = 'og-inspector-title';
	titleGroupElement.append(
		iconElement,
		titleElement,
		createElement('span', 'og-version', `v${PACKAGE_VERSION}`),
	);

	const urlGroupElement = createElement('div', 'og-url-group');
	const pageUrlElement = createElement('span', 'og-page-url');
	const siteInfoElement = createElement('button', 'og-badge');
	siteInfoElement.type = 'button';
	siteInfoElement.dataset['kind'] = 'info';
	siteInfoElement.dataset['tooltip'] = SITE_NOT_SET_MESSAGE;
	siteInfoElement.setAttribute('aria-label', SITE_NOT_SET_MESSAGE);
	siteInfoElement.hidden = true;
	siteInfoElement.innerHTML = INFO_ICON;
	urlGroupElement.append(pageUrlElement, siteInfoElement);
	headerElement.append(titleGroupElement, urlGroupElement);

	// Body.
	const bodyElement = createElement('div', 'og-body');
	const imagesElement = createElement('div', 'og-images');
	imagesElement.setAttribute('role', 'group');
	imagesElement.setAttribute('aria-label', 'Social images');
	const tagsElement = createElement('div', 'og-tags');
	tagsElement.tabIndex = 0;
	tagsElement.setAttribute('role', 'region');
	tagsElement.setAttribute('aria-label', 'Metadata tags');

	const emptyElement = createElement('div', 'og-empty');
	const emptyIconElement = createElement('span', 'og-empty-icon');
	emptyIconElement.setAttribute('aria-hidden', 'true');
	emptyIconElement.innerHTML = CODE_ICON;
	emptyElement.append(
		emptyIconElement,
		createElement('h2', 'og-empty-title', 'No social metadata found'),
		createElement('p', 'og-empty-text', 'Add og:* or twitter:* meta tags to the page head.'),
	);
	bodyElement.append(imagesElement, tagsElement, emptyElement);

	// Footer.
	const footerElement = createElement('footer', 'og-footer');
	const countElement = createElement('span', 'og-count');
	const actionsElement = createElement('div', 'og-actions');
	const imagesButton = createLabelButton('Images', IMAGE_ICON, 'images');
	const socialCardsButton = createLabelButton('Social Cards', GRID_ICON, 'social-cards');
	actionsElement.append(
		imagesButton,
		socialCardsButton,
		createIconButton('Documentation', BOOK_ICON, 'documentation'),
		createIconButton('Sponsor on GitHub', HEART_ICON, 'sponsor'),
	);
	footerElement.append(countElement, actionsElement);

	let imagesClickHandler: ((button: HTMLButtonElement) => void) | null = null;
	let socialCardsClickHandler: ((button: HTMLButtonElement) => void) | null = null;
	imagesButton.addEventListener('click', () => imagesClickHandler?.(imagesButton));
	socialCardsButton.addEventListener('click', () => socialCardsClickHandler?.(socialCardsButton));

	const tooltipElement = createElement('div', 'og-tooltip');
	tooltipElement.id = TOOLTIP_ID;
	tooltipElement.setAttribute('role', 'tooltip');
	tooltipElement.hidden = true;

	const liveRegionElement = createElement('div', 'og-sr-only');
	liveRegionElement.setAttribute('role', 'status');
	liveRegionElement.setAttribute('aria-live', 'polite');

	windowElement.append(
		headerElement,
		bodyElement,
		footerElement,
		tooltipElement,
		liveRegionElement,
	);

	// Tooltips.
	let tooltipTarget: HTMLElement | null = null;
	let lastPointerType = 'mouse';
	let copyFeedbackTimer: number | undefined;

	const findTooltipTarget = (node: EventTarget | null): HTMLElement | null =>
		node instanceof Element ? node.closest<HTMLElement>('[data-tooltip]') : null;

	const hideTooltip = (): void => {
		tooltipTarget?.removeAttribute('aria-describedby');
		tooltipTarget = null;
		tooltipElement.hidden = true;
	};

	const showTooltip = (target: HTMLElement, text = target.dataset['tooltip'] ?? ''): void => {
		if (!target.isConnected || target.hidden || text === '') {
			hideTooltip();
			return;
		}

		if (tooltipTarget !== target) {
			tooltipTarget?.removeAttribute('aria-describedby');
		}
		tooltipTarget = target;
		target.setAttribute('aria-describedby', TOOLTIP_ID);
		tooltipElement.dataset['tone'] = target.dataset['tooltipTone'] ?? 'dark';
		tooltipElement.textContent = text;
		tooltipElement.hidden = false;

		// Positioned relative to the window (fixed, so it is the containing block).
		const hostRect = windowElement.getBoundingClientRect();
		const targetRect = target.getBoundingClientRect();
		const width = tooltipElement.offsetWidth;
		const height = tooltipElement.offsetHeight;
		const originX = hostRect.left + windowElement.clientLeft - windowElement.scrollLeft;
		const originY = hostRect.top + windowElement.clientTop - windowElement.scrollTop;
		const maxLeft = Math.max(8, windowElement.clientWidth - width - 8);
		const left = Math.min(
			Math.max(targetRect.left + targetRect.width / 2 - width / 2 - originX, 8),
			maxLeft,
		);
		let top = targetRect.bottom + 6 - originY;
		if (top + height > windowElement.clientHeight - 4) {
			top = Math.max(4, targetRect.top - 6 - height - originY);
		}
		tooltipElement.style.left = `${left}px`;
		tooltipElement.style.top = `${top}px`;
	};

	windowElement.addEventListener('pointerover', (event) => {
		lastPointerType = event.pointerType;
		const target = findTooltipTarget(event.target);
		if (target && event.pointerType !== 'touch') {
			showTooltip(target);
		}
	});

	windowElement.addEventListener('pointerout', (event) => {
		const target = findTooltipTarget(event.target);
		if (!target || event.pointerType === 'touch') {
			return;
		}
		if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) {
			return;
		}
		if (target === tooltipTarget) {
			hideTooltip();
		}
	});

	windowElement.addEventListener('pointerdown', (event) => {
		lastPointerType = event.pointerType;
		if (event.pointerType !== 'touch') {
			return;
		}
		// Touch has no hover: a tap toggles the tooltip, a tap elsewhere dismisses it.
		const target = findTooltipTarget(event.target);
		if (target && target !== tooltipTarget) {
			showTooltip(target);
		} else {
			hideTooltip();
		}
	});

	windowElement.addEventListener('focusin', (event) => {
		const target = findTooltipTarget(event.target);
		// Only keyboard focus shows tooltips; pointer focus is handled by hover and tap.
		if (target?.matches(':focus-visible')) {
			showTooltip(target);
		}
	});

	windowElement.addEventListener('focusout', (event) => {
		if (findTooltipTarget(event.target) === tooltipTarget) {
			hideTooltip();
		}
	});

	windowElement.addEventListener('keydown', (event) => {
		if (event.key === 'Escape' && !tooltipElement.hidden) {
			hideTooltip();
		}
	});

	tagsElement.addEventListener('scroll', hideTooltip, { passive: true });

	// Header setters.
	const setPageUrl = (url: string): void => {
		pageUrlElement.textContent = url;
		pageUrlElement.title = url;
	};

	const setSiteConfigured = (configured: boolean): void => {
		siteInfoElement.hidden = configured;
		if (configured && tooltipTarget === siteInfoElement) {
			hideTooltip();
		}
	};

	// Tag list.
	let renderedTags: readonly MetadataTag[] = [];
	let tagsSignature = '';

	const getActiveFocusKey = (): string | null => {
		const root = windowElement.getRootNode();
		const active = 'activeElement' in root ? (root.activeElement as Element | null) : null;
		if (active && tagsElement.contains(active)) {
			return active.getAttribute('data-focus-key');
		}
		return null;
	};

	const createRow = (tag: MetadataTag): HTMLLIElement => {
		const row = createElement('li', 'og-row');
		const nameElement = createElement('span', 'og-tag-name', tag.name);
		const valueElement = createElement('span', 'og-tag-value');
		valueElement.append(createElement('span', 'og-tag-text', tag.value));

		const localKind = classifyLocalUrl(tag.value);
		if (localKind) {
			const message = localKind === 'localhost' ? LOCALHOST_URL_MESSAGE : LOCAL_NETWORK_URL_MESSAGE;
			const warning = createElement('span', 'og-badge');
			warning.dataset['kind'] = 'warning';
			warning.dataset['tooltip'] = message;
			warning.dataset['focusKey'] = `${tag.index}:warning`;
			warning.tabIndex = 0;
			warning.setAttribute('role', 'img');
			warning.setAttribute('aria-label', `${message} (${tag.name})`);
			warning.innerHTML = WARNING_ICON;
			valueElement.append(warning);
		}

		const copyButton = createElement('button', 'og-copy');
		copyButton.type = 'button';
		copyButton.dataset['copyIndex'] = String(tag.index);
		copyButton.dataset['focusKey'] = `${tag.index}:copy`;
		copyButton.dataset['tooltip'] = 'Copy value';
		copyButton.dataset['tooltipTone'] = 'light';
		copyButton.setAttribute('aria-label', `Copy value of ${tag.name}`);
		copyButton.innerHTML = COPY_ICON;

		row.append(nameElement, valueElement, copyButton);
		return row;
	};

	const setTags = (tags: readonly MetadataTag[]): void => {
		const signature = JSON.stringify(tags.map((tag) => [tag.format, tag.name, tag.value]));
		if (signature === tagsSignature) {
			return;
		}
		tagsSignature = signature;
		renderedTags = tags;

		// Rebuilding the list must not reset the user's scroll position or keyboard focus.
		const scrollTop = tagsElement.scrollTop;
		const focusKey = getActiveFocusKey();

		const sections = FORMATS.map((format) => {
			const section = createElement('section', 'og-section');
			const heading = createElement('h2', 'og-section-title', FORMAT_LABELS[format]);
			section.append(heading);

			const formatTags = tags.filter((tag) => tag.format === format);
			if (formatTags.length === 0) {
				section.append(createElement('p', 'og-no-metadata', 'No metadata'));
			} else {
				const list = createElement('ul', 'og-row-list');
				list.append(...formatTags.map(createRow));
				section.append(list);
			}
			return section;
		});

		tagsElement.replaceChildren(...sections);
		tagsElement.scrollTop = scrollTop;

		if (focusKey) {
			tagsElement
				.querySelector<HTMLElement>(`[data-focus-key="${focusKey}"]`)
				?.focus({ preventScroll: true });
		}
		if (tooltipTarget && !tooltipTarget.isConnected) {
			hideTooltip();
		}

		const hasTags = tags.length > 0;
		bodyElement.toggleAttribute('data-empty', !hasTags);
		countElement.textContent = formatTagCount(tags.length);
		imagesButton.disabled = !hasTags;
		socialCardsButton.disabled = !hasTags;
	};

	tagsElement.addEventListener('click', (event) => {
		const button =
			event.target instanceof Element ? event.target.closest<HTMLElement>('.og-copy') : null;
		const tag = renderedTags[Number(button?.dataset['copyIndex'])];
		if (!button || !tag) {
			return;
		}

		void (async () => {
			let message = 'Copied';
			try {
				if (!navigator.clipboard) {
					throw new Error('Clipboard API is unavailable.');
				}
				await navigator.clipboard.writeText(tag.value);
			} catch {
				// Insecure origins and denied permissions must not break the panel.
				message = 'Copy failed';
			}

			liveRegionElement.textContent = `${message}: ${tag.name}`;
			showTooltip(button, message);
			window.clearTimeout(copyFeedbackTimer);
			copyFeedbackTimer = window.setTimeout(() => {
				if (tooltipTarget !== button) {
					return;
				}
				if (lastPointerType === 'touch') {
					hideTooltip();
				} else {
					showTooltip(button);
				}
			}, COPY_FEEDBACK_MS);
		})();
	});

	// Image summary.
	let cells = new Map<number, CellRefs>();
	let missingImageCells = new Map<MetadataFormat, { root: HTMLElement; refs: CellRefs }>();
	let currentPresentFormats = new Set<MetadataFormat>();

	const applyMissingImageState = (
		root: HTMLElement,
		refs: CellRefs,
		format: MetadataFormat,
		hasFormat: boolean,
	): void => {
		const defaultRootName = format === 'og' ? 'og:image' : 'twitter:image';
		refs.thumb.dataset['state'] = 'empty';
		refs.thumb.textContent = '—';
		if (hasFormat) {
			refs.filename.textContent = 'No image';
			refs.detail.textContent = `${defaultRootName} missing`;
			root.setAttribute('aria-label', `${FORMAT_LABELS[format]}: no image`);
		} else {
			refs.filename.textContent = 'No metadata';
			refs.detail.textContent = '';
			root.setAttribute('aria-label', `${FORMAT_LABELS[format]}: no metadata`);
		}
		root.setAttribute('role', 'group');
	};

	const createCell = (
		item: ImageItem | null,
		format: MetadataFormat,
		layout: 'card' | 'gallery',
		hasFormat: boolean,
	): { root: HTMLElement; refs: CellRefs } => {
		const root = createElement('div', 'og-cell');
		const thumb = createElement('span', 'og-thumb');
		thumb.setAttribute('aria-hidden', 'true');
		const text = createElement('div', 'og-cell-text');
		const filename = createElement('span', 'og-filename');
		const detail = createElement('span', 'og-cell-detail');
		const query = createElement('span', 'og-cell-query');
		const refs: CellRefs = { thumb, filename, detail, query };

		if (layout === 'card') {
			text.append(createElement('h2', 'og-group-title', FORMAT_LABELS[format]));
		}
		text.append(filename, detail);
		if (layout === 'gallery') {
			text.append(query);
		}

		root.append(thumb, text);

		if (!item) {
			applyMissingImageState(root, refs, format, hasFormat);
		} else if (item.source.status === 'empty') {
			thumb.dataset['state'] = 'empty';
			thumb.textContent = '—';
			filename.textContent = 'No image';
			detail.textContent = `${item.rootName} empty`;
			root.setAttribute('aria-label', `${FORMAT_LABELS[format]}: no image`);
			root.setAttribute('role', 'group');
		} else {
			thumb.dataset['state'] = 'loading';
			filename.textContent = item.source.filename;
			filename.title = item.rawUrl;
			query.textContent = item.source.query;
			root.setAttribute('role', 'group');
			root.setAttribute(
				'aria-label',
				`${FORMAT_LABELS[format]} image ${item.id}: ${item.source.filename}`,
			);
		}

		return { root, refs };
	};

	const markFailed = (refs: CellRefs): void => {
		refs.thumb.dataset['state'] = 'failed';
		refs.thumb.innerHTML = errorIcon(22);
		refs.detail.textContent = 'Failed to load';
		refs.detail.toggleAttribute('data-failed', true);
	};

	const setImageState = (id: number, state: ImageLoadState): void => {
		const refs = cells.get(id);
		if (!refs) {
			return;
		}

		if (state.status === 'loaded') {
			state.element.className = 'og-thumb-image';
			refs.thumb.dataset['state'] = 'loaded';
			refs.thumb.replaceChildren(state.element);
			refs.detail.toggleAttribute('data-failed', false);
			refs.detail.textContent = state.width > 0 ? `${state.width} × ${state.height}` : '';
		} else if (state.status === 'failed') {
			markFailed(refs);
		}
	};

	const setImages = (
		nextItems: readonly ImageItem[],
		presentFormats: ReadonlySet<MetadataFormat>,
	): void => {
		cells = new Map();
		missingImageCells = new Map();
		currentPresentFormats = new Set(presentFormats);

		const byFormat = new Map<MetadataFormat, ImageItem[]>(FORMATS.map((format) => [format, []]));
		for (const item of nextItems) {
			byFormat.get(item.format)?.push(item);
		}

		// One shared layout keeps both sources aligned; multiple images switch to the gallery.
		const layout = nextItems.some((item) => (byFormat.get(item.format) ?? []).length > 1)
			? 'gallery'
			: 'card';

		const groups = FORMATS.map((format) => {
			const formatItems = byFormat.get(format) ?? [];
			const hasFormat = currentPresentFormats.has(format);
			const group = createElement('section', 'og-image-group');
			group.dataset['layout'] = layout;
			group.dataset['format'] = format;
			group.style.setProperty('--og-count', String(Math.max(formatItems.length, 1)));

			const cellParents: HTMLElement[] = [];
			const entries: Array<ImageItem | null> = formatItems.length > 0 ? formatItems : [null];
			for (const item of entries) {
				const { root, refs } = createCell(item, format, layout, hasFormat);
				cellParents.push(root);
				if (item) {
					cells.set(item.id, refs);
					if (item.source.status === 'invalid') {
						markFailed(refs);
					}
				} else {
					missingImageCells.set(format, { root, refs });
				}
			}

			if (layout === 'gallery') {
				group.append(createElement('h2', 'og-group-title', FORMAT_LABELS[format]));
				const gallery = createElement('div', 'og-gallery');
				gallery.append(...cellParents);
				group.append(gallery);
			} else {
				group.append(...cellParents);
			}
			return group;
		});

		imagesElement.replaceChildren(...groups);
	};

	const setFormatPresence = (presentFormats: ReadonlySet<MetadataFormat>): void => {
		for (const [format, cell] of missingImageCells) {
			const hasFormat = presentFormats.has(format);
			if (hasFormat !== currentPresentFormats.has(format)) {
				applyMissingImageState(cell.root, cell.refs, format, hasFormat);
			}
		}
		currentPresentFormats = new Set(presentFormats);
	};

	return {
		element: windowElement,
		setPageUrl,
		setSiteConfigured,
		setTags,
		setImages,
		setFormatPresence,
		setImageState,
		onImagesClick: (handler) => {
			imagesClickHandler = handler;
		},
		onSocialCardsClick: (handler) => {
			socialCardsClickHandler = handler;
		},
	};
}
