import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { OG_INSPECTOR_ICON, PACKAGE_NAME, TOOLBAR_APP_ID, TOOLBAR_APP_NAME } from './constants.js';
import { registerFileInfoService } from './file-info-server.js';

export default function astroOgInspector(): AstroIntegration {
	let isDevCommand = false;
	let publicRoot: string | undefined;
	let base = '/';

	return {
		name: PACKAGE_NAME,
		hooks: {
			'astro:config:setup': ({ command, addDevToolbarApp }) => {
				if (command !== 'dev') {
					return;
				}
				isDevCommand = true;

				addDevToolbarApp({
					id: TOOLBAR_APP_ID,
					name: TOOLBAR_APP_NAME,
					icon: OG_INSPECTOR_ICON,
					entrypoint: `${PACKAGE_NAME}/toolbar`,
				});
			},
			'astro:config:done': ({ config }) => {
				if (isDevCommand) {
					publicRoot = fileURLToPath(config.publicDir);
					base = config.base;
				}
			},
			'astro:server:setup': ({ server }) => {
				if (isDevCommand && publicRoot) {
					registerFileInfoService(server, { publicRoot, base });
				}
			},
		},
	};
}
