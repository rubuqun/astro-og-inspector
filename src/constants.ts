import packageJson from 'astro-og-inspector/package.json' with { type: 'json' };

export const PACKAGE_NAME = packageJson.name;
export const PACKAGE_VERSION = packageJson.version;

export const TOOLBAR_APP_ID = PACKAGE_NAME;
export const TOOLBAR_APP_NAME = 'OG Inspector';
export const PANEL_TITLE = 'Open Graph Inspector';

export const OG_INSPECTOR_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 5H15V17H3ZM9 20H21V8H18M4 14L8 10L11 13L14 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
