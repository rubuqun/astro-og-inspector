import type { MetadataFormat, MetadataTag } from './page-metadata.js';
import type { ImageSource } from './url-utils.js';

export type PlatformId =
	| 'whatsapp'
	| 'facebook'
	| 'telegram'
	| 'imessage'
	| 'twitter'
	| 'reddit'
	| 'linkedin'
	| 'discord'
	| 'slack'
	| 'bluesky'
	| 'mastodon';

export type StandardCardFormat = 'large' | 'compact' | 'mobile';
export type SpecialCardFormat = 'icon' | 'player' | 'app';
export type CardFormat = StandardCardFormat | SpecialCardFormat;
export type FormatFilter = 'all' | CardFormat;
export type PreviewTheme = 'dark' | 'light';

export interface PreviewImageSource {
	readonly id: number;
	readonly format: MetadataFormat;
	readonly rootName: string;
	readonly rawUrl: string;
	readonly source: ImageSource;
}

export type CardFieldName = 'siteName' | 'title' | 'description' | 'url';
export type CardFieldStyle =
	| 'title-lg'
	| 'title-md'
	| 'title-sm'
	| 'title-link-lg'
	| 'title-link-sm'
	| 'desc-sm'
	| 'desc-xs'
	| 'desc-3'
	| 'desc-primary'
	| 'url-xs'
	| 'url-sm'
	| 'url-md'
	| 'site-accent'
	| 'site-accent-xs'
	| 'site-muted-xs';

export interface CardFieldSpec {
	readonly field: CardFieldName;
	readonly style: CardFieldStyle;
}

export type CardLayoutSpec =
	| {
			readonly kind: 'stacked-top-image';
			readonly width: 360 | 312;
			readonly cardRadius: number;
			readonly mediaHeight: number;
			readonly overlayTitle: 'lg' | 'sm' | null;
			readonly bodyPadding: string;
			readonly fields: readonly CardFieldSpec[];
	  }
	| {
			readonly kind: 'accent-bottom-image';
			readonly width: 360;
			readonly cardRadius: number;
			readonly accent: 'telegram' | 'discord';
			readonly mediaHeight: number;
			readonly fields: readonly CardFieldSpec[];
	  }
	| {
			readonly kind: 'horizontal-media-left';
			readonly width: 360;
			readonly cardRadius: number;
			readonly minHeight: number;
			readonly padding: string;
			readonly alignCenter: boolean;
			readonly mediaWidth: number;
			readonly mediaHeight: number;
			readonly mediaRadius: number;
			readonly fields: readonly CardFieldSpec[];
	  }
	| {
			readonly kind: 'horizontal-media-right';
			readonly width: 360 | 312;
			readonly cardRadius: number;
			readonly minHeight: number;
			readonly padding: string;
			readonly accent: 'telegram' | 'slack' | null;
			readonly mediaSize: number;
			readonly mediaRadius: number;
			readonly fields: readonly CardFieldSpec[];
	  };

export interface VariantDefinition {
	readonly format: StandardCardFormat;
	readonly label: string;
	readonly layout: CardLayoutSpec;
}

export interface PlatformDefinition {
	readonly id: PlatformId;
	readonly name: string;
	readonly metadataSource: 'og' | 'twitter-with-og-fallback';
	readonly variants: readonly VariantDefinition[];
}

export interface ResolvedCardFields {
	readonly title: string | null;
	readonly description: string | null;
	readonly siteName: string | null;
	readonly url: string;
}

export interface PreviewCard {
	readonly platformId: PlatformId;
	readonly platformName: string;
	readonly variant: VariantDefinition;
	readonly fields: ResolvedCardFields;
	readonly image: PreviewImageSource | null;
	/** True when this X / Twitter variant matches the page's declared `twitter:card` value. */
	readonly fromTwitterCard: boolean;
}

export interface PlatformPreviewGroup {
	readonly platformId: PlatformId;
	readonly platformName: string;
	readonly cards: readonly PreviewCard[];
}

export interface GroupedPreviews {
	/** Platforms with two or more matching variants, rendered in full-width rows with dividers. */
	readonly groups: readonly PlatformPreviewGroup[];
	/** Platforms with exactly one matching variant, rendered in a multi-column grid below groups. */
	readonly singles: readonly PreviewCard[];
	readonly totalCards: number;
}

export const FORMAT_FILTER_LABELS: Readonly<Record<FormatFilter, string>> = {
	all: 'All',
	large: 'Large',
	compact: 'Compact',
	mobile: 'Mobile',
	icon: 'Icon',
	player: 'Player',
	app: 'App',
};

export const SPECIAL_FORMATS: readonly SpecialCardFormat[] = ['icon', 'player', 'app'];

/**
 * Canonical platform definitions in base visual order. Grouping (>= 2 remaining variants first,
 * single-variant platforms in a grid afterwards) naturally produces the approved order across All
 * (board 01), Mobile (board 03), Large with iMessage before X / Twitter (board 05), and filtered
 * views (board 07).
 */
export const PLATFORM_DEFINITIONS: readonly PlatformDefinition[] = [
	{
		id: 'whatsapp',
		name: 'WhatsApp',
		metadataSource: 'og',
		variants: [
			{
				format: 'large',
				label: 'Large',
				layout: {
					kind: 'stacked-top-image',
					width: 360,
					cardRadius: 11,
					mediaHeight: 189,
					overlayTitle: null,
					bodyPadding: '10px 14px 12px',
					fields: [
						{ field: 'title', style: 'title-md' },
						{ field: 'description', style: 'desc-xs' },
						{ field: 'url', style: 'url-sm' },
					],
				},
			},
			{
				format: 'compact',
				label: 'Compact',
				layout: {
					kind: 'horizontal-media-left',
					width: 360,
					cardRadius: 11,
					minHeight: 106,
					padding: '12px 14px 12px 12px',
					alignCenter: false,
					mediaWidth: 82,
					mediaHeight: 82,
					mediaRadius: 5,
					fields: [
						{ field: 'url', style: 'url-sm' },
						{ field: 'title', style: 'title-sm' },
						{ field: 'description', style: 'desc-sm' },
					],
				},
			},
			{
				format: 'mobile',
				label: 'Mobile',
				layout: {
					kind: 'stacked-top-image',
					width: 312,
					cardRadius: 12,
					mediaHeight: 143,
					overlayTitle: null,
					bodyPadding: '10px 12px 12px',
					fields: [
						{ field: 'title', style: 'title-md' },
						{ field: 'description', style: 'desc-sm' },
						{ field: 'url', style: 'url-sm' },
					],
				},
			},
		],
	},
	{
		id: 'facebook',
		name: 'Facebook',
		metadataSource: 'og',
		variants: [
			{
				format: 'large',
				label: 'Large',
				layout: {
					kind: 'stacked-top-image',
					width: 360,
					cardRadius: 11,
					mediaHeight: 189,
					overlayTitle: null,
					bodyPadding: '10px 14px 14px',
					fields: [
						{ field: 'url', style: 'url-xs' },
						{ field: 'title', style: 'title-lg' },
					],
				},
			},
			{
				format: 'compact',
				label: 'Compact',
				layout: {
					kind: 'horizontal-media-left',
					width: 360,
					cardRadius: 11,
					minHeight: 106,
					padding: '12px 14px 12px 12px',
					alignCenter: false,
					mediaWidth: 82,
					mediaHeight: 82,
					mediaRadius: 5,
					fields: [
						{ field: 'url', style: 'url-sm' },
						{ field: 'title', style: 'title-sm' },
						{ field: 'description', style: 'desc-sm' },
					],
				},
			},
			{
				format: 'mobile',
				label: 'Mobile',
				layout: {
					kind: 'stacked-top-image',
					width: 312,
					cardRadius: 12,
					mediaHeight: 154,
					overlayTitle: null,
					bodyPadding: '10px 12px 14px',
					fields: [
						{ field: 'url', style: 'url-xs' },
						{ field: 'title', style: 'title-lg' },
					],
				},
			},
		],
	},
	{
		id: 'telegram',
		name: 'Telegram',
		metadataSource: 'og',
		variants: [
			{
				format: 'large',
				label: 'Large',
				layout: {
					kind: 'accent-bottom-image',
					width: 360,
					cardRadius: 11,
					accent: 'telegram',
					mediaHeight: 164,
					fields: [
						{ field: 'siteName', style: 'site-accent' },
						{ field: 'title', style: 'title-md' },
						{ field: 'description', style: 'desc-primary' },
					],
				},
			},
			{
				format: 'compact',
				label: 'Compact',
				layout: {
					kind: 'horizontal-media-right',
					width: 360,
					cardRadius: 11,
					minHeight: 106,
					padding: '12px 14px 12px 15px',
					accent: 'telegram',
					mediaSize: 82,
					mediaRadius: 5,
					fields: [
						{ field: 'siteName', style: 'site-accent-xs' },
						{ field: 'title', style: 'title-sm' },
						{ field: 'description', style: 'desc-sm' },
					],
				},
			},
			{
				format: 'mobile',
				label: 'Mobile',
				layout: {
					kind: 'horizontal-media-right',
					width: 312,
					cardRadius: 12,
					minHeight: 141,
					padding: '12px 12px 14px 14px',
					accent: 'telegram',
					mediaSize: 78,
					mediaRadius: 6,
					fields: [
						{ field: 'siteName', style: 'site-accent' },
						{ field: 'title', style: 'title-md' },
						{ field: 'description', style: 'desc-3' },
					],
				},
			},
		],
	},
	{
		id: 'imessage',
		name: 'iMessage',
		metadataSource: 'og',
		variants: [
			{
				format: 'large',
				label: 'Large',
				layout: {
					kind: 'stacked-top-image',
					width: 360,
					cardRadius: 17,
					mediaHeight: 189,
					overlayTitle: null,
					bodyPadding: '10px 14px 14px',
					fields: [
						{ field: 'title', style: 'title-md' },
						{ field: 'url', style: 'url-md' },
					],
				},
			},
		],
	},
	{
		id: 'twitter',
		name: 'X / Twitter',
		metadataSource: 'twitter-with-og-fallback',
		variants: [
			{
				format: 'large',
				label: 'Large',
				layout: {
					kind: 'stacked-top-image',
					width: 360,
					cardRadius: 11,
					mediaHeight: 180,
					overlayTitle: 'sm',
					bodyPadding: '12px 14px 14px',
					fields: [{ field: 'url', style: 'url-md' }],
				},
			},
			{
				format: 'compact',
				label: 'Compact',
				layout: {
					kind: 'horizontal-media-right',
					width: 360,
					cardRadius: 11,
					minHeight: 106,
					padding: '12px 14px 12px 15px',
					accent: null,
					mediaSize: 82,
					mediaRadius: 5,
					fields: [
						{ field: 'url', style: 'url-sm' },
						{ field: 'title', style: 'title-sm' },
						{ field: 'description', style: 'desc-sm' },
					],
				},
			},
			{
				format: 'mobile',
				label: 'Mobile',
				layout: {
					kind: 'stacked-top-image',
					width: 312,
					cardRadius: 12,
					mediaHeight: 156,
					overlayTitle: 'lg',
					bodyPadding: '9px 12px 11px',
					fields: [{ field: 'url', style: 'url-md' }],
				},
			},
		],
	},
	{
		id: 'reddit',
		name: 'Reddit',
		metadataSource: 'og',
		variants: [
			{
				format: 'compact',
				label: 'Compact',
				layout: {
					kind: 'horizontal-media-right',
					width: 360,
					cardRadius: 11,
					minHeight: 112,
					padding: '12px 12px 14px 14px',
					accent: null,
					mediaSize: 82,
					mediaRadius: 7,
					fields: [
						{ field: 'url', style: 'url-sm' },
						{ field: 'title', style: 'title-sm' },
						{ field: 'description', style: 'desc-sm' },
					],
				},
			},
		],
	},
	{
		id: 'linkedin',
		name: 'LinkedIn',
		metadataSource: 'og',
		variants: [
			{
				format: 'compact',
				label: 'Compact',
				layout: {
					kind: 'horizontal-media-left',
					width: 360,
					cardRadius: 11,
					minHeight: 116,
					padding: '20px 14px 20px 12px',
					alignCenter: true,
					mediaWidth: 110,
					mediaHeight: 74,
					mediaRadius: 4,
					fields: [
						{ field: 'title', style: 'title-md' },
						{ field: 'url', style: 'url-md' },
					],
				},
			},
		],
	},
	{
		id: 'discord',
		name: 'Discord',
		metadataSource: 'og',
		variants: [
			{
				format: 'large',
				label: 'Large',
				layout: {
					kind: 'accent-bottom-image',
					width: 360,
					cardRadius: 11,
					accent: 'discord',
					mediaHeight: 155,
					fields: [
						{ field: 'siteName', style: 'site-accent' },
						{ field: 'title', style: 'title-link-lg' },
						{ field: 'description', style: 'desc-primary' },
					],
				},
			},
		],
	},
	{
		id: 'slack',
		name: 'Slack',
		metadataSource: 'og',
		variants: [
			{
				format: 'compact',
				label: 'Compact',
				layout: {
					kind: 'horizontal-media-right',
					width: 360,
					cardRadius: 11,
					minHeight: 128,
					padding: '15px 12px 15px 14px',
					accent: 'slack',
					mediaSize: 82,
					mediaRadius: 7,
					fields: [
						{ field: 'siteName', style: 'site-muted-xs' },
						{ field: 'title', style: 'title-link-sm' },
						{ field: 'description', style: 'desc-sm' },
					],
				},
			},
		],
	},
	{
		id: 'bluesky',
		name: 'Bluesky',
		metadataSource: 'og',
		variants: [
			{
				format: 'large',
				label: 'Large',
				layout: {
					kind: 'stacked-top-image',
					width: 360,
					cardRadius: 11,
					mediaHeight: 189,
					overlayTitle: null,
					bodyPadding: '10px 14px 12px',
					fields: [
						{ field: 'title', style: 'title-md' },
						{ field: 'url', style: 'url-md' },
					],
				},
			},
		],
	},
	{
		id: 'mastodon',
		name: 'Mastodon',
		metadataSource: 'og',
		variants: [
			{
				format: 'large',
				label: 'Large',
				layout: {
					kind: 'stacked-top-image',
					width: 360,
					cardRadius: 11,
					mediaHeight: 189,
					overlayTitle: null,
					bodyPadding: '10px 14px 14px',
					fields: [
						{ field: 'title', style: 'title-md' },
						{ field: 'url', style: 'url-md' },
					],
				},
			},
		],
	},
];

function findFirstNonEmptyTag(tags: readonly MetadataTag[], key: string): string | null {
	const normalizedKey = key.toLowerCase();
	for (const tag of tags) {
		if (tag.name.trim().toLowerCase() === normalizedKey) {
			const trimmed = tag.value.trim();
			if (trimmed !== '') {
				return trimmed;
			}
		}
	}
	return null;
}

function findFirstNonEmptyImage(
	images: readonly PreviewImageSource[],
	format: MetadataFormat,
): PreviewImageSource | null {
	return images.find((image) => image.format === format && image.rawUrl.trim() !== '') ?? null;
}

function findFirstImage(
	images: readonly PreviewImageSource[],
	format: MetadataFormat,
): PreviewImageSource | null {
	return images.find((image) => image.format === format) ?? null;
}

/**
 * Maps `twitter:card` to the standard card format it activates in the UI.
 * Undeclared or unsupported card types return `null` so no variant is falsely marked.
 */
export function resolveTwitterCardFormat(tags: readonly MetadataTag[]): 'large' | 'compact' | null {
	const value = findFirstNonEmptyTag(tags, 'twitter:card')?.toLowerCase();
	if (value === 'summary_large_image') {
		return 'large';
	}
	if (value === 'summary') {
		return 'compact';
	}
	return null;
}

function splitPathSegments(pathname: string): string[] {
	return pathname.split('/').filter((segment) => segment !== '');
}

/**
 * Computes the URL shown inside simulated cards. Uses `configuredSite` when present and preserves
 * `configuredBase` once; falls back to the current development page URL when `site` is unset.
 */
export function resolvePreviewPageUrl(
	pageHref: string,
	configuredSite: string | undefined,
	configuredBase = '/',
): string {
	let pageUrl: URL;
	try {
		pageUrl = new URL(pageHref);
	} catch {
		return pageHref;
	}

	if (!configuredSite || configuredSite.trim() === '') {
		return pageUrl.href;
	}

	let siteUrl: URL;
	try {
		siteUrl = new URL(configuredSite);
	} catch {
		return pageUrl.href;
	}

	const baseSegments = splitPathSegments(configuredBase);
	const basePrefix = baseSegments.length > 0 ? `/${baseSegments.join('/')}` : '';

	let routePath = pageUrl.pathname;
	if (basePrefix !== '' && (routePath === basePrefix || routePath.startsWith(`${basePrefix}/`))) {
		routePath = routePath.slice(basePrefix.length);
	}

	const siteSegments = splitPathSegments(siteUrl.pathname);
	const sitePath = siteSegments.length > 0 ? `/${siteSegments.join('/')}` : '';
	let prefix = sitePath;
	if (baseSegments.length > 0) {
		const siteIncludesBase =
			baseSegments.length <= siteSegments.length &&
			baseSegments.every(
				(segment, index) =>
					siteSegments[siteSegments.length - baseSegments.length + index] === segment,
			);
		if (!siteIncludesBase) {
			prefix = `${sitePath}${basePrefix}`;
		}
	}

	const normalizedRoute =
		routePath === '' ? '' : routePath.startsWith('/') ? routePath : `/${routePath}`;
	const combinedPath = `${prefix}${normalizedRoute}` || '/';

	const resolved = new URL(siteUrl.origin);
	resolved.pathname = combinedPath;
	resolved.search = pageUrl.search;
	resolved.hash = pageUrl.hash;
	return resolved.href;
}

/**
 * Builds all applicable preview cards from the current page metadata before filtering.
 * Each card's image declaration (preserving its stable ID) is resolved upfront.
 */
export function buildPlatformPreviews(
	tags: readonly MetadataTag[],
	images: readonly PreviewImageSource[],
	displayUrl: string,
): PlatformPreviewGroup[] {
	const ogTitle = findFirstNonEmptyTag(tags, 'og:title');
	const ogDescription = findFirstNonEmptyTag(tags, 'og:description');
	const ogSiteName = findFirstNonEmptyTag(tags, 'og:site_name');
	const ogNonEmptyImage = findFirstNonEmptyImage(images, 'og');
	const ogImage = ogNonEmptyImage ?? findFirstImage(images, 'og');

	const twitterTitle = findFirstNonEmptyTag(tags, 'twitter:title') ?? ogTitle;
	const twitterDescription = findFirstNonEmptyTag(tags, 'twitter:description') ?? ogDescription;
	// Empty/whitespace-only Twitter image declarations fall back to a non-empty OG image,
	// whereas a non-empty broken Twitter image is preserved so the failure remains visible.
	const twitterImage =
		findFirstNonEmptyImage(images, 'twitter') ??
		ogNonEmptyImage ??
		findFirstImage(images, 'twitter') ??
		ogImage;
	const declaredTwitterFormat = resolveTwitterCardFormat(tags);

	const hasOgContent = Boolean(ogTitle || ogDescription || ogSiteName || ogImage);
	const hasTwitterContent = Boolean(
		twitterTitle || twitterDescription || twitterImage || declaredTwitterFormat,
	);

	const ogFields: ResolvedCardFields = {
		title: ogTitle,
		description: ogDescription,
		siteName: ogSiteName,
		url: displayUrl,
	};
	const twitterFields: ResolvedCardFields = {
		title: twitterTitle,
		description: twitterDescription,
		siteName: ogSiteName,
		url: displayUrl,
	};

	const result: PlatformPreviewGroup[] = [];
	for (const platform of PLATFORM_DEFINITIONS) {
		const isTwitter = platform.metadataSource === 'twitter-with-og-fallback';
		if (isTwitter ? !hasTwitterContent : !hasOgContent) {
			continue;
		}

		const fields = isTwitter ? twitterFields : ogFields;
		const image = isTwitter ? twitterImage : ogImage;

		const cards: PreviewCard[] = platform.variants.map((variant) => ({
			platformId: platform.id,
			platformName: platform.name,
			variant,
			fields,
			image,
			fromTwitterCard: isTwitter && declaredTwitterFormat === variant.format,
		}));

		result.push({
			platformId: platform.id,
			platformName: platform.name,
			cards,
		});
	}

	return result;
}

/**
 * Intersects format and image-source filters, omits empty platforms, and places platforms with
 * two or more remaining variants in grouped rows ahead of single-card platforms.
 */
export function filterAndGroupPreviews(
	platforms: readonly PlatformPreviewGroup[],
	formatFilter: FormatFilter,
	imageIdFilter: number | null,
): GroupedPreviews {
	const groups: PlatformPreviewGroup[] = [];
	const singles: PreviewCard[] = [];
	let totalCards = 0;

	for (const platform of platforms) {
		const matching = platform.cards.filter((card) => {
			if (formatFilter !== 'all' && card.variant.format !== formatFilter) {
				return false;
			}
			if (imageIdFilter !== null && card.image?.id !== imageIdFilter) {
				return false;
			}
			return true;
		});

		if (matching.length === 0) {
			continue;
		}

		totalCards += matching.length;
		if (matching.length >= 2) {
			groups.push({
				platformId: platform.platformId,
				platformName: platform.platformName,
				cards: matching,
			});
		} else if (matching[0]) {
			singles.push(matching[0]);
		}
	}

	return { groups, singles, totalCards };
}
