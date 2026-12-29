export type ImageLoadState =
	| { readonly status: 'loading' }
	| {
			readonly status: 'loaded';
			/** The element that finished loading; reused for display so each image is requested once. */
			readonly element: HTMLImageElement;
			readonly width: number;
			readonly height: number;
	  }
	| { readonly status: 'failed' };

export interface ImageLoadRequest {
	readonly id: number;
	readonly href: string;
}

function withoutHash(href: string): string {
	const hashIndex = href.indexOf('#');
	return hashIndex === -1 ? href : href.slice(0, hashIndex);
}

/**
 * Best-effort resource size reporting. Browsers expose `decodedBodySize` only for same-origin
 * resources or when the server allows it; otherwise it is 0 and no size is reported.
 * `transferSize` and `encodedBodySize` are not file sizes and are never used.
 */
function observeResourceSizes(
	requests: readonly ImageLoadRequest[],
	onResourceSize: (href: string, bytes: number) => void,
	signal: AbortSignal,
): void {
	if (typeof PerformanceObserver === 'undefined') {
		return;
	}

	const pending = new Set(requests.map((request) => withoutHash(request.href)));
	if (pending.size === 0) {
		return;
	}

	let observer: PerformanceObserver;
	try {
		observer = new PerformanceObserver((list) => {
			for (const entry of list.getEntries()) {
				const key = withoutHash(entry.name);
				if (signal.aborted || !pending.has(key) || !(entry instanceof PerformanceResourceTiming)) {
					continue;
				}
				pending.delete(key);
				if (entry.decodedBodySize > 0) {
					onResourceSize(key, entry.decodedBodySize);
				}
			}
			if (pending.size === 0) {
				observer.disconnect();
			}
		});
		observer.observe({ type: 'resource' });
	} catch {
		return;
	}

	signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}

/**
 * Starts all requests at once. Results are reported by image id, never by completion order,
 * and are dropped once `signal` is aborted.
 */
export function loadImages(
	requests: readonly ImageLoadRequest[],
	onState: (id: number, state: ImageLoadState) => void,
	signal: AbortSignal,
	onResourceSize?: (href: string, bytes: number) => void,
): void {
	if (onResourceSize) {
		observeResourceSizes(requests, onResourceSize, signal);
	}

	for (const { id, href } of requests) {
		const image = new Image();
		image.alt = '';
		image.decoding = 'async';

		const detach = (): void => {
			image.onload = null;
			image.onerror = null;
		};

		image.onload = () => {
			detach();
			if (!signal.aborted) {
				onState(id, {
					status: 'loaded',
					element: image,
					width: image.naturalWidth,
					height: image.naturalHeight,
				});
			}
		};

		image.onerror = () => {
			detach();
			if (!signal.aborted) {
				onState(id, { status: 'failed' });
			}
		};

		signal.addEventListener(
			'abort',
			() => {
				detach();
				image.removeAttribute('src');
			},
			{ once: true },
		);

		image.src = href;
	}
}
