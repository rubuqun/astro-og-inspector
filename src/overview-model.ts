import type { ImageLoadState } from './image-loader.js';
import type { MetadataFormat } from './page-metadata.js';
import type { ImageSource } from './url-utils.js';

/** Minimal view of an image declaration needed by the overview. */
export interface OverviewImage {
	readonly id: number;
	readonly format: MetadataFormat;
	readonly rootName: string;
	readonly rawUrl: string;
	readonly source: ImageSource;
}

export interface ResourceFileInfo {
	/** Exact file size in bytes, or `null` when it cannot be determined reliably. */
	readonly size: number | null;
	/** Modification time in milliseconds since the Unix epoch, or `null` when unavailable. */
	readonly modified: number | null;
}

export type EntryStatus = 'loading' | 'loaded' | 'failed';
export type FailureReason = 'load' | 'invalid' | 'empty';

export interface OverviewEntry {
	readonly image: OverviewImage;
	readonly status: EntryStatus;
	readonly failure: FailureReason | null;
	readonly width: number;
	readonly height: number;
	/** Identity of the resolved resource (URL without fragment), or `null` without a valid URL. */
	readonly resourceKey: string | null;
	readonly size: number | null;
	readonly modified: number | null;
}

export interface OverviewSummary {
	readonly imageCount: number;
	readonly loadedCount: number;
	readonly failedCount: number;
	/** Sum of known sizes of unique successfully loaded resources. */
	readonly totalBytes: number;
	readonly knownSizeCount: number;
	/** Unique successfully loaded resources whose size is unknown. */
	readonly unknownSizeCount: number;
}

/** Resource identity: the resolved URL without its fragment. Query strings stay significant. */
export function resourceKey(href: string): string {
	try {
		const url = new URL(href);
		url.hash = '';
		return url.href;
	} catch {
		return href;
	}
}

export function buildEntries(
	images: readonly OverviewImage[],
	states: ReadonlyMap<number, ImageLoadState>,
	fileInfo: ReadonlyMap<string, ResourceFileInfo>,
): OverviewEntry[] {
	return images.map((image): OverviewEntry => {
		const key = image.source.href === null ? null : resourceKey(image.source.href);
		const info = key === null ? undefined : fileInfo.get(key);
		const base = {
			image,
			resourceKey: key,
			size: info?.size ?? null,
			modified: info?.modified ?? null,
		};

		if (image.source.status === 'empty' || image.source.status === 'invalid') {
			return {
				...base,
				status: 'failed',
				failure: image.source.status,
				width: 0,
				height: 0,
				size: null,
				modified: null,
			};
		}

		const state = states.get(image.id);
		if (state?.status === 'loaded') {
			return { ...base, status: 'loaded', failure: null, width: state.width, height: state.height };
		}
		if (state?.status === 'failed') {
			return {
				...base,
				status: 'failed',
				failure: 'load',
				width: 0,
				height: 0,
				size: null,
				modified: null,
			};
		}
		return { ...base, status: 'loading', failure: null, width: 0, height: 0 };
	});
}

/**
 * Every declaration counts as an image. Each successfully loaded unique resource contributes
 * its size once; failed requests and unknown sizes never contribute to the total.
 */
export function summarize(entries: readonly OverviewEntry[]): OverviewSummary {
	const sizeByResource = new Map<string, number | null>();
	let loadedCount = 0;
	let failedCount = 0;

	for (const entry of entries) {
		if (entry.status === 'failed') {
			failedCount += 1;
		} else if (entry.status === 'loaded') {
			loadedCount += 1;
			if (entry.resourceKey !== null) {
				const known = sizeByResource.get(entry.resourceKey);
				sizeByResource.set(entry.resourceKey, known ?? entry.size);
			}
		}
	}

	let totalBytes = 0;
	let knownSizeCount = 0;
	let unknownSizeCount = 0;
	for (const size of sizeByResource.values()) {
		if (size === null) {
			unknownSizeCount += 1;
		} else {
			knownSizeCount += 1;
			totalBytes += size;
		}
	}

	return {
		imageCount: entries.length,
		loadedCount,
		failedCount,
		totalBytes,
		knownSizeCount,
		unknownSizeCount,
	};
}

const numberFormat = new Intl.NumberFormat('en-US');

export function formatBytes(bytes: number): string {
	return `${numberFormat.format(bytes)} B`;
}

/**
 * Decimal total (1 KB = 1000 bytes). Totals under 1000 bytes stay exact. A complete total is
 * rounded to the nearest KB; a lower bound is rounded down so it never overstates the sum.
 */
export function formatTotalSize(summary: OverviewSummary): string {
	if (summary.knownSizeCount === 0) {
		return 'Unavailable';
	}

	const incomplete = summary.unknownSizeCount > 0;
	const prefix = incomplete ? '≥ ' : '';
	if (summary.totalBytes < 1000) {
		return `${prefix}${formatBytes(summary.totalBytes)}`;
	}

	const kilobytes = incomplete
		? Math.floor(summary.totalBytes / 1000)
		: Math.round(summary.totalBytes / 1000);
	return `${prefix}${numberFormat.format(kilobytes)} KB`;
}

export function formatImageCount(count: number): string {
	return `${numberFormat.format(count)} ${count === 1 ? 'Image' : 'Images'}`;
}

export function formatUnknownSizeCount(count: number): string {
	return `${numberFormat.format(count)} ${count === 1 ? 'size' : 'sizes'} unknown`;
}

const dateTimeFormat = new Intl.DateTimeFormat('en-US', {
	year: 'numeric',
	month: 'short',
	day: 'numeric',
	hour: '2-digit',
	minute: '2-digit',
	second: '2-digit',
	hourCycle: 'h23',
});

/** Formats as `Dec 14, 2026 · 14:32:08` in the local time zone, including seconds. */
export function formatModified(timestamp: number): string {
	const parts = dateTimeFormat.formatToParts(new Date(timestamp));
	const get = (type: Intl.DateTimeFormatPartTypes): string =>
		parts.find((part) => part.type === type)?.value ?? '';
	return `${get('month')} ${get('day')}, ${get('year')} · ${get('hour')}:${get('minute')}:${get('second')}`;
}

export interface UrlDisplayParts {
	/** Present only for URLs on another origin than the page. */
	readonly origin: string | null;
	readonly path: string;
	readonly query: string;
	readonly hash: string;
}

/** Splits a resolved URL for display without altering any part of it. */
export function describeUrlForDisplay(href: string, pageOrigin: string): UrlDisplayParts | null {
	let url: URL;
	try {
		url = new URL(href);
	} catch {
		return null;
	}

	if (url.protocol === 'data:') {
		return null;
	}

	return {
		origin: url.origin === pageOrigin ? null : url.origin,
		path: url.pathname,
		query: url.search,
		hash: url.hash,
	};
}
