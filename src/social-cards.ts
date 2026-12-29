import { getImageBadgeColor } from './badge-palette.js';
import { SOCIAL_CARDS_MISSING_SITE_MESSAGE } from './constants.js';
import type { ImageLoadState } from './image-loader.js';
import { createModalDialog } from './modal-dialog.js';
import type { MetadataTag } from './page-metadata.js';
import {
	CARET_DOWN_ICON,
	CHECK_ICON,
	DOTS_THREE_ICON,
	MOON_ICON,
	PLATFORM_ICONS,
	SOCIAL_CARDS_HEADER_ICON,
	SUN_ICON,
	WARNING_ICON,
	errorIcon,
} from './icons.js';
import {
	FORMAT_FILTER_LABELS,
	SPECIAL_FORMATS,
	buildPlatformPreviews,
	filterAndGroupPreviews,
	resolvePreviewPageUrl,
	type CardFieldSpec,
	type FormatFilter,
	type PlatformId,
	type PreviewCard,
	type PreviewImageSource,
	type PreviewTheme,
	type ResolvedCardFields,
	type StandardCardFormat,
} from './social-cards-model.js';

export interface SocialCardsModel {
	readonly pageUrl: string;
	readonly configuredSite: string | undefined;
	readonly configuredBase: string;
	readonly tags: readonly MetadataTag[];
	readonly images: readonly PreviewImageSource[];
	readonly states: ReadonlyMap<number, ImageLoadState>;
}

export interface SocialCardsDialog {
	readonly element: HTMLDialogElement;
	isOpen(): boolean;
	open(trigger: HTMLElement): void;
	ensureModal(): void;
	close(options?: { restoreFocus?: boolean }): void;
	update(model: SocialCardsModel): void;
}

type ActiveMenu = 'format' | 'image' | null;

interface SelectedImageFilter {
	readonly id: number;
	readonly pageOriginAndPath: string;
	readonly format: string;
	readonly rootName: string;
	readonly rawUrl: string;
}

const STANDARD_FILTER_BUTTONS: ReadonlyArray<readonly ['all' | StandardCardFormat, string]> = [
	['all', 'All'],
	['large', 'Large'],
	['compact', 'Compact'],
	['mobile', 'Mobile'],
];

const SITE_TOOLTIP_ID = 'og-sc-site-tooltip';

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
		// textContent keeps untrusted page metadata as plain text.
		element.textContent = text;
	}
	return element;
}

function getPageOriginAndPath(pageUrl: string): string {
	try {
		const parsed = new URL(pageUrl);
		return `${parsed.origin}${parsed.pathname}`;
	} catch {
		return pageUrl;
	}
}

function getImageDisplayName(image: PreviewImageSource): string {
	if (image.source.filename !== '') {
		return image.source.filename;
	}
	const trimmed = image.rawUrl.trim();
	return trimmed !== '' ? trimmed : image.rootName;
}

export function createSocialCardsDialog(options: {
	onClose?: () => void;
	fallbackFocus?: HTMLElement;
}): SocialCardsDialog {
	// Header.
	const header = createElement('header', 'og-sc-header');
	const heading = createElement('div', 'og-sc-heading');
	const headingIcon = createElement('span', 'og-sc-heading-icon');
	headingIcon.setAttribute('aria-hidden', 'true');
	headingIcon.innerHTML = SOCIAL_CARDS_HEADER_ICON;

	const titleBlock = createElement('div', 'og-sc-title-block');
	const title = createElement('h2', 'og-sc-title', 'Social Cards Preview');
	title.id = 'og-social-cards-title';

	const urlRow = createElement('div', 'og-sc-url-row');
	const pageUrlElement = createElement('p', 'og-sc-page-url');
	const siteWarningButton = createElement('button', 'og-sc-site-warning');
	siteWarningButton.type = 'button';
	siteWarningButton.setAttribute('aria-label', SOCIAL_CARDS_MISSING_SITE_MESSAGE);
	siteWarningButton.hidden = true;
	siteWarningButton.innerHTML = WARNING_ICON;
	urlRow.append(pageUrlElement, siteWarningButton);
	titleBlock.append(title, urlRow);
	heading.append(headingIcon, titleBlock);

	// Format filter group + special formats menu.
	const controls = createElement('div', 'og-sc-controls');
	const formatAnchor = createElement('div', 'og-sc-popover-anchor');
	const formatGroup = createElement('div', 'og-sc-formats');
	formatGroup.setAttribute('role', 'group');
	formatGroup.setAttribute('aria-label', 'Card format filter');

	const formatButtons = new Map<'all' | StandardCardFormat, HTMLButtonElement>();
	for (const [value, label] of STANDARD_FILTER_BUTTONS) {
		const button = createElement('button', 'og-sc-format-btn', label);
		button.type = 'button';
		button.dataset['format'] = value;
		formatButtons.set(value, button);
		formatGroup.append(button);
	}

	const moreFormatsButton = createElement('button', 'og-sc-format-btn');
	moreFormatsButton.type = 'button';
	moreFormatsButton.dataset['more'] = '';
	moreFormatsButton.setAttribute('aria-label', 'Additional formats');
	moreFormatsButton.setAttribute('aria-haspopup', 'menu');
	moreFormatsButton.setAttribute('aria-expanded', 'false');
	moreFormatsButton.innerHTML = DOTS_THREE_ICON;
	formatGroup.append(moreFormatsButton);

	const formatMenu = createElement('div', 'og-sc-format-menu');
	formatMenu.setAttribute('role', 'menu');
	formatMenu.setAttribute('aria-label', 'Additional formats');
	formatMenu.hidden = true;

	const specialMenuItems = new Map<FormatFilter, HTMLButtonElement>();
	for (const special of SPECIAL_FORMATS) {
		const item = createElement('button', 'og-sc-menu-item');
		item.type = 'button';
		item.dataset['specialFormat'] = special;
		item.setAttribute('role', 'menuitemradio');
		item.setAttribute('aria-checked', 'false');
		item.append(createElement('span', undefined, FORMAT_FILTER_LABELS[special]));
		specialMenuItems.set(special, item);
		formatMenu.append(item);
	}
	formatAnchor.append(formatGroup, formatMenu);

	// Image filter dropdown.
	const imageAnchor = createElement('div', 'og-sc-popover-anchor');
	const imageTrigger = createElement('button', 'og-sc-image-trigger');
	imageTrigger.type = 'button';
	imageTrigger.setAttribute('aria-label', 'Filter by image source');
	imageTrigger.setAttribute('aria-haspopup', 'menu');
	imageTrigger.setAttribute('aria-expanded', 'false');
	const imageTriggerLabel = createElement('span', 'og-sc-image-trigger-label', 'All images');
	const imageTriggerChevron = createElement('span', 'og-sc-image-trigger-chevron');
	imageTriggerChevron.innerHTML = CARET_DOWN_ICON;
	imageTrigger.append(imageTriggerLabel, imageTriggerChevron);

	const imageMenu = createElement('div', 'og-sc-image-menu');
	imageMenu.setAttribute('role', 'menu');
	imageMenu.setAttribute('aria-label', 'Image sources');
	imageMenu.hidden = true;
	imageAnchor.append(imageTrigger, imageMenu);

	// Preview theme switch.
	const themeSwitch = createElement('div', 'og-sc-theme-switch');
	themeSwitch.setAttribute('role', 'group');
	themeSwitch.setAttribute('aria-label', 'Preview theme');

	const createThemeButton = (themeValue: PreviewTheme, label: string, icon: string) => {
		const button = createElement('button', 'og-sc-theme-btn');
		button.type = 'button';
		button.dataset['theme'] = themeValue;
		button.innerHTML = icon;
		button.append(label);
		return button;
	};
	const lightThemeButton = createThemeButton('light', 'Light', SUN_ICON);
	const darkThemeButton = createThemeButton('dark', 'Dark', MOON_ICON);
	themeSwitch.append(lightThemeButton, darkThemeButton);

	controls.append(formatAnchor, imageAnchor, themeSwitch);
	header.append(heading, controls);

	// Body.
	const body = createElement('div', 'og-sc-body');
	body.tabIndex = 0;
	body.setAttribute('role', 'region');
	body.setAttribute('aria-label', 'Social card previews');

	const groupsContainer = createElement('div', 'og-sc-groups');
	const sectionDivider = createElement('hr', 'og-sc-section-divider');
	sectionDivider.hidden = true;
	const singlesContainer = createElement('div', 'og-sc-singles-grid');

	const emptyState = createElement('div', 'og-sc-empty');
	emptyState.setAttribute('role', 'status');
	emptyState.hidden = true;
	const emptyTitle = createElement('h3', 'og-sc-empty-title');
	const emptyText = createElement('p', 'og-sc-empty-text');
	emptyState.append(emptyTitle, emptyText);

	body.append(groupsContainer, sectionDivider, singlesContainer, emptyState);

	// Site warning tooltip.
	const siteTooltip = createElement('div', 'og-sc-tooltip', SOCIAL_CARDS_MISSING_SITE_MESSAGE);
	siteTooltip.id = SITE_TOOLTIP_ID;
	siteTooltip.setAttribute('role', 'tooltip');
	siteTooltip.hidden = true;

	// State.
	let activeMenu: ActiveMenu = null;
	let siteTooltipVisible = false;
	let formatFilter: FormatFilter = 'all';
	let selectedImage: SelectedImageFilter | null = null;
	let previewTheme: PreviewTheme = 'dark';
	let latestModel: SocialCardsModel | null = null;
	let currentPageUrl: string | null = null;
	let imageMenuSignature = '';

	const createCheckMark = (): HTMLElement => {
		const check = createElement('span', 'og-sc-check');
		check.setAttribute('aria-hidden', 'true');
		check.innerHTML = CHECK_ICON;
		return check;
	};

	const hideSiteTooltip = (): void => {
		siteTooltipVisible = false;
		siteTooltip.hidden = true;
		siteWarningButton.removeAttribute('aria-describedby');
	};

	const closeMenu = (restoreFocus: boolean): boolean => {
		if (activeMenu === null) {
			return false;
		}
		const closedMenu = activeMenu;
		activeMenu = null;
		formatMenu.hidden = true;
		imageMenu.hidden = true;
		moreFormatsButton.setAttribute('aria-expanded', 'false');
		moreFormatsButton.removeAttribute('data-expanded');
		imageTrigger.setAttribute('aria-expanded', 'false');
		if (restoreFocus) {
			(closedMenu === 'format' ? moreFormatsButton : imageTrigger).focus();
		}
		return true;
	};

	const modal = createModalDialog({
		dialogClassName: 'og-social-cards',
		panelClassName: 'og-sc-panel',
		closeButtonClassName: 'og-sc-close',
		closeLabel: 'Close Social Cards Preview',
		titleId: 'og-social-cards-title',
		scrollContainer: body,
		fallbackFocus: options.fallbackFocus,
		onBeforeEscape: () => {
			if (closeMenu(true)) {
				return true;
			}
			return false;
		},
		onModalRestored: () => {
			closeMenu(true);
			hideSiteTooltip();
		},
		onClose: () => {
			currentPageUrl = null;
			closeMenu(false);
			hideSiteTooltip();
			options.onClose?.();
		},
	});
	modal.panel.append(header, body, siteTooltip);

	// Missing-site warning tooltip positioning & interactions.
	const showSiteTooltip = (): void => {
		if (siteWarningButton.hidden || !siteWarningButton.isConnected) {
			hideSiteTooltip();
			return;
		}
		siteTooltipVisible = true;
		siteWarningButton.setAttribute('aria-describedby', SITE_TOOLTIP_ID);
		siteTooltip.hidden = false;

		const panelRect = modal.panel.getBoundingClientRect();
		const urlRect = urlRow.getBoundingClientRect();
		const width = siteTooltip.offsetWidth;
		const maxLeft = Math.max(12, modal.panel.clientWidth - width - 12);
		const left = Math.min(Math.max(12, urlRect.left - panelRect.left), maxLeft);
		const top = urlRect.bottom - panelRect.top + 9;
		siteTooltip.style.left = `${left}px`;
		siteTooltip.style.top = `${top}px`;
	};

	siteWarningButton.addEventListener('pointerenter', (event) => {
		if (event.pointerType !== 'touch') {
			showSiteTooltip();
		}
	});
	siteWarningButton.addEventListener('pointerleave', (event) => {
		if (event.pointerType !== 'touch') {
			hideSiteTooltip();
		}
	});
	siteWarningButton.addEventListener('focus', () => {
		if (siteWarningButton.matches(':focus-visible')) {
			showSiteTooltip();
		}
	});
	siteWarningButton.addEventListener('blur', hideSiteTooltip);
	siteWarningButton.addEventListener('pointerdown', (event) => {
		if (event.pointerType === 'touch') {
			event.stopPropagation();
			if (siteTooltipVisible) {
				hideSiteTooltip();
			} else {
				showSiteTooltip();
			}
		}
	});

	// Menu opening & keyboard navigation.
	const getMenuItems = (menu: HTMLElement): HTMLButtonElement[] =>
		Array.from(menu.querySelectorAll<HTMLButtonElement>('button[role="menuitemradio"]'));

	const openMenu = (which: Exclude<ActiveMenu, null>, focusSelected: boolean): void => {
		if (activeMenu && activeMenu !== which) {
			closeMenu(false);
		}
		hideSiteTooltip();
		activeMenu = which;

		if (which === 'format') {
			formatMenu.hidden = false;
			moreFormatsButton.setAttribute('aria-expanded', 'true');
			moreFormatsButton.dataset['expanded'] = '';
			if (focusSelected) {
				const items = getMenuItems(formatMenu);
				const current = items.find((item) => item.getAttribute('aria-checked') === 'true');
				(current ?? items[0])?.focus();
			}
		} else {
			rebuildImageMenu();
			imageMenu.hidden = false;
			imageTrigger.setAttribute('aria-expanded', 'true');
			if (focusSelected) {
				const items = getMenuItems(imageMenu);
				const current = items.find((item) => item.getAttribute('aria-checked') === 'true');
				(current ?? items[0])?.focus();
			}
		}
	};

	const bindMenuKeyboard = (menu: HTMLElement, triggerButton: HTMLButtonElement): void => {
		triggerButton.addEventListener('keydown', (event) => {
			if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
				event.preventDefault();
				const which: Exclude<ActiveMenu, null> = menu === formatMenu ? 'format' : 'image';
				openMenu(which, false);
				const items = getMenuItems(menu);
				const target = event.key === 'ArrowUp' ? items.at(-1) : items[0];
				target?.focus();
			}
		});

		menu.addEventListener('keydown', (event) => {
			const items = getMenuItems(menu);
			if (items.length === 0) {
				return;
			}
			const root = modal.dialog.getRootNode();
			const active = 'activeElement' in root ? (root.activeElement as HTMLElement | null) : null;
			const currentIndex = active ? items.indexOf(active as HTMLButtonElement) : -1;

			if (event.key === 'ArrowDown') {
				event.preventDefault();
				const next = items[(currentIndex + 1 + items.length) % items.length];
				next?.focus();
			} else if (event.key === 'ArrowUp') {
				event.preventDefault();
				const prev = items[(currentIndex - 1 + items.length) % items.length];
				prev?.focus();
			} else if (event.key === 'Home') {
				event.preventDefault();
				items[0]?.focus();
			} else if (event.key === 'End') {
				event.preventDefault();
				items.at(-1)?.focus();
			} else if (event.key === 'Tab') {
				closeMenu(false);
			}
		});
	};

	bindMenuKeyboard(formatMenu, moreFormatsButton);
	bindMenuKeyboard(imageMenu, imageTrigger);

	// Dismiss open menus when clicking elsewhere inside the dialog or backdrop.
	modal.dialog.addEventListener('pointerdown', (event) => {
		const target = event.target instanceof Node ? event.target : null;
		if (siteTooltipVisible && (!target || !siteWarningButton.contains(target))) {
			hideSiteTooltip();
		}
		if (activeMenu === 'format' && (!target || !formatAnchor.contains(target))) {
			closeMenu(false);
		} else if (activeMenu === 'image' && (!target || !imageAnchor.contains(target))) {
			closeMenu(false);
		}
	});

	// Control event handlers.
	for (const [value, button] of formatButtons) {
		button.addEventListener('click', () => {
			closeMenu(false);
			if (formatFilter !== value) {
				formatFilter = value;
				renderCurrentModel({ resetScroll: true });
			} else {
				syncControlStates();
			}
		});
	}

	moreFormatsButton.addEventListener('click', () => {
		if (activeMenu === 'format') {
			closeMenu(true);
		} else {
			openMenu('format', true);
		}
	});

	for (const [special, item] of specialMenuItems) {
		item.addEventListener('click', () => {
			const changed = formatFilter !== special;
			formatFilter = special;
			closeMenu(true);
			renderCurrentModel({ resetScroll: changed });
		});
	}

	imageTrigger.addEventListener('click', () => {
		if (activeMenu === 'image') {
			closeMenu(true);
		} else {
			openMenu('image', true);
		}
	});

	const setPreviewTheme = (nextTheme: PreviewTheme): void => {
		if (previewTheme === nextTheme) {
			return;
		}
		previewTheme = nextTheme;
		syncControlStates();
	};
	lightThemeButton.addEventListener('click', () => setPreviewTheme('light'));
	darkThemeButton.addEventListener('click', () => setPreviewTheme('dark'));

	// Control synchronization.
	const syncControlStates = (): void => {
		for (const [value, button] of formatButtons) {
			const active = formatFilter === value;
			button.toggleAttribute('data-active', active);
			button.setAttribute('aria-pressed', String(active));
		}

		const specialSelected = SPECIAL_FORMATS.includes(formatFilter as never);
		moreFormatsButton.toggleAttribute('data-active', specialSelected);
		moreFormatsButton.setAttribute(
			'aria-label',
			specialSelected
				? `Additional formats (${FORMAT_FILTER_LABELS[formatFilter]} selected)`
				: 'Additional formats',
		);
		moreFormatsButton.title = specialSelected
			? `Additional formats: ${FORMAT_FILTER_LABELS[formatFilter]}`
			: 'Additional formats';

		for (const [special, item] of specialMenuItems) {
			const checked = formatFilter === special;
			item.setAttribute('aria-checked', String(checked));
			const existingCheck = item.querySelector('.og-sc-check');
			if (checked && !existingCheck) {
				item.append(createCheckMark());
			} else if (!checked && existingCheck) {
				existingCheck.remove();
			}
		}

		const images = latestModel?.images ?? [];
		const matchedImage =
			selectedImage === null ? undefined : images.find((image) => image.id === selectedImage?.id);
		if (matchedImage) {
			const label = `#${matchedImage.id}  ${getImageDisplayName(matchedImage)}`;
			imageTriggerLabel.textContent = label;
			imageTrigger.title = label;
			imageTrigger.dataset['filtered'] = '';
		} else {
			imageTriggerLabel.textContent = 'All images';
			imageTrigger.title = 'All images';
			imageTrigger.removeAttribute('data-filtered');
		}

		lightThemeButton.setAttribute('aria-pressed', String(previewTheme === 'light'));
		darkThemeButton.setAttribute('aria-pressed', String(previewTheme === 'dark'));
		body.dataset['previewTheme'] = previewTheme;
	};

	const computeImageMenuSignature = (model: SocialCardsModel | null): string => {
		if (!model) {
			return `none:${selectedImage?.id ?? 'all'}`;
		}
		return JSON.stringify([
			selectedImage?.id ?? null,
			model.images.map((image) => {
				const state = model.states.get(image.id);
				return [
					image.id,
					image.rootName,
					image.rawUrl,
					image.source.status,
					image.source.filename,
					state?.status ?? 'loading',
					state?.status === 'loaded' ? state.width : 0,
					state?.status === 'loaded' ? state.height : 0,
				];
			}),
		]);
	};

	const rebuildImageMenu = (): void => {
		const model = latestModel;
		const nextSignature = computeImageMenuSignature(model);
		if (nextSignature === imageMenuSignature && imageMenu.children.length > 0) {
			return;
		}
		imageMenuSignature = nextSignature;

		// Preserve scroll position and keyboard focus across asynchronous image updates.
		const previousScrollTop = imageMenu.scrollTop;
		const existingItems = getMenuItems(imageMenu);
		const root = modal.dialog.getRootNode();
		const activeElement =
			'activeElement' in root ? (root.activeElement as HTMLElement | null) : null;
		const focusedIndex = activeElement
			? existingItems.indexOf(activeElement as HTMLButtonElement)
			: -1;
		const focusedOption = focusedIndex >= 0 ? existingItems[focusedIndex] : undefined;
		const focusedKey = focusedOption?.dataset['optionKey'] ?? null;

		const optionsList: HTMLButtonElement[] = [];

		const allOption = createElement('button', 'og-sc-image-option');
		allOption.type = 'button';
		allOption.dataset['all'] = '';
		allOption.dataset['optionKey'] = 'all';
		allOption.setAttribute('role', 'menuitemradio');
		const allSelected = selectedImage === null;
		allOption.setAttribute('aria-checked', String(allSelected));
		allOption.append(createElement('span', undefined, 'All images'));
		if (allSelected) {
			allOption.append(createCheckMark());
		}
		allOption.addEventListener('click', () => {
			const changed = selectedImage !== null;
			selectedImage = null;
			closeMenu(true);
			renderCurrentModel({ resetScroll: changed });
		});
		optionsList.push(allOption);

		if (model) {
			const pageKey = getPageOriginAndPath(model.pageUrl);
			for (const image of model.images) {
				const option = createElement('button', 'og-sc-image-option');
				option.type = 'button';
				option.dataset['optionKey'] = String(image.id);
				option.setAttribute('role', 'menuitemradio');
				const isSelected = selectedImage?.id === image.id;
				option.setAttribute('aria-checked', String(isSelected));

				const thumb = createElement('span', 'og-sc-option-thumb');
				thumb.setAttribute('aria-hidden', 'true');

				const state = model.states.get(image.id);
				const isInvalidOrEmpty =
					image.source.status === 'empty' || image.source.status === 'invalid';
				const isFailed = isInvalidOrEmpty || state?.status === 'failed';

				let detailText = image.rootName;
				if (image.source.status === 'empty') {
					thumb.textContent = '—';
					detailText = `${image.rootName} · empty`;
				} else if (isFailed) {
					thumb.dataset['failed'] = '';
					thumb.innerHTML = errorIcon(18);
					detailText = `${image.rootName} · Failed to load`;
				} else if (state?.status === 'loaded') {
					const clone = state.element.cloneNode(false) as HTMLImageElement;
					clone.alt = '';
					thumb.append(clone);
					if (state.width > 0) {
						detailText = `${image.rootName} · ${state.width}×${state.height}`;
					}
				} else {
					thumb.textContent = '…';
				}

				const textBlock = createElement('span', 'og-sc-option-text');
				const displayName = getImageDisplayName(image);
				const optionTitle = createElement(
					'span',
					'og-sc-option-title',
					`#${image.id}  ${displayName}`,
				);
				const optionDetail = createElement('span', 'og-sc-option-detail', detailText);
				optionDetail.toggleAttribute('data-failed', isFailed && image.source.status !== 'empty');
				textBlock.append(optionTitle, optionDetail);

				option.append(thumb, textBlock);
				if (isSelected) {
					option.append(createCheckMark());
				}

				option.addEventListener('click', () => {
					const changed = selectedImage?.id !== image.id;
					selectedImage = {
						id: image.id,
						pageOriginAndPath: pageKey,
						format: image.format,
						rootName: image.rootName,
						rawUrl: image.rawUrl,
					};
					closeMenu(true);
					renderCurrentModel({ resetScroll: changed });
				});
				optionsList.push(option);
			}
		}

		imageMenu.replaceChildren(...optionsList);
		imageMenu.scrollTop = previousScrollTop;

		if (focusedKey !== null && activeMenu === 'image') {
			const restored =
				optionsList.find((option) => option.dataset['optionKey'] === focusedKey) ??
				optionsList.find((option) => option.getAttribute('aria-checked') === 'true') ??
				optionsList[Math.min(Math.max(0, focusedIndex), optionsList.length - 1)] ??
				imageTrigger;
			restored.focus({ preventScroll: true });
			imageMenu.scrollTop = previousScrollTop;
		}
	};

	// Card DOM builders.
	const buildSourceLabel = (image: PreviewImageSource | null): HTMLElement => {
		const container = createElement('span', 'og-sc-source');
		if (!image) {
			const noImage = createElement('span', 'og-sc-filename', 'No image');
			noImage.dataset['empty'] = '';
			container.append(noImage);
			return container;
		}

		const badge = createElement('span', 'og-sc-badge', String(image.id));
		badge.style.backgroundColor = getImageBadgeColor(image.id);
		badge.setAttribute('aria-hidden', 'true');

		const name = getImageDisplayName(image);
		const filename = createElement('span', 'og-sc-filename', name);
		filename.title = image.rawUrl || name;
		container.append(badge, filename);
		return container;
	};

	const buildMediaElement = (
		image: PreviewImageSource | null,
		states: ReadonlyMap<number, ImageLoadState>,
		widthPx: number | null,
		heightPx: number,
		radiusPx: number,
		overlayTitleText: string | null,
		overlaySize: 'lg' | 'sm' | null,
	): HTMLElement => {
		const media = createElement('div', 'og-sc-media');
		if (widthPx !== null) {
			media.style.width = `${widthPx}px`;
		}
		media.style.height = `${heightPx}px`;
		if (radiusPx > 0) {
			media.style.borderRadius = `${radiusPx}px`;
		}

		const compactSlot = widthPx !== null && widthPx <= 120;

		if (!image || image.source.status === 'empty') {
			const placeholder = createElement(
				'div',
				'og-sc-media-placeholder',
				compactSlot ? '—' : 'No image',
			);
			media.setAttribute('role', 'img');
			media.setAttribute('aria-label', 'No image');
			media.append(placeholder);
		} else {
			const state = states.get(image.id);
			if (image.source.status === 'invalid' || state?.status === 'failed') {
				const placeholder = createElement('div', 'og-sc-media-placeholder');
				placeholder.dataset['failed'] = '';
				const icon = createElement('span', 'og-sc-media-error-icon');
				icon.setAttribute('aria-hidden', 'true');
				icon.innerHTML = errorIcon(24);
				placeholder.append(icon);
				if (!compactSlot) {
					placeholder.append(
						createElement(
							'span',
							undefined,
							image.source.status === 'invalid' ? 'Invalid image URL' : 'Image unavailable',
						),
					);
				}
				media.setAttribute('role', 'img');
				media.setAttribute('aria-label', 'Image unavailable');
				media.append(placeholder);
			} else if (state?.status === 'loaded') {
				// Clone the loaded element so Inspector thumbnails stay mounted and no re-fetch occurs.
				const clone = state.element.cloneNode(false) as HTMLImageElement;
				clone.className = 'og-sc-media-img';
				clone.alt = '';
				media.append(clone);
			}
		}

		if (overlaySize && overlayTitleText) {
			const overlay = createElement('span', 'og-sc-overlay-title', overlayTitleText);
			overlay.dataset['size'] = overlaySize;
			overlay.title = overlayTitleText;
			media.append(overlay);
		}

		return media;
	};

	const buildFieldsElement = (
		specs: readonly CardFieldSpec[],
		fields: ResolvedCardFields,
		padding?: string,
	): HTMLElement => {
		const container = createElement('div', 'og-sc-text');
		if (padding) {
			container.style.padding = padding;
		}
		for (const spec of specs) {
			const value = fields[spec.field];
			if (value === null || value === '') {
				continue;
			}
			const element = createElement('p', 'og-sc-field', value);
			element.dataset['style'] = spec.style;
			element.title = value;
			container.append(element);
		}
		return container;
	};

	const buildCardElement = (
		card: PreviewCard,
		states: ReadonlyMap<number, ImageLoadState>,
	): HTMLElement => {
		const { layout } = card.variant;
		const root = createElement('article', 'og-sc-card');
		root.dataset['platform'] = card.platformId;
		root.dataset['format'] = card.variant.format;
		root.dataset['layout'] = layout.kind;
		if (card.fromTwitterCard) {
			root.dataset['fromTwitterCard'] = '';
		}
		root.style.borderRadius = `${layout.cardRadius}px`;
		root.setAttribute('aria-label', `${card.platformName} ${card.variant.label} preview`);

		if (layout.kind === 'stacked-top-image') {
			const media = buildMediaElement(
				card.image,
				states,
				null,
				layout.mediaHeight,
				0,
				card.fields.title,
				layout.overlayTitle,
			);
			const text = buildFieldsElement(layout.fields, card.fields, layout.bodyPadding);
			root.append(media, text);
			return root;
		}

		if (layout.kind === 'accent-bottom-image') {
			root.dataset['accent'] = layout.accent;
			const text = buildFieldsElement(layout.fields, card.fields);
			const media = buildMediaElement(card.image, states, null, layout.mediaHeight, 5, null, null);
			root.append(text, media);
			return root;
		}

		if (layout.kind === 'horizontal-media-left') {
			root.style.minHeight = `${layout.minHeight}px`;
			root.style.padding = layout.padding;
			if (layout.alignCenter) {
				root.dataset['align'] = 'center';
			}
			const media = buildMediaElement(
				card.image,
				states,
				layout.mediaWidth,
				layout.mediaHeight,
				layout.mediaRadius,
				null,
				null,
			);
			const text = buildFieldsElement(layout.fields, card.fields);
			root.append(media, text);
			return root;
		}

		// horizontal-media-right
		root.style.minHeight = `${layout.minHeight}px`;
		root.style.padding = layout.padding;
		if (layout.accent) {
			root.dataset['accent'] = layout.accent;
		}
		const text = buildFieldsElement(layout.fields, card.fields);
		const media = buildMediaElement(
			card.image,
			states,
			layout.mediaSize,
			layout.mediaSize,
			layout.mediaRadius,
			null,
			null,
		);
		root.append(text, media);
		return root;
	};

	const buildPlatformHeading = (platformId: PlatformId, platformName: string): HTMLElement => {
		const headingElement = createElement('h3', 'og-sc-platform-heading');
		const icon = createElement('span', 'og-sc-platform-icon');
		icon.setAttribute('aria-hidden', 'true');
		icon.innerHTML = PLATFORM_ICONS[platformId];
		headingElement.append(icon, createElement('span', undefined, platformName));
		return headingElement;
	};

	const buildGroupVariantSlot = (
		card: PreviewCard,
		states: ReadonlyMap<number, ImageLoadState>,
	): HTMLElement => {
		const slot = createElement('div', 'og-sc-slot');
		slot.dataset['width'] = String(card.variant.layout.width);

		const bar = createElement('div', 'og-sc-variant-bar');
		const labelText = card.fromTwitterCard
			? `${card.variant.label}\u00a0\u00a0·\u00a0\u00a0From twitter:card`
			: card.variant.label;
		const label = createElement('span', 'og-sc-variant-label', labelText);
		if (card.fromTwitterCard) {
			label.dataset['declared'] = '';
		}
		bar.append(label, buildSourceLabel(card.image));

		slot.append(bar, buildCardElement(card, states));
		return slot;
	};

	const buildSingleSlot = (
		card: PreviewCard,
		states: ReadonlyMap<number, ImageLoadState>,
	): HTMLElement => {
		const slot = createElement('div', 'og-sc-slot');
		slot.dataset['width'] = String(card.variant.layout.width);

		const bar = createElement('div', 'og-sc-single-bar');
		bar.append(
			buildPlatformHeading(card.platformId, card.platformName),
			buildSourceLabel(card.image),
		);

		slot.append(bar, buildCardElement(card, states));
		return slot;
	};

	const renderEmptyMessage = (hasAnyPreviews: boolean): void => {
		if (!hasAnyPreviews) {
			emptyTitle.textContent = 'No social card previews available';
			emptyText.textContent =
				'Add Open Graph or X / Twitter title, description, site name or image tags to preview cards.';
			return;
		}
		if (SPECIAL_FORMATS.includes(formatFilter as never)) {
			emptyTitle.textContent = `No ${FORMAT_FILTER_LABELS[formatFilter]} previews available`;
			emptyText.textContent =
				'No static simulations apply to this special format for the current page metadata. Choose another format above.';
			return;
		}
		emptyTitle.textContent = 'No previews match the selected filters';
		emptyText.textContent =
			'None of the simulated cards use this combination of format and image source. Adjust the format or image filter above.';
	};

	const renderCurrentModel = (renderOptions: { resetScroll?: boolean } = {}): void => {
		const model = latestModel;
		if (!model) {
			return;
		}

		// Drop an image selection that no longer refers to the same declaration on the same page.
		if (selectedImage !== null) {
			const pageKey = getPageOriginAndPath(model.pageUrl);
			const stillValid = model.images.some(
				(image) =>
					image.id === selectedImage?.id &&
					pageKey === selectedImage.pageOriginAndPath &&
					image.format === selectedImage.format &&
					image.rootName === selectedImage.rootName &&
					image.rawUrl === selectedImage.rawUrl,
			);
			if (!stillValid) {
				selectedImage = null;
			}
		}

		syncControlStates();
		if (activeMenu === 'image') {
			rebuildImageMenu();
		}

		const scrollTop = renderOptions.resetScroll ? 0 : body.scrollTop;
		const displayUrl = resolvePreviewPageUrl(
			model.pageUrl,
			model.configuredSite,
			model.configuredBase,
		);
		const allPlatforms = buildPlatformPreviews(model.tags, model.images, displayUrl);
		const grouped = filterAndGroupPreviews(allPlatforms, formatFilter, selectedImage?.id ?? null);

		const groupNodes = grouped.groups.map((group) => {
			const section = createElement('section', 'og-sc-group');
			section.dataset['platform'] = group.platformId;
			const grid = createElement('div', 'og-sc-group-grid');
			grid.append(...group.cards.map((card) => buildGroupVariantSlot(card, model.states)));
			section.append(
				buildPlatformHeading(group.platformId, group.platformName),
				createElement('hr', 'og-sc-group-divider'),
				grid,
			);
			return section;
		});

		const singleNodes = grouped.singles.map((card) => buildSingleSlot(card, model.states));

		groupsContainer.replaceChildren(...groupNodes);
		sectionDivider.hidden = !(grouped.groups.length > 0 && grouped.singles.length > 0);
		singlesContainer.toggleAttribute(
			'data-mobile-layout',
			grouped.singles.length > 0 &&
				grouped.singles.every((card) => card.variant.layout.width === 312),
		);
		singlesContainer.replaceChildren(...singleNodes);

		if (grouped.totalCards === 0) {
			renderEmptyMessage(allPlatforms.length > 0);
			emptyState.hidden = false;
		} else {
			emptyState.hidden = true;
		}

		body.scrollTop = scrollTop;
	};

	const update = (model: SocialCardsModel): void => {
		modal.ensureModal();
		const pageChanged = currentPageUrl !== null && model.pageUrl !== currentPageUrl;
		currentPageUrl = model.pageUrl;
		latestModel = model;

		if (pageChanged) {
			// Dismiss any open menu on page navigation while keeping focus inside the modal dialog.
			closeMenu(true);
			hideSiteTooltip();
		}

		pageUrlElement.textContent = model.pageUrl;
		pageUrlElement.title = model.pageUrl;

		const siteConfigured = Boolean(model.configuredSite && model.configuredSite.trim() !== '');
		siteWarningButton.hidden = siteConfigured;
		if (siteConfigured && siteTooltipVisible) {
			hideSiteTooltip();
		}

		renderCurrentModel();
	};

	return {
		element: modal.dialog,
		isOpen: modal.isOpen,
		open(trigger) {
			modal.open(trigger);
			syncControlStates();
		},
		ensureModal: modal.ensureModal,
		close: modal.close,
		update,
	};
}
