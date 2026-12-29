import * as data from '../src/lib/components/mascot/mascotData';
import { translateLine } from '../src/lib/components/mascot/translate';
// bun scripts/check-chatter.ts: Turi says nothing twice while there is something left to say
import assert from 'node:assert/strict';
import { createChooser, type Source } from '../src/lib/components/mascot/chatter';
import { lineId } from '../src/lib/components/mascot/lineId';
import { sectionLines, triviaLines } from '../src/lib/components/mascot/mascotData';

const set = (id: string, n: number, weight: number): Source => ({
	id,
	weight,
	face: 'happy',
	lines: Array.from({ length: n }, (_, i) => `${id} ${i}`)
});
const pool = [set('small', 3, 5), set('big', 40, 1)];
const saved = new Map<string, string>();
const storage = {
	getItem: (k: string) => saved.get(k) ?? null,
	setItem: (k: string, v: string) => void saved.set(k, v)
};

// Two "visits" per round, as after a refresh: every line exactly once, then exactly once again
const heard: string[] = [];
for (const visit of [20, 23, 20, 23]) {
	const chooser = createChooser({ storage });
	for (let i = 0; i < visit; i++) heard.push(chooser.choose(pool)!.raw);
}
assert.equal(new Set(heard.slice(0, 43)).size, 43);
assert.equal(new Set(heard.slice(43, 86)).size, 43);

assert.equal(lineId(sectionLines.it.about[1].text), 'sectionLines.it.about#1');
// The themes hold the same lines in both languages
for (const [theme, lines] of Object.entries(triviaLines.it))
	assert.equal(lines.length, triviaLines.en[theme as keyof typeof triviaLines.en].length, theme);
// The same face twice running is rare when the list has others to offer
const faces = createChooser();
const mixed: Source[] = [
	{
		id: 'mixed',
		weight: 1,
		face: 'happy',
		lines: Array.from({ length: 400 }, (_, i) => `${['smug', 'sad', 'wow', 'wink'][i % 4]}|${i}`)
	}
];
const worn = Array.from({ length: 200 }, () => faces.choose(mixed)!.raw.split('|')[0]);
const twice = worn.filter((f, i) => f === worn[i - 1]).length;
assert.ok(twice < 30, `same face twice running ${twice} times in 200`);
// Changing language under a line: every Italian list has its English twin, place by place
const shape = (v: unknown): unknown =>
	Array.isArray(v)
		? v.map(shape)
		: v && typeof v === 'object'
			? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]))
			: typeof v;
for (const [name, lines] of Object.entries(data) as [string, unknown][]) {
	if (!lines || typeof lines !== 'object' || !('it' in lines)) continue;
	const both = lines as Record<'it' | 'en', unknown>;
	assert.deepEqual(shape(both.it), shape(both.en), `${name} is parallel`);
}
const same = (text: string) => text;
const hop = data.dodgeLines.it.hop[0];
assert.equal(
	translateLine(data.parseLine(hop).text, 'it', 'en', same),
	data.parseLine(data.dodgeLines.en.hop[0]).text
);

console.log('chatter: ok');
