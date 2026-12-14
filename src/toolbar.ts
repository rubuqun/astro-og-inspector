import type { DevToolbarMetadata, DevToolbarPlacement } from 'astro';
import { defineToolbarApp } from 'astro/toolbar';
import { OG_INSPECTOR_ICON, PACKAGE_VERSION, PANEL_TITLE } from './constants.js';

const VALID_PLACEMENTS = new Set<DevToolbarPlacement>([
	'bottom-left',
	'bottom-center',
	'bottom-right',
]);

const PANEL_STYLES = `
	astro-dev-toolbar-window {
		width: min(640px, calc(100% - 32px));
		max-width: calc(100vw - 32px);
		box-sizing: border-box;
		overflow-x: hidden;
		background: #13151a;
		border-radius: 12px;
		padding: 20px 24px;
		color: #b8bfce;
		color-scheme: dark;
		font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
	}

	.og-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		width: 100%;
		min-width: 0;
		min-height: 23px;
		box-sizing: border-box;
	}

	.og-title-group {
		display: flex;
		align-items: center;
		min-width: 0;
		flex-shrink: 0;
	}

	.og-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 23px;
		height: 23px;
		margin-right: 11px;
		color: #FFFFFF;
		--og-icon-accent: #C4A1FF;
		flex-shrink: 0;
	}

	.og-icon svg {
		width: 23px;
		height: 23px;
		display: block;
	}

	.og-title {
		margin: 0;
		color: #f6f7fb;
		font-size: 18px;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: 0;
		white-space: nowrap;
	}

	.og-version {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 21px;
		margin-left: 14px;
		padding: 0 7px;
		border-radius: 6px;
		background: #2b2f3a;
		color: #b8bfce;
		font-family: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
		font-size: 12px;
		font-weight: 500;
		line-height: 1.2;
		white-space: nowrap;
		flex-shrink: 0;
	}

	.og-page-url {
		display: block;
		min-width: 0;
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: #b8bfce;
		font-family: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
		font-size: 13px;
		font-weight: 400;
		line-height: 1.2;
	}

	@media (max-width: 560px) {
		astro-dev-toolbar-window {
			padding: 16px;
		}

		.og-header {
			flex-direction: column;
			align-items: stretch;
			justify-content: flex-start;
			gap: 8px;
		}

		.og-title-group {
			flex-wrap: wrap;
			column-gap: 10px;
			row-gap: 6px;
			flex-shrink: 1;
		}

		.og-icon {
			margin-right: 0;
		}

		.og-title {
			max-width: 100%;
			overflow: hidden;
			text-overflow: ellipsis;
			font-size: 16px;
		}

		.og-version {
			margin-left: 0;
		}

		.og-page-url {
			width: 100%;
			font-size: 12px;
		}
	}

	@media (max-width: 360px) {
		astro-dev-toolbar-window {
			padding: 14px;
		}

		.og-title-group {
			column-gap: 8px;
		}

		.og-icon {
			width: 20px;
			height: 20px;
		}

		.og-icon svg {
			width: 20px;
			height: 20px;
		}

		.og-title {
			font-size: 15px;
		}

		.og-version {
			height: 19px;
			padding: 0 6px;
			font-size: 11px;
		}
	}
`;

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

export default defineToolbarApp({
	init(canvas, app) {
		const styleElement = document.createElement('style');
		styleElement.textContent = PANEL_STYLES;

		const windowElement = document.createElement('astro-dev-toolbar-window');
		windowElement.setAttribute('role', 'region');
		windowElement.setAttribute('aria-labelledby', 'og-inspector-title');

		const initialPlacement = getInitialToolbarPlacement();
		if (initialPlacement) {
			windowElement.placement = initialPlacement;
		}

		const headerElement = document.createElement('header');
		headerElement.className = 'og-header';

		const titleGroupElement = document.createElement('div');
		titleGroupElement.className = 'og-title-group';

		const iconElement = document.createElement('span');
		iconElement.className = 'og-icon';
		iconElement.setAttribute('aria-hidden', 'true');
		iconElement.innerHTML = OG_INSPECTOR_ICON;

		const titleElement = document.createElement('h1');
		titleElement.id = 'og-inspector-title';
		titleElement.className = 'og-title';
		titleElement.textContent = PANEL_TITLE;

		const versionElement = document.createElement('span');
		versionElement.className = 'og-version';
		versionElement.textContent = `v${PACKAGE_VERSION}`;

		titleGroupElement.append(iconElement, titleElement, versionElement);

		const pageUrlElement = document.createElement('span');
		pageUrlElement.className = 'og-page-url';

		const updatePageUrl = (): void => {
			pageUrlElement.textContent = window.location.href;
			pageUrlElement.title = window.location.href;
		};
		updatePageUrl();

		headerElement.append(titleGroupElement, pageUrlElement);
		windowElement.append(headerElement);
		canvas.append(styleElement, windowElement);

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
			if (state) {
				updatePageUrl();
				document.addEventListener('click', handleOutsideClick, true);
			} else {
				document.removeEventListener('click', handleOutsideClick, true);
			}
		});

		app.onToolbarPlacementUpdated(({ placement }) => {
			windowElement.placement = placement;
		});

		document.addEventListener('astro:after-swap', updatePageUrl);
	},
});
