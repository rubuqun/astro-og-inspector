import { realpath, stat } from 'node:fs/promises';
import { extname, join, sep } from 'node:path';
import type { AstroIntegration } from 'astro';
import {
	FILE_INFO_MAX_PATHS,
	FILE_INFO_MAX_PATH_LENGTH,
	FILE_INFO_REQUEST_EVENT,
	FILE_INFO_RESULT_EVENT,
} from './constants.js';

type DevServer = Parameters<
	NonNullable<AstroIntegration['hooks']['astro:server:setup']>
>[0]['server'];

export interface FileInfo {
	readonly size: number;
	/** Modification time in milliseconds since the Unix epoch. */
	readonly modified: number;
}

export interface FileInfoServiceOptions {
	/** Absolute path of the configured public directory. */
	readonly publicRoot: string;
	/** Configured `base`, for example `/` or `/docs`. */
	readonly base: string;
}

const IMAGE_EXTENSIONS = new Set([
	'.png',
	'.jpg',
	'.jpeg',
	'.gif',
	'.webp',
	'.avif',
	'.svg',
	'.ico',
	'.bmp',
]);

const REQUEST_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
// Control characters, path separators and `:` (NTFS alternate data streams) are never valid.
// eslint-disable-next-line no-control-regex
const FORBIDDEN_SEGMENT_CHARACTERS = /[\u0000-\u001f\\/:]/;

function isAllowedName(name: string): boolean {
	return name !== '' && !name.startsWith('.') && IMAGE_EXTENSIONS.has(extname(name).toLowerCase());
}

/**
 * Maps a request pathname to decoded path segments below the public directory.
 * Returns `null` for anything that is not a plain, visible image file path under `base`.
 */
export function parsePublicPath(urlPath: string, base: string): string[] | null {
	if (
		urlPath.length === 0 ||
		urlPath.length > FILE_INFO_MAX_PATH_LENGTH ||
		!urlPath.startsWith('/') ||
		/[?#]/.test(urlPath)
	) {
		return null;
	}

	// Compare on a segment boundary so `/play` never matches `/playground/...`.
	const basePrefix = base.replace(/\/+$/, '');
	let relative = urlPath;
	if (basePrefix !== '') {
		if (!urlPath.startsWith(`${basePrefix}/`)) {
			return null;
		}
		relative = urlPath.slice(basePrefix.length);
	}

	const segments: string[] = [];
	for (const rawSegment of relative.slice(1).split('/')) {
		let segment: string;
		try {
			segment = decodeURIComponent(rawSegment);
		} catch {
			return null;
		}

		if (
			segment === '' ||
			segment === '.' ||
			segment === '..' ||
			segment.startsWith('.') ||
			FORBIDDEN_SEGMENT_CHARACTERS.test(segment)
		) {
			return null;
		}
		segments.push(segment);
	}

	const fileName = segments.at(-1);
	return fileName !== undefined && isAllowedName(fileName) ? segments : null;
}

/**
 * Returns the size and modification time of an image inside the public directory.
 * Every failure (missing, forbidden, escaping symlink, I/O error) yields `null`, so callers
 * cannot distinguish reasons or learn anything about paths outside the public directory.
 */
export async function statPublicFile(
	options: FileInfoServiceOptions,
	urlPath: string,
): Promise<FileInfo | null> {
	const segments = parsePublicPath(urlPath, options.base);
	if (!segments) {
		return null;
	}

	try {
		const realRoot = await realpath(options.publicRoot);
		const realTarget = await realpath(join(realRoot, ...segments));
		if (!realTarget.startsWith(realRoot + sep)) {
			return null;
		}

		// The canonical target must satisfy the same rules as the requested path.
		const canonicalSegments = realTarget.slice(realRoot.length + 1).split(sep);
		if (canonicalSegments.some((segment) => segment.startsWith('.'))) {
			return null;
		}
		const canonicalName = canonicalSegments.at(-1);
		if (canonicalName === undefined || !isAllowedName(canonicalName)) {
			return null;
		}

		const stats = await stat(realTarget);
		if (!stats.isFile()) {
			return null;
		}
		return { size: stats.size, modified: Math.floor(stats.mtimeMs) };
	} catch {
		return null;
	}
}

function readRequest(payload: unknown): { requestId: string; paths: string[] } | null {
	if (typeof payload !== 'object' || payload === null) {
		return null;
	}

	const { requestId, paths } = payload as { requestId?: unknown; paths?: unknown };
	if (
		typeof requestId !== 'string' ||
		!REQUEST_ID_PATTERN.test(requestId) ||
		!Array.isArray(paths) ||
		paths.length > FILE_INFO_MAX_PATHS ||
		!paths.every((path): path is string => typeof path === 'string')
	) {
		return null;
	}

	return { requestId, paths: [...new Set(paths)] };
}

const registeredServers = new WeakSet<object>();

/**
 * Answers file information requests from the toolbar app. Responses go only to the client
 * that asked, through the dev server's HMR channel. Registered once per dev server.
 */
export function registerFileInfoService(server: DevServer, options: FileInfoServiceOptions): void {
	if (registeredServers.has(server)) {
		return;
	}
	registeredServers.add(server);

	server.hot.on(FILE_INFO_REQUEST_EVENT, (payload: unknown, client) => {
		const request = readRequest(payload);
		if (!request) {
			return;
		}

		void (async () => {
			const results = await Promise.all(
				request.paths.map(async (path) => {
					const info = await statPublicFile(options, path);
					return info ? { path, size: info.size, modified: info.modified } : null;
				}),
			);

			client.send(FILE_INFO_RESULT_EVENT, {
				requestId: request.requestId,
				results: results.filter((result) => result !== null),
			});
		})();
	});
}
