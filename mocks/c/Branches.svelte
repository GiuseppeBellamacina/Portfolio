<script lang="ts">
	// Two branches of stars, study on the left and work on the right. Every entry is a small
	// constellation with one star per highlight; the lines are drawn as you go down.
	import { onMount } from 'svelte';
	import { getTimelineItems } from '$lib/components/experience/experienceData';
	import { lang, t } from '$lib/i18n';
	import { w } from '../shared/copy';
	import Entry from '../shared/Entry.svelte';
	import { tell } from '../shared/timeline';

	let items = $derived(getTimelineItems($lang));
	let field: HTMLElement;
	let rows: HTMLElement[] = $state([]);
	let width = $state(1100);
	let height = $state(1000);
	let spots = $state<{ x: number; y: number; h: number }[]>([]);
	let reach = $state(0);

	const rnd = (i: number) => {
		const s = Math.sin(i * 91.7 + 4.1) * 43758.5453;
		return s - Math.floor(s);
	};
	function measure() {
		width = field.clientWidth;
		height = field.offsetHeight;
		const wide = innerWidth >= 960;
		spots = rows.map((r, i) => ({
			x: wide ? width / 2 + (items[i]!.type === 'work' ? 1 : -1) * width * 0.085 : 22,
			y: r.offsetTop + 34,
			h: r.offsetHeight
		}));
	}
	/** The stars of an entry: the first one is on the branch, the others hang below it, towards the middle */
	let figures = $derived(
		spots.map((s, i) => {
			const n = Math.max(1, items[i]!.highlights.length);
			const wide = width > 800;
			const out = (items[i]!.type === 'work' ? -1 : 1) * (wide ? 1 : -0.32);
			const drop = Math.min(s.h * 0.72, n * (wide ? 62 : 74));
			return Array.from({ length: n + 1 }, (_, k) =>
				k === 0
					? { x: s.x, y: s.y }
					: {
							x: s.x + out * (12 + 58 * rnd(i * 10 + k)),
							y: s.y + (drop * k) / n + 14 * (rnd(i * 7 + k) - 0.5)
						}
			);
		})
	);
	/** Each branch joins the entries of its kind, top to bottom, and both meet at the end */
	let trunks = $derived.by(() => {
		if (!spots.length) return [];
		const root = { x: width > 800 ? width / 2 : 22, y: height + 60 };
		return ['education', 'work'].map((kind) => {
			const own = spots.filter((_, i) => items[i]!.type === kind);
			const all = [...own, root];
			return all
				.map((p, i) => {
					if (!i) return `M${p.x} ${p.y}`;
					const q = all[i - 1]!;
					const m = (p.y - q.y) * 0.5;
					return `C${q.x + (kind === 'work' ? 1 : -1) * (width > 800 ? 34 : 0)} ${q.y + m} ${p.x} ${p.y - m} ${p.x} ${p.y}`;
				})
				.join('');
		});
	});

	onMount(() => {
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(field);
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const onScroll = () =>
			(reach = still ? 1e6 : innerHeight * 0.66 - field.getBoundingClientRect().top);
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
		<p>{$w.branches}</p>
	</header>
	<div class="field" bind:this={field}>
		<svg {width} height={height + 60} aria-hidden="true">
			<defs>
				<clipPath id="drawn"
					><rect x="-50" width={width + 100} height={Math.max(0, reach)} /></clipPath
				>
			</defs>
			<g clip-path="url(#drawn)">
				{#each trunks as d}<path class="trunk" {d} />{/each}
			</g>
			{#each figures as f, i}
				{#each f as p, k}
					{@const on = reach > p.y}
					{#if k}
						{@const q = f[k - 1]!}
						{@const part = Math.min(1, Math.max(0, (reach - q.y) / Math.max(1, p.y - q.y)))}
						<line x1={q.x} y1={q.y} x2={q.x + (p.x - q.x) * part} y2={q.y + (p.y - q.y) * part} />
					{/if}
					<g class="star" class:on style:transform="translate({p.x}px, {p.y}px)">
						<circle class="glow" r={k ? 11 : 20} />
						<circle r={k ? 2.6 + rnd(i + k) : 5} />
					</g>
				{/each}
			{/each}
		</svg>
		<ol>
			{#each items as item, i}
				<li
					class:work={item.type === 'work'}
					class:seen={reach > (spots[i]?.y ?? 0) - 30}
					bind:this={rows[i]}
					use:tell={i}
				>
					<div class="veil"><Entry {item} /></div>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	section {
		padding: 130px var(--gutter) 190px;
	}
	header {
		text-align: center;
		margin-bottom: 4.5rem;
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
	.trunk {
		fill: none;
		stroke: var(--accent);
		stroke-width: 1.4;
		opacity: 0.75;
	}
	line {
		stroke: #fff;
		stroke-width: 1;
		opacity: 0.45;
	}
	.star {
		fill: #fff;
		opacity: 0.22;
		transition: opacity 0.5s;
	}
	.star.on {
		opacity: 1;
	}
	.glow {
		fill: var(--accent);
		opacity: 0;
		scale: 0.2;
		filter: blur(5px);
		transition: 0.9s var(--ease);
	}
	.on .glow {
		opacity: 0.6;
		scale: 1;
	}
	ol {
		list-style: none;
		display: grid;
		gap: 5rem;
	}
	li {
		width: 37%;
		opacity: 0;
		transition: opacity 0.9s;
	}
	li.work {
		margin-left: auto;
	}
	li.seen {
		opacity: 1;
	}
	/* Turi keeps the left edge in this section */
	@media (min-width: 1360px) {
		section {
			padding-left: 225px;
			padding-right: 50px;
		}
	}
	@media (max-width: 959px) {
		li,
		li.work {
			width: auto;
			margin-left: 70px;
		}
		header {
			text-align: left;
		}
	}
	@media (max-width: 767px) {
		section {
			padding: calc(100px + var(--turi-strip, 84px)) 20px 130px;
		}
	}
</style>
