const svg = (size: number, body: string): string =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

export const IMAGE_ICON = svg(
	18,
	'<rect x="2.5" y="3.5" width="15" height="13" rx="2"/><circle cx="7" cy="8" r="1.4"/><path d="M2.5 14.5l4.5-4 3 2.5 3-3.5 4.5 5"/>',
);

export const GRID_ICON = svg(
	18,
	'<rect x="3" y="3" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1"/>',
);

export const BOOK_ICON = svg(
	20,
	'<path d="M10 5.5C8.6 4.3 6.6 3.7 3.5 3.7v10.8c3.1 0 5.1.6 6.5 1.8 1.4-1.2 3.4-1.8 6.5-1.8V3.7c-3.1 0-5.1.6-6.5 1.8z"/><path d="M10 5.5v10.8"/>',
);

export const HEART_ICON = svg(
	20,
	'<path d="M10 16.5S3 12.3 3 7.7A3.7 3.7 0 0 1 10 6a3.7 3.7 0 0 1 7 1.7c0 4.6-7 8.8-7 8.8z"/>',
);

export const COPY_ICON = svg(
	16,
	'<rect x="7" y="7" width="9" height="9" rx="1.8"/><path d="M13 7V5.2A1.7 1.7 0 0 0 11.3 3.5H5.2A1.7 1.7 0 0 0 3.5 5.2v6.1A1.7 1.7 0 0 0 5.2 13H7"/>',
);

export const CODE_ICON = svg(
	22,
	'<path d="M7.5 6.5L3 10l4.5 3.5M12.5 6.5L17 10l-4.5 3.5M11 4.5l-2 11"/>',
);

export const CLOSE_ICON = svg(16, '<path d="M5 5l10 10M15 5L5 15"/>');
