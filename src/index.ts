import type { AstroIntegration } from 'astro';
import {
	OG_INSPECTOR_ICON,
	PACKAGE_NAME,
	TOOLBAR_APP_ID,
	TOOLBAR_APP_NAME,
} from './constants.js';

export default function astroOgInspector(): AstroIntegration {
	return {
		name: PACKAGE_NAME,
		hooks: {
			'astro:config:setup': ({ command, addDevToolbarApp }) => {
				if (command !== 'dev') {
					return;
				}

				addDevToolbarApp({
					id: TOOLBAR_APP_ID,
					name: TOOLBAR_APP_NAME,
					icon: OG_INSPECTOR_ICON,
					entrypoint: `${PACKAGE_NAME}/toolbar`,
				});
			},
		},
	};
}
