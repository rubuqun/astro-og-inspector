import type { ToolbarServerHelpers } from 'astro';
import {
	FILE_INFO_MAX_PATHS,
	FILE_INFO_MAX_PATH_LENGTH,
	FILE_INFO_REQUEST_EVENT,
	FILE_INFO_RESULT_EVENT,
	FILE_INFO_TIMEOUT_MS,
} from './constants.js';

export interface PublicFileInfo {
	readonly size: number;
	readonly modified: number;
}

export interface FileInfoClient {
	/**
	 * Asks the dev server for size and modification time of public files by URL pathname.
	 * Resolves with the paths the server could answer; never rejects.
	 */
	request(paths: readonly string[], signal: AbortSignal): Promise<Map<string, PublicFileInfo>>;
}

function createRequestId(): string {
	const bytes = new Uint8Array(12);
	crypto.getRandomValues(bytes);
	return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function readResults(payload: unknown): Map<string, PublicFileInfo> {
	const results = new Map<string, PublicFileInfo>();
	const list = (payload as { results?: unknown } | null)?.results;
	if (!Array.isArray(list)) {
		return results;
	}

	for (const item of list.slice(0, FILE_INFO_MAX_PATHS)) {
		const { path, size, modified } = (item ?? {}) as Record<string, unknown>;
		if (
			typeof path === 'string' &&
			typeof size === 'number' &&
			typeof modified === 'number' &&
			Number.isFinite(size) &&
			Number.isFinite(modified) &&
			size >= 0
		) {
			results.set(path, { size, modified });
		}
	}
	return results;
}

/**
 * The result listener is registered once; responses are matched to pending requests by id,
 * so late or foreign responses are ignored.
 */
export function createFileInfoClient(server: ToolbarServerHelpers): FileInfoClient {
	const pending = new Map<string, (results: Map<string, PublicFileInfo>) => void>();

	server.on<unknown>(FILE_INFO_RESULT_EVENT, (payload) => {
		const requestId = (payload as { requestId?: unknown } | null)?.requestId;
		if (typeof requestId !== 'string') {
			return;
		}
		pending.get(requestId)?.(readResults(payload));
	});

	return {
		request(paths, signal) {
			const uniquePaths = [...new Set(paths)]
				.filter((path) => path.length <= FILE_INFO_MAX_PATH_LENGTH)
				.slice(0, FILE_INFO_MAX_PATHS);
			if (uniquePaths.length === 0 || signal.aborted) {
				return Promise.resolve(new Map());
			}

			return new Promise((resolve) => {
				const requestId = createRequestId();
				const settle = (results: Map<string, PublicFileInfo>): void => {
					window.clearTimeout(timer);
					pending.delete(requestId);
					signal.removeEventListener('abort', onAbort);
					resolve(signal.aborted ? new Map() : results);
				};
				const onAbort = (): void => settle(new Map());

				pending.set(requestId, settle);
				signal.addEventListener('abort', onAbort, { once: true });
				const timer = window.setTimeout(() => settle(new Map()), FILE_INFO_TIMEOUT_MS);
				server.send(FILE_INFO_REQUEST_EVENT, { requestId, paths: uniquePaths });
			});
		},
	};
}
