import { getImageBadgeColor } from './badge-palette.js';
import { CLOSE_ICON } from './icons.js';
import type { ImageLoadState } from './image-loader.js';
import {
	buildEntries,
	describeUrlForDisplay,
	formatBytes,
	formatImageCount,
	formatModified,
	formatTotalSize,
	formatUnknownSizeCount,
	summarize,
	type OverviewEntry,
	type OverviewImage,
	type ResourceFileInfo,
} from './overview-model.js';

export interface OverviewModel {
	readonly pageUrl: string;
	readonly pageOrigin: string;
	readonly images: readonly OverviewImage[];
	readonly states: ReadonlyMap<number, ImageLoadState>;
	/** File information keyed by resource key (resolved URL without fragment). */
	readonly fileInfo: ReadonlyMap<string, ResourceFileInfo>;
	/** True while local file information is still being requested. */
	readonly fileInfoPending: boolean;
}

export interface ImageOverview {
	readonly element: HTMLDialogElement;
	isOpen(): boolean;
	open(trigger: HTMLElement): void;
	/** Restores native top-layer modality if a DOM swap left the dialog open but non-modal. */
	ensureModal(): void;
	close(options?: { restoreFocus?: boolean }): void;
	update(model: OverviewModel): void;
}

interface CardRefs {
	readonly root: HTMLElement;
	readonly status: HTMLElement;
	readonly preview: HTMLElement;
	readonly url: HTMLElement;
	readonly modified: HTMLElement;
	readonly size: HTMLElement;
	signature: string;
	element: HTMLImageElement | null;
}

const ESCAPE_KEYUP_GUARD_MS = 1000;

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

/** Appends text that may wrap after each separator, without changing the text itself. */
function appendBreakable(parent: HTMLElement, text: string, separator: string): void {
	const parts = text.split(separator);
	parts.forEach((part, index) => {
		const isLast = index === parts.length - 1;
		parent.append(isLast ? part : `${part}${separator}`);
		if (!isLast) {
			parent.append(document.createElement('wbr'));
		}
	});
}

function renderUrl(container: HTMLElement, entry: OverviewEntry, pageOrigin: string): void {
	const { source, rawUrl } = entry.image;
	container.replaceChildren();
	container.removeAttribute('data-external');
	container.title = '';

	if (source.status === 'empty') {
		container.append(createElement('span', 'og-ov-muted', 'No image URL'));
		return;
	}

	const parts = source.href === null ? null : describeUrlForDisplay(source.href, pageOrigin);
	if (!parts) {
		// Invalid values and data: URLs are shown as declared, or as a short label.
		container.textContent = source.status === 'valid' ? source.filename : rawUrl;
		container.title = rawUrl;
		return;
	}

	container.title = source.href ?? rawUrl;
	if (parts.origin) {
		container.dataset['external'] = '';
		container.append(createElement('span', 'og-ov-origin', parts.origin));
	}

	const path = createElement('span', 'og-ov-path');
	appendBreakable(path, parts.path, '/');
	container.append(path);

	if (parts.query) {
		const query = createElement('span', 'og-ov-query');
		appendBreakable(query, parts.query, '&');
		container.append(query);
	}
	if (parts.hash) {
		container.append(createElement('span', 'og-ov-hash', parts.hash));
	}
}

function setMetaValue(element: HTMLElement, text: string, unavailable: boolean): void {
	element.textContent = text;
	element.toggleAttribute('data-unavailable', unavailable);
}

export function createImageOverview(options: {
	onClose: () => void;
	fallbackFocus?: HTMLElement;
}): ImageOverview {
	const dialog = createElement('dialog', 'og-overview');
	dialog.setAttribute('aria-labelledby', 'og-overview-title');

	const panel = createElement('div', 'og-ov-panel');

	const closeButton = createElement('button', 'og-ov-close');
	closeButton.type = 'button';
	closeButton.setAttribute('aria-label', 'Close Image Overview');
	closeButton.title = 'Close';
	closeButton.innerHTML = CLOSE_ICON;

	const header = createElement('header', 'og-ov-header');
	const titleGroup = createElement('div', 'og-ov-title-group');
	const title = createElement('h2', 'og-ov-title', 'Image Overview');
	title.id = 'og-overview-title';
	const pageUrlElement = createElement('p', 'og-ov-page-url');
	titleGroup.append(title, pageUrlElement);

	const summaryElement = createElement('div', 'og-ov-summary');
	summaryElement.setAttribute('role', 'status');
	summaryElement.setAttribute('aria-atomic', 'true');
	header.append(titleGroup, summaryElement);

	const body = createElement('div', 'og-ov-body');
	body.tabIndex = 0;
	body.setAttribute('role', 'region');
	body.setAttribute('aria-label', 'Declared images');
	const grid = createElement('ul', 'og-ov-grid');
	grid.setAttribute('aria-label', 'Declared images');
	const emptyElement = createElement('p', 'og-ov-empty', 'No image declarations found');
	body.append(grid, emptyElement);

	panel.append(closeButton, header, body);
	dialog.append(panel);

	// Lifecycle.
	let trigger: HTMLElement | null = null;
	let restoreFocusOnClose = true;
	let restoringModal = false;
	let escapeGuardCleanup: (() => void) | null = null;

	const isModal = (): boolean => {
		if (!dialog.open || !dialog.isConnected) {
			return false;
		}
		try {
			return dialog.matches(':modal');
		} catch {
			return true;
		}
	};

	const ensureModal = (): void => {
		if (!dialog.open || !dialog.isConnected || isModal()) {
			return;
		}
		// Astro's ClientRouter temporarily detaches `<astro-dev-toolbar>` when swapping `<body>`,
		// which strips top-layer modality while keeping the `open` attribute. Remove `open`
		// directly (without `close()`, so no stale `close` event is queued) and re-enter top layer.
		const scrollTop = body.scrollTop;
		restoringModal = true;
		try {
			dialog.removeAttribute('open');
			dialog.showModal();
		} finally {
			restoringModal = false;
		}
		body.scrollTop = scrollTop;
		closeButton.focus({ preventScroll: true });
	};

	const restoreTriggerFocus = (target: HTMLElement | null): void => {
		if (target && target.isConnected && !(target instanceof HTMLButtonElement && target.disabled)) {
			target.focus();
			return;
		}
		// If all metadata disappeared while open, the Images button is disabled; move focus to an
		// enabled sibling action in the Inspector footer, or to the Inspector window itself.
		const siblingAction =
			target?.parentElement?.querySelector<HTMLElement>('button:not(:disabled):not([hidden])') ??
			options.fallbackFocus?.querySelector<HTMLElement>('button:not(:disabled):not([hidden])');
		if (siblingAction) {
			siblingAction.focus();
			return;
		}
		if (options.fallbackFocus?.isConnected) {
			if (options.fallbackFocus.tabIndex < 0) {
				options.fallbackFocus.tabIndex = -1;
			}
			options.fallbackFocus.focus();
		}
	};

	// Astro closes the active toolbar app on a document-level `keyup` of Escape. The dialog closes
	// on `keydown`, so that keyup would otherwise reach Astro and close the Inspector as well.
	const swallowNextEscapeKeyup = (): void => {
		escapeGuardCleanup?.();
		const guard = (event: KeyboardEvent): void => {
			if (event.key === 'Escape') {
				event.stopImmediatePropagation();
				escapeGuardCleanup?.();
			}
		};
		const timer = window.setTimeout(() => escapeGuardCleanup?.(), ESCAPE_KEYUP_GUARD_MS);
		escapeGuardCleanup = () => {
			document.removeEventListener('keyup', guard, true);
			window.clearTimeout(timer);
			escapeGuardCleanup = null;
		};
		document.addEventListener('keyup', guard, true);
	};

	const close = (closeOptions: { restoreFocus?: boolean } = {}): void => {
		if (!dialog.open) {
			return;
		}
		restoreFocusOnClose = closeOptions.restoreFocus ?? true;
		dialog.close();
	};

	dialog.addEventListener('close', () => {
		if (restoringModal) {
			return;
		}
		const previousTrigger = trigger;
		const shouldRestoreFocus = restoreFocusOnClose;
		trigger = null;
		restoreFocusOnClose = true;
		if (shouldRestoreFocus) {
			restoreTriggerFocus(previousTrigger);
		}
		options.onClose();
	});

	dialog.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') {
			event.preventDefault();
			event.stopPropagation();
			swallowNextEscapeKeyup();
			close();
		}
	});

	// Fallback for close requests that do not come from the keyboard handler above.
	dialog.addEventListener('cancel', (event) => {
		event.preventDefault();
		swallowNextEscapeKeyup();
		close();
	});

	closeButton.addEventListener('click', () => close());

	// Dismiss only when the press and the release both happen on the dimmed backdrop,
	// so selecting text and releasing outside the panel does not close the dialog.
	let pressStartedOnBackdrop = false;
	dialog.addEventListener('pointerdown', (event) => {
		pressStartedOnBackdrop = event.target === dialog;
	});
	dialog.addEventListener('click', (event) => {
		if (event.target === dialog && pressStartedOnBackdrop) {
			close();
		}
		pressStartedOnBackdrop = false;
	});

	// Rendering.
	let cards = new Map<number, CardRefs>();
	let structureSignature = '';

	const createCard = (image: OverviewImage): CardRefs => {
		const root = createElement('li', 'og-ov-card');
		root.dataset['imageId'] = String(image.id);

		const cardHeader = createElement('div', 'og-ov-card-header');
		const tag = createElement('div', 'og-ov-card-tag');
		const badge = createElement('span', 'og-ov-badge', String(image.id));
		badge.style.backgroundColor = getImageBadgeColor(image.id);
		badge.setAttribute('aria-hidden', 'true');
		tag.append(badge, createElement('span', 'og-ov-tag-name', image.rootName));
		const status = createElement('span', 'og-ov-card-status');
		cardHeader.append(tag, status);

		const preview = createElement('div', 'og-ov-preview');
		const url = createElement('div', 'og-ov-url');

		const meta = createElement('div', 'og-ov-meta');
		const modifiedGroup = createElement('div', 'og-ov-modified');
		const modified = createElement('span', 'og-ov-meta-value');
		modifiedGroup.append(createElement('span', 'og-ov-meta-label', 'Modified'), modified);
		const size = createElement('span', 'og-ov-size');
		meta.append(modifiedGroup, size);

		root.append(cardHeader, preview, url, meta);
		return { root, status, preview, url, modified, size, signature: '', element: null };
	};

	const patchCard = (
		refs: CardRefs,
		entry: OverviewEntry,
		element: HTMLImageElement | null,
		model: OverviewModel,
	): void => {
		const pending = model.fileInfoPending;
		const signature = JSON.stringify([
			entry.status,
			entry.failure,
			entry.width,
			entry.height,
			entry.size,
			entry.modified,
			pending,
			entry.image.rawUrl,
			entry.image.source.href,
		]);
		if (signature === refs.signature && refs.element === element) {
			return;
		}
		refs.signature = signature;
		refs.element = element;

		const { image } = entry;
		const label =
			entry.status === 'failed'
				? `Image ${image.id}, ${image.rootName}, failed to load`
				: `Image ${image.id}, ${image.rootName}`;
		refs.root.setAttribute('aria-label', label);
		refs.root.setAttribute('role', 'listitem');

		if (entry.status === 'failed') {
			refs.status.textContent = 'Failed to load';
			refs.status.toggleAttribute('data-failed', true);
		} else {
			refs.status.textContent =
				entry.status === 'loaded' && entry.width > 0 ? `${entry.width} × ${entry.height}` : '';
			refs.status.toggleAttribute('data-failed', false);
		}

		if (entry.status === 'failed') {
			const error = createElement('div', 'og-ov-error');
			const icon = createElement('span', 'og-ov-error-icon', '!');
			icon.setAttribute('aria-hidden', 'true');
			const message =
				entry.failure === 'invalid'
					? 'Invalid image URL'
					: entry.failure === 'empty'
						? 'No image URL'
						: 'Image unavailable';
			error.append(icon, createElement('span', undefined, message));
			refs.preview.replaceChildren(error);
		} else if (entry.status === 'loaded' && element) {
			// A clone shares the already loaded resource; the Inspector thumbnail stays untouched.
			const clone = element.cloneNode(false) as HTMLImageElement;
			clone.className = 'og-ov-image';
			clone.alt = '';
			refs.preview.replaceChildren(clone);
		} else {
			refs.preview.replaceChildren();
		}

		renderUrl(refs.url, entry, model.pageOrigin);

		if (entry.status === 'failed') {
			setMetaValue(refs.modified, 'Unavailable', true);
			setMetaValue(refs.size, '—', true);
		} else if (entry.status === 'loading') {
			setMetaValue(refs.modified, '', false);
			setMetaValue(refs.size, '', false);
		} else {
			const waiting = pending && entry.modified === null && entry.size === null;
			setMetaValue(
				refs.modified,
				entry.modified !== null ? formatModified(entry.modified) : waiting ? '' : 'Unavailable',
				entry.modified === null && !waiting,
			);
			setMetaValue(
				refs.size,
				entry.size !== null ? formatBytes(entry.size) : waiting ? '' : 'Unavailable',
				entry.size === null && !waiting,
			);
		}
	};

	const renderSummary = (entries: readonly OverviewEntry[]): void => {
		const summary = summarize(entries);
		const warning = summary.failedCount > 0;
		summaryElement.dataset['tone'] = warning ? 'warning' : 'neutral';

		const item = (kind: string, label: string, value: string): HTMLElement => {
			const element = createElement('span', 'og-ov-summary-item');
			element.dataset['kind'] = kind;
			if (label) {
				element.append(`${label} `);
			}
			element.append(createElement('strong', undefined, value));
			return element;
		};

		const items = [
			item('total', 'Total:', formatTotalSize(summary)),
			item('images', '', formatImageCount(summary.imageCount)),
		];
		if (summary.knownSizeCount > 0 && summary.unknownSizeCount > 0) {
			const unknown = createElement(
				'span',
				'og-ov-summary-item',
				formatUnknownSizeCount(summary.unknownSizeCount),
			);
			unknown.dataset['kind'] = 'unknown';
			unknown.title = 'The total is a lower bound because some file sizes are unavailable.';
			items.push(unknown);
		}
		if (warning) {
			items.push(
				item('loaded', 'Loaded', String(summary.loadedCount)),
				item('failed', 'Failed', String(summary.failedCount)),
			);
		}
		summaryElement.replaceChildren(...items);
	};

	const update = (model: OverviewModel): void => {
		ensureModal();
		pageUrlElement.textContent = model.pageUrl;
		pageUrlElement.title = model.pageUrl;

		const entries = buildEntries(model.images, model.states, model.fileInfo);
		renderSummary(entries);

		emptyElement.hidden = model.images.length > 0;
		grid.hidden = model.images.length === 0;

		// Cards are rebuilt only when the declarations change, so loaded previews are not
		// replaced (and thumbnails not re-decoded) by progress updates.
		const signature = JSON.stringify(
			model.images.map((image) => [image.id, image.rootName, image.rawUrl, image.source.href]),
		);
		if (signature !== structureSignature) {
			structureSignature = signature;
			cards = new Map(model.images.map((image) => [image.id, createCard(image)]));
			grid.replaceChildren(...[...cards.values()].map((refs) => refs.root));
		}

		for (const entry of entries) {
			const refs = cards.get(entry.image.id);
			if (refs) {
				const state = model.states.get(entry.image.id);
				patchCard(refs, entry, state?.status === 'loaded' ? state.element : null, model);
			}
		}
	};

	return {
		element: dialog,
		isOpen: () => dialog.open,
		open(nextTrigger) {
			if (dialog.open) {
				ensureModal();
				return;
			}
			trigger = nextTrigger;
			dialog.showModal();
			closeButton.focus();
		},
		ensureModal,
		close,
		update,
	};
}
