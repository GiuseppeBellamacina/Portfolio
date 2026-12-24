// Where things sit on the timeline. Two trails run down through time, today at the top: alone, a
// trail keeps to the centre; when study and work went on together the two open up and braid, crossing
// once a year, so that every January finds them wide apart with the year written in between.
// Checked by scripts/check-timeline.ts.

/** Months since January 2016 */
const m = (year: number, month: number) => (year - 2016) * 12 + month - 1;
export const monthOf = (year: number) => m(year, 1);
const now = new Date();
export const NOW = m(now.getFullYear(), now.getMonth() + 1);

export type Strand = 'education' | 'work';
export interface Span {
	from: number;
	to: number;
	strand: Strand;
}
/** One per entry of experienceData.ts, same order. For the studies the site only shows the years:
 * they start and end with the academic year */
export const SPANS: Span[] = [
	{ from: m(2025, 10), to: NOW, strand: 'education' }, // master's
	{ from: m(2025, 9), to: NOW, strand: 'work' }, // RICCA IT
	{ from: m(2023, 6), to: m(2025, 7), strand: 'work' }, // IntelliSync
	{ from: m(2021, 10), to: m(2024, 12), strand: 'education' }, // bachelor's
	{ from: m(2016, 9), to: m(2021, 7), strand: 'education' } // high school
];
const START = Math.min(...SPANS.map((s) => s.from));
/** Januaries on the line: a new year is there from its first day */
export const YEARS = Array.from({ length: 60 }, (_, i) => 2016 + i).filter(
	(y) => monthOf(y) > START && monthOf(y) <= NOW
);

export const LEAD = 30;
/** Clear space between two cards on the same side */
export const GAP = 90;
/** Pixels a month takes at least; the school years, a single long entry, go by faster */
const pace = (month: number) => (month < SPANS[4].to ? 11 : 26);

const lookup = (xs: number[], ys: number[], x: number) => {
	let i = 1;
	while (i < xs.length - 1 && x > xs[i]) i++;
	const t = (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
	return ys[i - 1] + (ys[i] - ys[i - 1]) * Math.min(1, Math.max(0, t));
};

/** Stretches time just enough for each card to end before the next one on its side begins */
export function layout(heights: number[]) {
	// Knots go back in time, so `ago` (months before today) grows with the page
	const ago = [...new Set(SPANS.flatMap((s) => [NOW - s.to, NOW - s.from]))].sort((a, b) => a - b);
	const steps = ago.slice(1).map((a, i) => (a - ago[i]) * pace(NOW - a));
	const place = () => steps.reduce((ys, s) => [...ys, ys[ys.length - 1] + s], [LEAD]);
	let ys = place();
	const y = (month: number) => lookup(ago, ys, NOW - month);
	for (const strand of ['education', 'work'] as const) {
		const own = SPANS.map((s, i) => ({ ...s, i })).filter((s) => s.strand === strand);
		own.forEach((s, k) => {
			const next = own[k + 1];
			const until = next ? next.to : s.from;
			const have = y(until) - y(s.to);
			const need = heights[s.i] + (next ? GAP : 0);
			if (have >= need) return;
			ago.slice(1).forEach((a, i) => {
				if (ago[i] >= NOW - s.to && a <= NOW - until) steps[i] *= need / have;
			});
			ys = place();
		});
	}
	const tops = SPANS.map((s) => y(s.to));
	/** How far down its card can travel while that time passes */
	const ends = SPANS.map((s, i) => Math.max(y(s.from), tops[i] + heights[i]));
	return {
		y,
		monthAt: (py: number) => NOW - lookup(ys, ago, py),
		tops,
		ends,
		height: Math.max(...ends) + 40
	};
}

/** The stretches of time in which a trail exists, latest first */
export const runs = (strand: Strand) => SPANS.filter((s) => s.strand === strand);
export const isOn = (strand: Strand, month: number) =>
	runs(strand).some((s) => month >= s.from && month <= s.to);

const smooth = (x: number) => {
	const k = Math.min(1, Math.max(0, x));
	return k * k * (3 - 2 * k);
};
/** Months the trails take to open or to come back together */
const OPENING = 3;
/** Side of a trail at a time: 0 in the centre, -1 far left, 1 far right */
export function side(strand: Strand, month: number) {
	let open = 0;
	for (const a of runs('education'))
		for (const b of runs('work')) {
			const from = Math.max(a.from, b.from);
			const to = Math.min(a.to, b.to);
			// Today they are still apart: nothing has ended yet
			const closing = to === NOW ? 1 : smooth((to - month) / OPENING);
			open = Math.max(open, Math.min(smooth((month - from) / OPENING), closing));
		}
	const turn = (at: number) => Math.cos((Math.PI * at) / 12);
	// Today study is on the left, where its cards are
	return open * turn(month) * (turn(NOW) < 0 ? -1 : 1) * (strand === 'work' ? 1 : -1);
}
