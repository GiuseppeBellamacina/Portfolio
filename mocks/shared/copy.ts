// Words the mockups add to the site's own; both languages, like i18n/index.ts
import { derived } from 'svelte/store';
import { lang } from '$lib/i18n';

const words = {
	it: {
		role: 'AI Engineer. Progetto sistemi LLM e architetture multi-agente.',
		terminal: 'Terminale',
		openTerminal: 'Apri il terminale',
		closeTerminal: 'Chiudi il terminale',
		terminalHint: 'Scrivi un comando, per esempio skills o theme',
		menu: 'Menu',
		pause: 'Ferma il carosello',
		play: 'Fai ripartire il carosello',
		prev: 'Progetto precedente',
		next: 'Progetto successivo',
		theme: 'Prova i temi',
		themes: { default: 'Viola', snow: 'Natale', newyear: 'Capodanno', summer: 'Estate' },
		night: 'Notte',
		study: 'Formazione',
		work: 'Lavoro',
		today: 'Oggi',
		total: 'di esperienza professionale',
		compressed: 'Dal 2021 in giù la scala è accorciata',
		braid: 'Dove le scie si intrecciano, studiavo e lavoravo insieme.',
		orbits: 'Orbita interna: studio. Orbita esterna: lavoro.',
		branches: 'Una stella per ogni cosa che ho imparato o costruito.',
		top: 'Torna alla galassia',
		cv: 'Curriculum'
	},
	en: {
		role: 'AI Engineer. I design LLM systems and multi-agent architectures.',
		terminal: 'Terminal',
		openTerminal: 'Open the terminal',
		closeTerminal: 'Close the terminal',
		terminalHint: 'Type a command, such as skills or theme',
		menu: 'Menu',
		pause: 'Pause the carousel',
		play: 'Play the carousel',
		prev: 'Previous project',
		next: 'Next project',
		theme: 'Try the themes',
		themes: { default: 'Violet', snow: 'Christmas', newyear: 'New Year', summer: 'Summer' },
		night: 'Night',
		study: 'Education',
		work: 'Work',
		today: 'Today',
		total: 'of professional experience',
		compressed: 'Below 2021 the scale is shortened',
		braid: 'Where the trails braid, I was studying and working at once.',
		orbits: 'Inner orbit: education. Outer orbit: work.',
		branches: 'One star for each thing I learned or built.',
		top: 'Back to the galaxy',
		cv: 'CV'
	}
} as const;

export const w = derived(lang, ($lang) => words[$lang]);
export const CV_URL =
	'https://raw.githubusercontent.com/GiuseppeBellamacina/CurriculumVitae/main/cv.pdf';
export const SOCIALS = [
	{ name: 'GitHub', icon: 'fa-github', url: 'https://github.com/GiuseppeBellamacina' },
	{
		name: 'LinkedIn',
		icon: 'fa-linkedin',
		url: 'https://www.linkedin.com/in/giuseppe-bellamacina-739b03204/'
	},
	{
		name: 'Instagram',
		icon: 'fa-instagram',
		url: 'https://www.instagram.com/giuseppe_bellamacina/'
	}
];

/** Smooth, unless the visitor asked for less motion */
export function goTo(id: string) {
	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	document
		.getElementById(id)
		?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
}
