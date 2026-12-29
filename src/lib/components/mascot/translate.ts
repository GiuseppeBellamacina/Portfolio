import type { Lang } from '$lib/i18n';
import * as data from './mascotData';

// What Turi is saying, in the other language: the lists in mascotData.ts run parallel in `en` and
// `it`, so the same place in the other one is the same line

const plain = (s: string) => s.replaceAll('**', '');

/** `shown` is a line as said (filled in by `fill`, or shouted without its bold markers) */
export function translateLine(
	shown: string,
	from: Lang,
	to: Lang,
	fill: (text: string, lang: Lang) => string
): string | null {
	function walk(a: unknown, b: unknown): string | null {
		if (typeof a === 'string') {
			if (typeof b !== 'string') return null;
			const body = (s: string, l: Lang) => fill(data.parseLine(s).text, l);
			const said = body(a, from);
			if (shown === said) return body(b, to);
			if (shown === plain(said)) return plain(body(b, to));
			// {c}: a count filled in by the caller
			const [head, tail] = said.split('{c}');
			if (tail === undefined || !shown.startsWith(head) || !shown.endsWith(tail)) return null;
			const count = shown.slice(head.length, shown.length - tail.length);
			return /^\d+$/.test(count) ? body(b, to).replace('{c}', count) : null;
		}
		if (!a || !b || typeof a !== 'object') return null;
		for (const [key, value] of Object.entries(a)) {
			const found = walk(value, (b as Record<string, unknown>)[key]);
			if (found !== null) return found;
		}
		return null;
	}

	for (const lines of Object.values(data) as unknown[]) {
		if (!lines || typeof lines !== 'object' || !(from in lines) || !(to in lines)) continue;
		const both = lines as Record<Lang, unknown>;
		const found = walk(both[from], both[to]);
		if (found !== null) return found;
	}
	return null;
}
