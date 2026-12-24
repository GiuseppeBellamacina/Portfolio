// bun scripts/check-timeline.ts: the timeline keeps its promises whatever the cards' height
import assert from 'node:assert/strict';
import {
	GAP,
	isOn,
	layout,
	monthOf,
	NOW,
	side,
	SPANS,
	YEARS
} from '../src/lib/components/experience/timeline';

for (const heights of [
	[200, 200, 200, 200, 200],
	[330, 460, 520, 300, 240],
	[900, 300, 1200, 700, 1000]
]) {
	const { y, monthAt, tops, ends } = layout(heights);
	for (let month = NOW; month > SPANS[4].from; month--) {
		assert(y(month) < y(month - 1), 'time runs down the page');
		assert(Math.abs(monthAt(y(month)) - month) < 1e-6, 'and can be read back');
	}
	for (const strand of ['education', 'work']) {
		const own = SPANS.flatMap((s, i) => (s.strand === strand ? [i] : []));
		own.slice(1).forEach((below, k) => {
			const above = own[k];
			assert(tops[below] - tops[above] >= heights[above] + GAP - 1e-6, 'cards keep apart');
			assert(ends[above] <= tops[below] - 1, 'also while they follow the scroll');
		});
	}
}

for (const year of YEARS) {
	const at = monthOf(year);
	const study = isOn('education', at);
	const work = isOn('work', at);
	assert(study || work, `${year} is on a trail`);
	if (study && work) assert(Math.abs(side('work', at)) > 0.95, `${year} sits between the trails`);
	else assert(side(study ? 'education' : 'work', at) === 0, `${year} sits on its only trail`);
}
assert(side('education', NOW) < 0, 'today study is on the side of its cards');
console.log(`Timeline ok: ${YEARS[0]}-${YEARS[YEARS.length - 1]}`);
