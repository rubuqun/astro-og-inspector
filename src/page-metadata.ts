export type MetadataFormat = 'og' | 'twitter';

export interface MetadataTag {
	/** Position among all matching tags in document order. */
	readonly index: number;
	readonly format: MetadataFormat;
	/** Raw `property` or `name` attribute value. */
	readonly name: string;
	/** Raw `content` attribute value, or an empty string when the attribute is missing. */
	readonly value: string;
}

export interface ImageDeclaration {
	/** 1-based number across both formats in document order. Independent of load results. */
	readonly id: number;
	readonly format: MetadataFormat;
	/** Index of the root tag (`og:image`, `og:image:url`, ...) that declared this image. */
	readonly tagIndex: number;
	/** Raw name of the root tag. */
	readonly rootName: string;
	/** Raw value of the root tag. */
	readonly url: string;
	readonly width: string | null;
	readonly height: string | null;
	readonly type: string | null;
	readonly alt: string | null;
	readonly secureUrl: string | null;
}

export interface PageMetadata {
	readonly tags: readonly MetadataTag[];
	readonly images: readonly ImageDeclaration[];
}

type StructuredImageProperty = 'width' | 'height' | 'type' | 'alt' | 'secureUrl';

type MutableImageDeclaration = {
	-readonly [Key in keyof ImageDeclaration]: ImageDeclaration[Key];
};

const FORMAT_PREFIXES: ReadonlyArray<readonly [string, MetadataFormat]> = [
	['og:', 'og'],
	['twitter:', 'twitter'],
];

// `og:image:url` is equivalent to `og:image`; `twitter:image:src` is its legacy X / Twitter alias.
const IMAGE_ROOT_NAMES: Readonly<Record<MetadataFormat, readonly string[]>> = {
	og: ['og:image', 'og:image:url'],
	twitter: ['twitter:image', 'twitter:image:src'],
};

const STRUCTURED_IMAGE_PROPERTIES: Readonly<Record<string, StructuredImageProperty>> = {
	'og:image:width': 'width',
	'og:image:height': 'height',
	'og:image:type': 'type',
	'og:image:alt': 'alt',
	'og:image:secure_url': 'secureUrl',
	'twitter:image:alt': 'alt',
};

function readTagIdentity(meta: Element): { name: string; format: MetadataFormat } | null {
	// A single <meta> is counted once, so the first matching attribute wins.
	for (const attribute of ['property', 'name']) {
		const name = meta.getAttribute(attribute);
		if (name === null) {
			continue;
		}

		const normalized = name.trim().toLowerCase();
		for (const [prefix, format] of FORMAT_PREFIXES) {
			if (normalized.startsWith(prefix)) {
				return { name, format };
			}
		}
	}

	return null;
}

export function readPageMetadata(head: ParentNode): PageMetadata {
	const tags: MetadataTag[] = [];
	const images: MutableImageDeclaration[] = [];
	const currentImageByFormat = new Map<MetadataFormat, MutableImageDeclaration>();

	for (const meta of head.querySelectorAll('meta')) {
		const identity = readTagIdentity(meta);
		if (!identity) {
			continue;
		}

		const value = meta.getAttribute('content') ?? '';
		const tag: MetadataTag = {
			index: tags.length,
			format: identity.format,
			name: identity.name,
			value,
		};
		tags.push(tag);

		const key = identity.name.trim().toLowerCase();

		// Every root declaration starts its own image, even when the URL repeats.
		if (IMAGE_ROOT_NAMES[identity.format].includes(key)) {
			const image: MutableImageDeclaration = {
				id: images.length + 1,
				format: identity.format,
				tagIndex: tag.index,
				rootName: identity.name,
				url: value,
				width: null,
				height: null,
				type: null,
				alt: null,
				secureUrl: null,
			};
			images.push(image);
			currentImageByFormat.set(identity.format, image);
			continue;
		}

		// Structured properties belong to the nearest preceding root of the same format.
		// Without such a root they stay plain rows and no image is invented.
		const property = STRUCTURED_IMAGE_PROPERTIES[key];
		const currentImage = currentImageByFormat.get(identity.format);
		if (property && currentImage && currentImage[property] === null) {
			currentImage[property] = value;
		}
	}

	return { tags, images };
}
