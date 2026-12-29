import type { Expression } from './faces';
import type { Line } from './mascotData';

/**
 * Which line Turi says. One rule first: nothing comes round again while something else in the
 * running has been said fewer times. The counts are saved, so a refresh doesn't start over.
 *
 * Among the lines said the fewest times:
 *  - Source first, then line, so a big set can't drown a small one. A source with fewer than
 *    eight such lines counts for less.
 *  - Variety: the source that spoke last counts less, and so does a line that shares a
 *    keyword (a bold word: an artist, a film, a place) with the last few lines, or that
 *    wears a face just seen.
 *  - Context: the caller can boost a source (the section's lines after a while in it).
 */

export type Source = {
	id: string;
	lines: readonly (string | Line)[];
	weight: number;
	face: Expression;
	/** Context multiplier chosen by the caller, 1 by default */
	boost?: number;
};

export type Choice = { raw: string; line: string | Line; face: Expression; source: string };

type Options = {
	rand?: () => number;
	/** Where the counts are kept between visits (localStorage, or nothing in a test) */
	storage?: Pick<Storage, 'getItem' | 'setItem'>;
	/** Called for every line said */
	onSay?: (raw: string, source: string) => void;
};

const KEY = 'turi-heard';
const RECENT = 6;
const KEYWORD_WINDOW = 3;

const text = (l: string | Line) => (typeof l === 'string' ? l : l.text);

// The face a line comes with: its own, its 'face|' prefix, or its source's
const faceOf = (l: string | Line, fallback: Expression) =>
	typeof l === 'string' ? (l.match(/^([a-z]+(?:,[a-z]+)*)\|/)?.[1] ?? fallback) : l.face;

// Short, stable key for a line, so the saved counts stay small
function hash(raw: string): string {
	let h = 2166136261;
	for (let i = 0; i < raw.length; i++) h = Math.imul(h ^ raw.charCodeAt(i), 16777619);
	return (h >>> 0).toString(36);
}

// The bold words of a line, lowercased: its topics
const topicCache = new Map<string, string[]>();
function topics(raw: string): string[] {
	let t = topicCache.get(raw);
	if (!t) {
		t = [...raw.matchAll(/\*\*(.+?)\*\*/g)]
			.map((m) =>
				m[1]
					.toLowerCase()
					.replace(/[“”".,!?:;]/g, '')
					.trim()
			)
			.filter((w) => w.length > 2);
		topicCache.set(raw, t);
	}
	return t;
}

export function createChooser({ rand = Math.random, storage, onSay }: Options = {}) {
	let heard: Record<string, number> = {};
	try {
		heard = JSON.parse(storage?.getItem(KEY) || '{}') ?? {};
	} catch {
		/* blocked or broken storage: start from nothing */
	}
	let recent: { raw: string; source: string; face?: string }[] = [];

	const count = (raw: string) => heard[hash(raw)] ?? 0;

	/** Remember that a line was said (also for lines said outside `choose`, like a greeting) */
	function note(raw: string, source = 'other', face?: string) {
		heard[hash(raw)] = count(raw) + 1;
		try {
			storage?.setItem(KEY, JSON.stringify(heard));
		} catch {
			/* storage full or blocked: the counts just won't persist */
		}
		face ??= raw.match(/^([a-z]+(?:,[a-z]+)*)\|/)?.[1];
		recent = [{ raw, source, face }, ...recent].slice(0, RECENT);
		onSay?.(raw, source);
	}

	// A weighted draw; the last entry if rounding leaves nothing
	function draw<T>(items: T[], weight: (item: T) => number): T {
		let r = rand() * items.reduce((a, x) => a + weight(x), 0);
		return items.find((x) => (r -= weight(x)) <= 0) ?? items[items.length - 1];
	}

	function choose(candidates: Source[]): Choice | null {
		const pool = candidates.filter((s) => s.lines.length);
		if (!pool.length) return null;

		// Not one of the last few, unless there is nothing else
		const recentRaws = new Set(recent.map((r) => r.raw));
		const isNew = (l: string | Line) => !recentRaws.has(text(l));
		const anyNew = pool.some((s) => s.lines.some(isNew));
		const open = (l: string | Line) => !anyNew || isNew(l);
		const level = Math.min(...pool.flatMap((s) => s.lines.filter(open).map((l) => count(text(l)))));

		// Topics shared by many lines say nothing (a place name in half the Arancino's lines)
		const total = pool.reduce((a, s) => a + s.lines.length, 0);
		const freq = new Map<string, number>();
		for (const s of pool)
			for (const l of s.lines)
				for (const k of new Set(topics(text(l)))) freq.set(k, (freq.get(k) ?? 0) + 1);
		const specific = (k: string) => (freq.get(k) ?? 0) <= Math.max(3, total * 0.1);
		const lastTopics = new Set(
			recent
				.slice(0, KEYWORD_WINDOW)
				.flatMap((r) => topics(r.raw))
				.filter(specific)
		);

		const eligible = pool
			.map((s) => ({ s, lines: s.lines.filter((l) => open(l) && count(text(l)) === level) }))
			.filter((x) => x.lines.length);
		const { s, lines } = draw(eligible, (x) => {
			let score = x.s.weight * (x.s.boost ?? 1) * Math.min(1, x.lines.length / 8) ** 0.8;
			if (x.s.id === recent[0]?.source) score *= 0.55;
			else if (x.s.id === recent[1]?.source) score *= 0.8;
			return score;
		});
		const line = draw(lines, (l) => {
			const topic = topics(text(l)).some((k) => lastTopics.has(k)) ? 0.35 : 1;
			const face = faceOf(l, s.face);
			if (face === recent[0]?.face) return topic * 0.15;
			return topic * (face === recent[1]?.face || face === recent[2]?.face ? 0.5 : 1);
		});
		const raw = text(line);
		note(raw, s.id, faceOf(line, s.face));
		return { raw, line, face: typeof line === 'string' ? s.face : line.face, source: s.id };
	}

	return { choose, note };
}
