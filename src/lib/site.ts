// Small things more than one section needs
export const SOCIALS = [
	{ name: 'GitHub', icon: 'fab fa-github', url: 'https://github.com/GiuseppeBellamacina' },
	{
		name: 'LinkedIn',
		icon: 'fab fa-linkedin',
		url: 'https://www.linkedin.com/in/giuseppe-bellamacina-739b03204/'
	},
	{
		name: 'Instagram',
		icon: 'fab fa-instagram',
		url: 'https://www.instagram.com/giuseppe_bellamacina/'
	}
];

// The address is put together only on click: no mailto: link in the page for scrapers to read
export function writeEmail() {
	location.href = `mailto:${['bellamacina50', 'gmail.com'].join('@')}`;
}

/** The words that change under the visitor's eyes when the language does */
export function flashSwap(el: Element | null | undefined) {
	if (reducedMotion()) return;
	el?.animate(
		[
			{ opacity: 0, filter: 'blur(6px)', textShadow: '0 0 16px var(--primary-color)' },
			{ opacity: 1, filter: 'blur(0)', textShadow: '0 0 12px var(--primary-color)', offset: 0.5 },
			{ opacity: 1, filter: 'blur(0)' }
		],
		{ duration: 600, easing: 'ease-out' }
	);
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Smooth, unless the visitor asked for less motion. Contact is the end of the page: all the way down */
export function goTo(id: string) {
	document.getElementById(id)?.scrollIntoView({
		behavior: reducedMotion() ? 'instant' : 'smooth',
		block: id === 'contact' ? 'end' : 'start'
	});
}

/** Back to the start; Turi rides along on the way up */
export function goHome() {
	dispatchEvent(new CustomEvent('back-to-top', { detail: { from: scrollY } }));
	goTo('home');
}
