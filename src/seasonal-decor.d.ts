// The library is plain JavaScript
declare module 'seasonal-decor/svelte' {
	interface SnowOptions {
		/** Selector, inside the node, of the element the snow piles on */
		box?: string;
		theme?: 'light' | 'dark';
	}
	export function snow(
		node: HTMLElement,
		options?: SnowOptions
	): { update(options: SnowOptions): void; destroy(): void };
}
