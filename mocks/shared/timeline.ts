// When each entry of experienceData.ts started and ended, in months since January 2016.
// The site only keeps the years for the studies: they are placed at the academic year's edges.
const m = (year: number, month: number) => (year - 2016) * 12 + month - 1;
const now = new Date();
export const NOW = m(now.getFullYear(), now.getMonth() + 1);
export const SPANS = [
	{ from: m(2025, 10), to: NOW }, // master's
	{ from: m(2025, 9), to: NOW }, // RICCA IT
	{ from: m(2023, 6), to: m(2025, 7) }, // IntelliSync
	{ from: m(2021, 10), to: m(2024, 12) }, // bachelor's
	{ from: m(2016, 9), to: m(2021, 7) } // high school
];
export const yearAt = (month: number) => 2016 + month / 12;

/** Turi talks about the entry that crosses the middle of the screen, and about the one you click */
export function tell(node: HTMLElement, index: number) {
	const io = new IntersectionObserver(
		([e]) =>
			e!.isIntersecting && dispatchEvent(new CustomEvent('experience-card', { detail: index })),
		{ rootMargin: '-42% 0px -42% 0px' }
	);
	io.observe(node);
	const click = () => dispatchEvent(new CustomEvent('experience-click', { detail: index }));
	node.addEventListener('click', click);
	return {
		destroy() {
			io.disconnect();
			node.removeEventListener('click', click);
		}
	};
}
