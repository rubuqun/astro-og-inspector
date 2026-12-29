/** Image badge colors in declaration order. Shared by every view that numbers images. */
export const IMAGE_BADGE_COLORS: readonly string[] = [
	'#C2A7FF',
	'#76DACF',
	'#FFBD86',
	'#9DCAFF',
	'#EFA5D6',
	'#E2D58B',
];

/** Returns a stable color for a 1-based image id, cycling when ids exceed the palette. */
export function getImageBadgeColor(id: number): string {
	const index = (Math.max(1, Math.trunc(id)) - 1) % IMAGE_BADGE_COLORS.length;
	return IMAGE_BADGE_COLORS[index] ?? '#C2A7FF';
}
