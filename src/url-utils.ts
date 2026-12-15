export type LocalUrlKind = 'localhost' | 'local-network';

export interface ImageSource {
	/**
	 * `empty`: no URL was declared. `invalid`: the value cannot be requested safely.
	 * `valid`: `href` is an absolute URL that can be requested as declared.
	 */
	readonly status: 'empty' | 'invalid' | 'valid';
	readonly href: string | null;
	readonly filename: string;
	/** Query string including the leading `?`, or an empty string. */
	readonly query: string;
}

function parseIpv4(hostname: string): [number, number] | null {
	const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(hostname);
	if (!match) {
		return null;
	}

	const octets = match.slice(1).map(Number);
	if (octets.some((octet) => octet > 255)) {
		return null;
	}

	return [octets[0] ?? 0, octets[1] ?? 0];
}

/**
 * Classifies a tag value that is entirely an absolute http(s) URL pointing to the developer's
 * machine or private network. Ordinary external URLs and non-URL text return `null`.
 */
export function classifyLocalUrl(value: string): LocalUrlKind | null {
	let url: URL;
	try {
		url = new URL(value.trim());
	} catch {
		return null;
	}

	if (url.protocol !== 'http:' && url.protocol !== 'https:') {
		return null;
	}

	const hostname = url.hostname.toLowerCase().replace(/\.$/, '');

	if (
		hostname === 'localhost' ||
		hostname.endsWith('.localhost') ||
		hostname === '[::1]' ||
		hostname === '[::]' ||
		hostname === '0.0.0.0'
	) {
		return 'localhost';
	}

	const ipv4 = parseIpv4(hostname);
	if (ipv4) {
		const [first, second] = ipv4;
		if (first === 127) {
			return 'localhost';
		}
		if (
			first === 10 ||
			(first === 172 && second >= 16 && second <= 31) ||
			(first === 192 && second === 168) ||
			(first === 169 && second === 254)
		) {
			return 'local-network';
		}
		return null;
	}

	if (hostname.endsWith('.local') || /^\[(f[cd][0-9a-f]{2}|fe[89ab][0-9a-f]):/.test(hostname)) {
		return 'local-network';
	}

	return null;
}

function safeDecode(segment: string): string {
	try {
		return decodeURIComponent(segment);
	} catch {
		// Invalid percent-encoding: show the segment as written.
		return segment;
	}
}

function withoutHash(href: string): string {
	const hashIndex = href.indexOf('#');
	return hashIndex === -1 ? href : href.slice(0, hashIndex);
}

/**
 * Resolves a declared image URL without rewriting it. Absolute URLs are kept as declared and
 * relative ones are resolved against `baseUri`. Values that would request the current document
 * (for example `#` or `?x`) are treated as invalid.
 */
export function describeImageSource(
	rawUrl: string,
	baseUri: string,
	documentHref: string,
): ImageSource {
	const trimmed = rawUrl.trim();
	if (trimmed === '') {
		return { status: 'empty', href: null, filename: '', query: '' };
	}

	const invalid: ImageSource = { status: 'invalid', href: null, filename: trimmed, query: '' };
	if (trimmed.startsWith('?') || trimmed.startsWith('#')) {
		return invalid;
	}

	let url: URL;
	try {
		url = new URL(trimmed, baseUri);
	} catch {
		return invalid;
	}

	if (url.protocol !== 'http:' && url.protocol !== 'https:' && url.protocol !== 'data:') {
		return invalid;
	}

	if (withoutHash(url.href) === withoutHash(documentHref)) {
		return invalid;
	}

	if (url.protocol === 'data:') {
		return { status: 'valid', href: url.href, filename: 'Embedded image', query: '' };
	}

	const lastSegment = url.pathname.split('/').findLast((segment) => segment !== '');
	return {
		status: 'valid',
		href: url.href,
		filename: lastSegment ? safeDecode(lastSegment) : url.hostname,
		query: url.search,
	};
}
