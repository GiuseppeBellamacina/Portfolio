import type { Translation } from '$lib/i18n';

export interface HistoryEntry {
	type: 'input' | 'output' | 'html' | 'error' | 'ascii';
	text: string;
}

export interface Song {
	title: string;
	artist: string;
	lyrics: string[];
	url?: string;
}

/** Two columns: the second wraps under itself, not under the first. `ch` is the first one's width */
export function row(label: string, content: string, ch: number): HistoryEntry {
	return {
		type: 'html',
		text: `<span class="row" style="--c:${ch}ch"><span>${label}</span><span>${content}</span></span>`
	};
}

/** A name with its comment on the line below: side by side they don't fit the panel */
const file = (name: string, comment: string, tag = ''): HistoryEntry => ({
	type: 'html',
	text: `<span class="file">${name}</span>  <span class="wip-tag">${tag}</span><span class="cmt under">${comment}</span>`
});

export const projectEntries: HistoryEntry[] = [
	file(
		'constrained-decoding-vlm/',
		'<a href="https://github.com/GiuseppeBellamacina/neuro_symbolic_t2g" target="_blank" rel="noopener noreferrer">Constrained decoding with grammars &amp; VLMs (research)</a>',
		'[working]'
	),
	file('world-domination-ai/', "I'm joking... maybe"),
	file('survive.sh', 'chmod +x survive.sh && ./survive.sh')
];

/** One bio line: label column + content column (tab-like alignment, see .bio-row styles) */
function bioRow(label: string, content: string): string {
	return `<span class="bio-row"><span class="bio-label">${label}</span><span class="bio-content">${content}</span></span>`;
}

/**
 * Rich bio printed by the `about` command. Single source of truth shared by
 * the command handler and the initial (SSR-rendered) terminal history, so the
 * bio stays in the prerendered HTML for SEO/no-JS and can be reprinted after
 * `clear`. Labels are pseudo-command names: language-neutral on purpose.
 */
export function buildBioEntries(tr: Translation): HistoryEntry[] {
	return [
		{ type: 'html', text: `<span class="bio-name">${tr.term_aboutName}</span>` },
		{ type: 'html', text: `<span class="cmt">${tr.term_aboutRole}</span>` },
		{ type: 'output', text: '' },
		{ type: 'html', text: bioRow('whoami', tr.about_p1) },
		{ type: 'html', text: bioRow('now', tr.about_p2) },
		{ type: 'html', text: bioRow('focus', tr.about_p3) },
		{ type: 'html', text: bioRow('build', tr.about_p4) },
		{ type: 'html', text: bioRow('infra', tr.about_p5) }
	];
}

/**
 * Full opening history: boot output + the `about` command echo + bio + hint.
 * Built at component init time (not onMount) so it is part of the static HTML.
 */
export function buildInitialHistory(tr: Translation): HistoryEntry[] {
	return [
		{ type: 'output', text: tr.term_hello },
		{ type: 'output', text: tr.term_bootHelp }
	];
}

export const musicCatalog: Record<string, Song[]> = {
	daftpunk: [
		{
			title: 'Around the World',
			artist: 'Daft Punk',
			url: 'https://www.youtube.com/watch?v=K0HSD_i2DvA',
			lyrics: [
				'Around the world, around the world',
				'Around the world, around the world',
				'Around the world, around the world',
				'Around the world, around the world',
				'Around the world, around the world...'
			]
		},
		{
			title: 'Something About Us',
			artist: 'Daft Punk',
			url: 'https://youtu.be/sOS9aOIXPEk',
			lyrics: [
				'It might not be the right time',
				'I might not be the right one',
				"But there's something about us I want to say",
				"'Cause there's something between us anyway"
			]
		},
		{
			title: 'Harder, Better, Faster, Stronger',
			artist: 'Daft Punk',
			url: 'https://youtu.be/gAjR4_CbPpQ',
			lyrics: [
				'Work it harder, make it better',
				'Do it faster, makes us stronger',
				'More than ever, hour after hour',
				'Work is never over'
			]
		}
	],
	tameimpala: [
		{
			title: 'Let It Happen',
			artist: 'Tame Impala',
			url: 'https://youtu.be/pFptt7Cargc',
			lyrics: [
				"It's always around me, all this noise",
				'But not really as loud as the voice saying',
				'Let it happen, let it happen',
				"It's gonna feel so good",
				'Just let it happen, let it happen'
			]
		},
		{
			title: 'Let It Happen',
			artist: 'Tame Impala',
			url: 'https://youtu.be/pFptt7Cargc',
			lyrics: [
				"Baby, now I'm ready, moving on",
				'Oh, but maybe I was ready all along',
				"Oh, I'm ready for the moment and the sound",
				'Oh, but maybe I was ready all along',
				"Oh, baby, now I'm ready, moving on"
			]
		},
		{
			title: 'Let It Happen',
			artist: 'Tame Impala',
			url: 'https://youtu.be/pFptt7Cargc',
			lyrics: [
				'I cannot vanish, you will not scare me',
				'Try to get through it, try to push through it',
				'You were not thinking that I will not do it',
				"They be lovin\u2032 someone and I'm another story",
				'Take the next ticket, get the next train',
				"Why would I do it? Anyone'd think that"
			]
		},
		{
			title: 'Dracula',
			artist: 'Tame Impala',
			url: 'https://youtu.be/xnP7qKxwzjg',
			lyrics: [
				'The morning light is turning blue, the feeling is bizarre',
				"The night is almost over, I still don't know where you are",
				'The shadows, yeah, they keep me pretty like a movie star',
				'Daylight makes me feel like Dracula'
			]
		},
		{
			title: 'The Less I Know the Better',
			artist: 'Tame Impala',
			url: 'https://youtu.be/2SUwOgmvzK4',
			lyrics: [
				"I was doin' fine without you",
				"'Til I saw your face, now I can't erase",
				"Givin' in to all his bullshit",
				'Is this what you want? Is this who you are?',
				"I was doin' fine without you",
				"'Til I saw your eyes turn away from mine",
				'Oh, sweet darling, where he wants you',
				'Said, "Come on Superman, say your stupid line"'
			]
		},
		{
			title: 'Eventually',
			artist: 'Tame Impala',
			url: 'https://youtu.be/GHe8kKO8uds',
			lyrics: [
				"But I know that I'll be happier",
				'And I know you will too',
				"Said, I know that I'll be happier",
				'And I know you will too'
			]
		}
	],
	kavinsky: [
		{
			title: 'Nightcall',
			artist: 'Kavinsky',
			url: 'https://youtu.be/MV_3Dpw-BRY',
			lyrics: [
				"There's something inside you",
				"It's hard to explain",
				"They're talking about you, boy",
				"But you're still the same"
			]
		}
	]
};
