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

/**
 * Starts all requests at once. Results are reported by image id, never by completion order,
 * and are dropped once `signal` is aborted.
 */
export function loadImages(
	requests: readonly ImageLoadRequest[],
	onState: (id: number, state: ImageLoadState) => void,
	signal: AbortSignal,
): void {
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
