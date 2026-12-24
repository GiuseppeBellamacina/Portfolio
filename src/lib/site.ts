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

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Smooth, unless the visitor asked for less motion */
export function goTo(id: string) {
	document
		.getElementById(id)
		?.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth', block: 'start' });
}

/** Back to the start; Turi rides along on the way up */
export function goHome() {
	dispatchEvent(new CustomEvent('back-to-top', { detail: { from: scrollY } }));
	goTo('home');
}
