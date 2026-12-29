import { lang } from './i18n';
import { flashSwap } from './site';

// When the language changes, whatever is rewritten plays the same short morph: the page tells
// which texts changed, so no component has to

function watch() {
	const touched = new Set<Element>();
	function seen(node: Node) {
		let el = node instanceof Element ? node : node.parentElement;
		// A blur on a run of words would be a patch: the whole line goes
		while (el && getComputedStyle(el).display === 'inline') el = el.parentElement;
		if (el && el !== document.body) touched.add(el);
	}
	const observer = new MutationObserver((records) => {
		for (const r of records) {
			if (r.type === 'characterData') seen(r.target);
			else for (const n of r.addedNodes) if (n instanceof Element || n.textContent?.trim()) seen(n);
		}
	});
	observer.observe(document.body, { subtree: true, childList: true, characterData: true });
	requestAnimationFrame(() => {
		observer.disconnect();
		for (const el of touched) {
			let up = el.parentElement;
			while (up && !touched.has(up)) up = up.parentElement;
			// Only what is on screen: blurring the rest would cost and not be seen
			const { top, bottom } = el.getBoundingClientRect();
			if (!up && bottom > 0 && top < innerHeight) flashSwap(el);
		}
	});
}

export function initLangMorph(): () => void {
	let shown: string | undefined;
	// Set up before the DOM is rewritten: Svelte writes it after the subscribers have run
	return lang.subscribe((l) => {
		if (shown !== undefined && l !== shown) watch();
		shown = l;
	});
}
