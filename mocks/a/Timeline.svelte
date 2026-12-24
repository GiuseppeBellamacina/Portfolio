<script lang="ts">
	// Two trails on a real time scale, today at the top. Study keeps to the left, work to the right;
	// they wind around each other only in the months in which both were going on.
	import { onMount } from 'svelte';
	import { getTimelineItems } from '$lib/components/experience/experienceData';
	import { lang, t } from '$lib/i18n';
	import { w } from '../shared/copy';
	import Entry from '../shared/Entry.svelte';
	import { NOW, SPANS, tell } from '../shared/timeline';

	let items = $derived(getTimelineItems($lang));
	const study = (i: number) => items[i]!.type === 'education';
	/** Below this month (autumn 2021) five years of school take much less room */
	const KNEE = SPANS[3]!.from;

	let field: HTMLElement;
	let cards: HTMLElement[] = $state([]);
	let wide = $state(true);
	let height = $state(2000);
	let width = $state(1100);
	/** Pixels per month */
	let scale = $state(30);
	let tops = $state<number[]>([]);
	let reach = $state(0);

	const LEAD = 30;
	const y = (month: number) =>
		LEAD +
		(month >= KNEE ? (NOW - month) * scale : (NOW - KNEE) * scale + (KNEE - month) * scale * 0.2);

	function measure() {
		wide = innerWidth >= 960;
		width = field.clientWidth;
		if (wide) {
			// The scale grows until no card runs into the next one on its side
			const h = (i: number) => cards[i]?.offsetHeight ?? 0;
			const need = (above: number, below: number) =>
				(h(above) + 70) / (SPANS[above]!.to - SPANS[below]!.to);
			scale = Math.max(26, need(1, 2), need(0, 3));
			tops = SPANS.map((s) => y(s.to));
			height = y(SPANS[4]!.to) + Math.max(h(4), y(SPANS[4]!.from) - y(SPANS[4]!.to)) + 40;
		} else {
			tops = cards.map((c) => c.parentElement!.offsetTop);
			height = field.offsetHeight;
		}
	}

	const smooth = (a: number, b: number, x: number) => {
		const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
		return k * k * (3 - 2 * k);
	};
	/** Both trails at a height: x of the study one, x of the work one, whether each exists there */
	let trails = $derived.by(() => {
		const mid = wide ? width / 2 : 22;
		const A = wide ? 58 : 9;
		// Months in which study and work overlap
		const knots = wide
			? [
					[y(NOW), y(SPANS[0]!.from), 1],
					[y(SPANS[3]!.to), y(SPANS[2]!.from), 2]
				]
			: [[0, height, Math.max(2, Math.round(height / 520))]];
		return (py: number, strand: number) => {
			let turn = 0;
			for (const [a, b, n] of knots as [number, number, number][])
				if (py > a && py < b) turn = smooth(0, 1, (py - a) / (b - a)) * n * 2 * Math.PI;
			const side = Math.cos(turn);
			const sway = Math.sin(py / 210) * (wide ? 9 : 2);
			return {
				x: mid + (strand ? 1 : -1) * A * side + sway,
				z: Math.sin(turn) * (strand ? 1 : -1)
			};
		};
	});
	// Each trail is a bundle of threads that open and close a little
	const THREADS = [-1, -0.45, 0, 0.5, 1];
	let paths = $derived.by(() => {
		const runs: [number, number, number][] = wide
			? [
					[0, y(NOW) - LEAD, y(SPANS[0]!.from)],
					[1, y(NOW) - LEAD, y(SPANS[1]!.from)],
					[1, y(SPANS[2]!.to), y(SPANS[2]!.from)],
					[0, y(SPANS[3]!.to), y(SPANS[4]!.from)]
				]
			: [
					[0, 0, height],
					[1, 0, (tops[2] ?? 0) + (cards[2]?.offsetHeight ?? 0)]
				];
		return runs.flatMap(([strand, a, b]) =>
			THREADS.map((k) => {
				let d = '';
				for (let py = a; py <= b; py += 7) {
					const e = Math.min(1, (py - a) / 90, (b - py) / 90);
					const open = (wide ? 5.5 : 2.2) * (0.55 + 0.45 * Math.sin(py / 77 + k * 2 + strand)) * e;
					d += `${d ? 'L' : 'M'}${(trails(py, strand).x + k * open).toFixed(1)} ${py.toFixed(1)}`;
				}
				return { d, strand, k };
			})
		);
	});
	let heads = $derived(
		[0, 1].map((strand) => {
			const on = wide
				? strand
					? reach < y(SPANS[1]!.from) || (reach > y(SPANS[2]!.to) && reach < y(SPANS[2]!.from))
					: reach < y(SPANS[0]!.from) || (reach > y(SPANS[3]!.to) && reach < y(SPANS[4]!.from))
				: strand === 0 || reach < (tops[2] ?? 0) + (cards[2]?.offsetHeight ?? 0);
			return { x: trails(reach, strand).x, on: on && reach > 4 && reach < height };
		})
	);
	const years = [2026, 2025, 2024, 2023, 2022];

	onMount(() => {
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(field);
		cards.forEach((c) => ro.observe(c));
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const onScroll = () =>
			(reach = still ? 1e6 : innerHeight * 0.62 - field.getBoundingClientRect().top);
		onScroll();
		addEventListener('scroll', onScroll, { passive: true });
		return () => {
			ro.disconnect();
			removeEventListener('scroll', onScroll);
		};
	});
</script>

<section id="experience">
	<header>
		<h2>{$t.exp_title}</h2>
		<p>{$w.braid}</p>
	</header>
	<div class="field" class:wide bind:this={field} style:height={wide ? `${height}px` : undefined}>
		<svg {width} {height} aria-hidden="true">
			<defs>
				<clipPath id="reach"
					><rect {width} height={Math.max(0, Math.min(reach, height))} /></clipPath
				>
			</defs>
			{#each paths as p}<path class="ghost" d={p.d} />{/each}
			<g clip-path="url(#reach)">
				{#each paths as p}<path
						class="s{p.strand}"
						d={p.d}
						opacity={1 - Math.abs(p.k) * 0.55}
					/>{/each}
			</g>
			{#each heads as h, i}
				{#if h.on}
					<circle class="halo s{i}" cx={h.x} cy={reach} r="16" />
					<circle class="head" cx={h.x} cy={reach} r="3.5" />
				{/if}
			{/each}
			{#if wide}
				{#each years as year}
					{@const py = y((year - 2016) * 12)}
					<text x={width / 2} y={py} class:lit={reach > py}>{year}</text>
				{/each}
				{#each SPANS as s, i}
					{@const py = y(s.to)}
					{@const x = trails(py, study(i) ? 0 : 1).x}
					<line
						class:lit={reach > py}
						x1={x}
						x2={study(i) ? width / 2 - 128 : width / 2 + 128}
						y1={py + 13}
						y2={py + 13}
					/>
				{/each}
				<text class="note" x={width / 2 + 150} y={y(KNEE) + 5} style="text-anchor:start"
					>{$w.compressed}</text
				>
			{/if}
		</svg>
		<ol>
			{#each items as item, i}
				<li
					class:study={item.type === 'education'}
					class:seen={reach > (tops[i] ?? 0) - 40}
					style:top={wide ? `${tops[i]}px` : undefined}
					style:height={wide ? `${y(SPANS[i]!.from) - y(SPANS[i]!.to)}px` : undefined}
				>
					<!-- It stays on screen for as long as that time lasts on the scale -->
					<div class="veil" bind:this={cards[i]} use:tell={i}>
						<span class="kind">{item.type === 'work' ? $w.work : $w.study}</span>
						<Entry {item} />
					</div>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	section {
		padding: 130px var(--gutter) 160px;
	}
	header {
		max-width: 1160px;
		margin: 0 auto 5rem;
		text-align: center;
	}
	header p {
		margin-top: 1rem;
		font-size: 1.1rem;
		color: var(--soft);
	}
	.field {
		position: relative;
		max-width: 1160px;
		margin: 0 auto;
	}
	svg {
		position: absolute;
		left: 0;
		top: 0;
		overflow: visible;
		pointer-events: none;
	}
	path {
		fill: none;
		stroke-width: 1.3;
	}
	.ghost {
		stroke: #fff;
		opacity: 0.07;
	}
	.s0 {
		stroke: color-mix(in srgb, var(--accent) 35%, white);
	}
	.s1 {
		stroke: var(--accent);
	}
	.halo {
		stroke: none;
		fill: var(--accent);
		opacity: 0.28;
		filter: blur(5px);
	}
	.head {
		fill: #fff;
	}
	line {
		stroke: var(--ink);
		opacity: 0;
		transition: opacity 0.6s;
	}
	line.lit {
		opacity: 0.4;
	}
	text {
		fill: var(--ink);
		font:
			500 0.88rem 'Sora',
			sans-serif;
		text-anchor: middle;
		dominant-baseline: middle;
		paint-order: stroke;
		stroke: rgba(var(--bg-dark-rgb), 0.85);
		stroke-width: 5px;
		opacity: 0.3;
		transition: opacity 0.6s;
	}
	text.lit {
		opacity: 0.95;
	}
	.note {
		opacity: 0.6;
		font-size: 0.85rem;
	}
	ol {
		list-style: none;
	}
	li {
		opacity: 0;
		transform: translateY(26px);
		transition:
			opacity 0.8s,
			transform 1s var(--ease);
	}
	li.seen {
		opacity: 1;
		transform: none;
	}
	.kind {
		position: absolute;
		clip-path: inset(50%);
	}
	.wide li {
		position: absolute;
		width: calc(50% - 140px);
		left: calc(50% + 140px);
	}
	.wide li.study {
		left: 0;
	}
	.wide li .veil {
		position: sticky;
		top: 110px;
	}
	.field:not(.wide) ol {
		padding-left: 56px;
		display: grid;
		gap: 4.5rem;
	}
	.field:not(.wide) .kind {
		position: static;
		clip-path: none;
		display: block;
		font-weight: 600;
		color: var(--mute);
	}
	/* Turi keeps the left edge in this section */
	@media (min-width: 1360px) {
		section {
			padding-left: 225px;
			padding-right: 50px;
		}
	}
	@media (max-width: 767px) {
		section {
			padding: calc(100px + var(--turi-strip, 84px)) 20px 110px;
		}
		header {
			text-align: left;
			margin-bottom: 3rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		li {
			transition: none;
		}
	}
</style>
