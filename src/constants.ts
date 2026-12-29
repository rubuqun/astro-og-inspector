import packageJson from 'astro-og-inspector/package.json' with { type: 'json' };

export const PACKAGE_NAME = packageJson.name;
export const PACKAGE_VERSION = packageJson.version;

export const TOOLBAR_APP_ID = PACKAGE_NAME;
export const TOOLBAR_APP_NAME = 'OG Inspector';
export const PANEL_TITLE = 'Open Graph Inspector';

// Inline SVG from assets/toolbar/icon-toolbar-dark.svg (parameterized with currentColor and --og-icon-accent).
export const OG_INSPECTOR_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
	<path d="M1.25 4.25V2.75A1.5 1.5 0 0 1 2.75 1.25H4.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
	<path d="M15.75 1.25H17.25A1.5 1.5 0 0 1 18.75 2.75V4.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
	<path d="M1.25 15.75V17.25A1.5 1.5 0 0 0 2.75 18.75H4.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
	<path d="M15.75 18.75H17.25A1.5 1.5 0 0 0 18.75 17.25V15.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
	<rect x="4.25" y="4" width="11.5" height="8.25" rx="1.6" stroke="var(--og-icon-accent, currentColor)" stroke-width="1.5"/>
	<path d="M4.9 10.6L8 7.5L10.3 9.5L12.6 6.9L15.1 9.8" stroke="var(--og-icon-accent, currentColor)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
	<rect x="3.75" y="14.75" width="9" height="1.65" rx="0.825" fill="currentColor"/>
</svg>`;

export const SITE_NOT_SET_MESSAGE = 'The site option is not set in astro.config.mjs.';
export const SOCIAL_CARDS_MISSING_SITE_MESSAGE =
	'Set site in astro.config.mjs to preview production URLs. Until then, cards use the current page URL (Astro.url).';
export const LOCALHOST_URL_MESSAGE = 'This URL points to localhost.';
export const LOCAL_NETWORK_URL_MESSAGE = 'This URL points to a local network address.';

export const FORMAT_LABELS = {
	og: 'Open Graph',
	twitter: 'X / Twitter',
} as const;

export const FILE_INFO_REQUEST_EVENT = `${PACKAGE_NAME}:file-info`;
export const FILE_INFO_RESULT_EVENT = `${PACKAGE_NAME}:file-info-result`;
export const FILE_INFO_MAX_PATHS = 64;
export const FILE_INFO_MAX_PATH_LENGTH = 2048;
export const FILE_INFO_TIMEOUT_MS = 3000;
