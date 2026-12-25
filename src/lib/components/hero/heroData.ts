import type { Lang } from '$lib/i18n';

// What the hero types, one after the other. **This** takes the theme's colour.
// Two lines at most on a phone (about 55 letters). The first is also what screen readers get,
// and all there is with reduced motion.
const phrasesMap: Record<Lang, string[]> = {
	en: [
		'I design **LLM systems** and **multi-agent architectures**.',
		"I'm a **Star Wars** **fanatic**.",
		'As a **Data Scientist**, I make the data talk.',
		'I turn **coffee** into **neural networks**.',
		'I take AI **from prototype to production**.',
		"I'm a **huge fan** of **Daft Punk**.",
		"I'm an **Ethical Hacker**: I only break in **when invited**.",
		'I like my **cars** and my **queries** **fast**.',
		'I teach AI agents to **work as a team**.',
		"I'm **literally** **Ryan Gosling**.",
		'I give LLMs a **better memory** than mine.',
		'I watch **anime**: just **one more episode**, I swear.',
		'I train **models**. **Dragons** are next.',
		'I code with **Tame Impala** in my headphones.',
		'I build **RAG** that quotes **sources**, not dreams.',
		"I'm a **cyberpunk dreamer** with my feet in the **cloud**.",
		'I fight bugs with **the Force**. And with **logs**.',
		'It **works on my machine**. And in **production** too.'
	],
	it: [
		'Progetto **sistemi LLM** e **architetture multi-agente**.',
		'Sono un **fanatico** di **Star Wars**.',
		'Da **Data Scientist**, faccio parlare i dati.',
		'Trasformo il **caffè** in **reti neurali**.',
		"Porto l'AI **dal prototipo alla produzione**.",
		'Sono un **grande fan** dei **Daft Punk**.',
		'Sono un **Ethical Hacker**: entro solo **su invito**.',
		'Mi piacciono **veloci** sia le **auto** sia le **query**.',
		'Insegno agli agenti AI a **fare squadra**.',
		'Sono **letteralmente** **Ryan Gosling**.',
		'Do agli LLM una **memoria migliore** della mia.',
		'Guardo **anime**: ancora **un episodio** e smetto.',
		'Addestro **modelli**. Per i **draghi** mi sto attrezzando.',
		'Programmo con i **Tame Impala** in cuffia.',
		'Costruisco **RAG** che citano le **fonti**, non i sogni.',
		'Sono un **sognatore cyberpunk** con i piedi nel **cloud**.',
		'Combatto i bug con la **Forza**. E con i **log**.',
		'Sul mio PC **funziona**. E anche in **produzione**.'
	]
};

const seasonalGreetingsMap: Record<Lang, Record<string, string[]>> = {
	en: {
		snow: ['I wish you a **Merry Christmas**!'],
		newyear: ['I wish you a **Happy New Year**!']
	},
	it: {
		snow: ['Ti auguro **Buon Natale**!'],
		newyear: ['Ti auguro un **Felice Anno Nuovo**!']
	}
};

export function getPhrases(lang: Lang): string[] {
	return phrasesMap[lang];
}

export function getSeasonalGreetings(lang: Lang): Record<string, string[]> {
	return seasonalGreetingsMap[lang];
}
