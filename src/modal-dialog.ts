import { CLOSE_ICON } from './icons.js';

export interface ModalDialogOptions {
	readonly dialogClassName: string;
	readonly panelClassName: string;
	readonly closeButtonClassName: string;
	readonly closeLabel: string;
	readonly titleId: string;
	readonly scrollContainer: HTMLElement;
	readonly fallbackFocus?: HTMLElement | undefined;
	/**
	 * Optional Escape interceptor for nested menus or popovers inside the dialog.
	 * Returning `true` consumes Escape (and still shields the underlying Inspector from closing).
	 */
	readonly onBeforeEscape?: () => boolean;
	readonly onModalRestored?: () => void;
	readonly onClose?: () => void;
}

export interface ModalDialog {
	readonly dialog: HTMLDialogElement;
	readonly panel: HTMLDivElement;
	readonly closeButton: HTMLButtonElement;
	isOpen(): boolean;
	open(trigger: HTMLElement): void;
	/** Restores native top-layer modality if a DOM swap left the dialog open but non-modal. */
	ensureModal(): void;
	close(options?: { restoreFocus?: boolean }): void;
	/** Prevents Astro's document-level Escape `keyup` listener from closing the Inspector. */
	swallowNextEscapeKeyup(): void;
}

const ESCAPE_KEYUP_GUARD_MS = 1000;

export function createModalDialog(options: ModalDialogOptions): ModalDialog {
	const dialog = document.createElement('dialog');
	dialog.className = options.dialogClassName;
	dialog.setAttribute('aria-labelledby', options.titleId);

	const panel = document.createElement('div');
	panel.className = options.panelClassName;

	const closeButton = document.createElement('button');
	closeButton.className = options.closeButtonClassName;
	closeButton.type = 'button';
	closeButton.setAttribute('aria-label', options.closeLabel);
	closeButton.title = 'Close';
	closeButton.innerHTML = CLOSE_ICON;

	panel.append(closeButton);
	dialog.append(panel);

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
		const scrollTop = options.scrollContainer.scrollTop;
		restoringModal = true;
		try {
			dialog.removeAttribute('open');
			dialog.showModal();
		} finally {
			restoringModal = false;
		}
		options.scrollContainer.scrollTop = scrollTop;
		closeButton.focus({ preventScroll: true });
		options.onModalRestored?.();
	};

	const restoreTriggerFocus = (target: HTMLElement | null): void => {
		if (target && target.isConnected && !(target instanceof HTMLButtonElement && target.disabled)) {
			target.focus();
			return;
		}
		// If all metadata disappeared while open, preview buttons are disabled; move focus to an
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

	// Astro closes the active toolbar app on a document-level `keyup` of Escape. The dialog or an
	// inner menu closes on `keydown`, so that `keyup` would otherwise reach Astro as well.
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
		options.onClose?.();
	});

	dialog.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') {
			event.preventDefault();
			event.stopPropagation();
			swallowNextEscapeKeyup();
			if (options.onBeforeEscape?.()) {
				return;
			}
			close();
		}
	});

	// Fallback for native cancel requests when focus is outside the dialog subtree.
	dialog.addEventListener('cancel', (event) => {
		event.preventDefault();
		swallowNextEscapeKeyup();
		if (options.onBeforeEscape?.()) {
			return;
		}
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

	return {
		dialog,
		panel,
		closeButton,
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
		swallowNextEscapeKeyup,
	};
}
