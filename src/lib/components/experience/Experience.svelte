<script lang="ts">
	import { onMount } from 'svelte';
	import { t, lang } from '$lib/i18n';
	import { reducedMotion } from '$lib/site';
	import { getTimelineItems, getTotalWorkExperience } from './experienceData';
	import { isOn, layout, monthOf, NOW, runs, side, SPANS, YEARS, type Strand } from './timeline';
	import './experience.css';

	const items = $derived(getTimelineItems($lang));
	const total = getTotalWorkExperience();

	/** Pick singular|plural form from "singular | plural" pattern */
	function plural(template: string, n: number): string {
		const [singular, pluralForm] = template.split('|').map((s) => s.trim());
		return (n === 1 ? singular : pluralForm).replace('{n}', String(n));
	}
	function duration({ years, months }: typeof total, tr: typeof $t): string {
		const parts: string[] = [];
		if (years > 0) parts.push(plural(tr.exp_years, years));
		if (months > 0) parts.push(plural(tr.exp_months, months));
		return parts.join(` ${tr.exp_and} `);
	}
	/** Ongoing entries count up to this month */
	function since([year, month]: [number, number]) {
		const now = new Date();
		const n = (now.getFullYear() - year) * 12 + now.getMonth() + 2 - month;
		return { years: Math.floor(n / 12), months: n % 12 };
	}

	const STRANDS: Strand[] = ['education', 'work'];
	/** Each trail is a bundle of threads that open and close a little */
	const THREADS = [-1, -0.45, 0, 0.5, 1];

	let field: HTMLElement;
	let cards: HTMLElement[] = $state([]);
	let wide = $state(true);
	let width = $state(1160);
	let tall = $state(900);
	let heights = $state(SPANS.map(() => 320));
	/** Phones: the cards are a plain list, and the trails run beside it */
	let list = $state({ tops: SPANS.map(() => 0), height: 0 });
	/** How far down the field the scroll has got */
	let reach = $state(0);

	const plan = $derived(layout(heights));
	const height = $derived(wide ? plan.height : list.height);
	const tops = $derived(wide ? plan.tops : list.tops);

	function measure() {
		wide = field.clientWidth >= 860;
		width = field.clientWidth;
		tall = innerHeight;
		heights = cards.map((c) => c.offsetHeight);
		if (!wide)
			list = {
				tops: cards.map((c) => c.parentElement!.offsetTop),
				height: field.offsetHeight
			};
	}

	const mid = $derived(wide ? width / 2 : 22);
	const sway = (py: number) => Math.sin(py / 210) * (wide ? 9 : 2);
	const strandX = (strand: Strand, month: number) =>
		mid + side(strand, month) * 58 + sway(plan.y(month));

	const thread = (points: [number, number][], k: number, phase: number, open: number) => {
		const a = points[0][1];
		const b = points[points.length - 1][1];
		return points
			.map(([x, py], i) => {
				const ends = Math.min(1, (py - a) / 90, (b - py) / 90);
				const spread = open * (0.55 + 0.45 * Math.sin(py / 77 + k * 2 + phase)) * ends;
				return `${i ? 'L' : 'M'}${(x + k * spread).toFixed(1)} ${py.toFixed(1)}`;
			})
			.join('');
	};
	const paths = $derived.by(() => {
		if (!wide) {
			// The work trail ends with the first job; one crossing for every card or so
			const ends = { education: height, work: tops[2] + (heights[2] ?? 0) };
			return STRANDS.flatMap((strand, s) => {
				const points: [number, number][] = [];
				for (let py = 0; py <= ends[strand]; py += 7)
					points.push([
						mid + (s ? 1 : -1) * 9 * Math.cos((py / 420) * Math.PI) * smoothEnd(py) + sway(py),
						py
					]);
				return points.length
					? THREADS.map((k) => ({ d: thread(points, k, s, 2.2), strand, k }))
					: [];
			});
		}
		return STRANDS.flatMap((strand, s) =>
			runs(strand).flatMap(({ from, to }) => {
				const points: [number, number][] = [];
				for (let month = to; month > from; month -= 0.2)
					points.push([strandX(strand, month), plan.y(month)]);
				points.push([strandX(strand, from), plan.y(from)]);
				return THREADS.map((k) => ({ d: thread(points, k, s, 5.5), strand, k }));
			})
		);
	});
	/** Phones: study goes on alone below the first job, back in the middle */
	const smoothEnd = (py: number) =>
		Math.min(1, Math.max(0, (tops[2] + (heights[2] ?? 0) - py) / 160));

	const heads = $derived.by(() => {
		if (!wide || reach < plan.tops[0] || reach > plan.height) return [];
		const month = plan.monthAt(reach);
		return STRANDS.filter((s) => isOn(s, month)).map((strand) => ({
			strand,
			x: strandX(strand, month)
		}));
	});

	/** Turi talks about the entry that crosses the middle of the screen, and about the one you click */
	function tell(node: HTMLElement, index: number) {
		const say = (name: string) => dispatchEvent(new CustomEvent(name, { detail: index }));
		const io = new IntersectionObserver(([e]) => e.isIntersecting && say('experience-card'), {
			rootMargin: '-42% 0px -42% 0px'
		});
		io.observe(node);
		const click = () => say('experience-click');
		node.addEventListener('click', click);
		return {
			destroy() {
				io.disconnect();
				node.removeEventListener('click', click);
			}
		};
	}

	onMount(() => {
		measure();
		const still = reducedMotion();
		const onScroll = () =>
			(reach = still ? 1e6 : innerHeight * 0.62 - field.getBoundingClientRect().top);
		const ro = new ResizeObserver(() => {
			measure();
			onScroll();
		});
		ro.observe(field);
		cards.forEach((c) => ro.observe(c));
		onScroll();
		addEventListener('scroll', onScroll, { passive: true });
		return () => {
			ro.disconnect();
			removeEventListener('scroll', onScroll);
		};
	});
</script>

<section id="experience" class="experience">
	<header>
		<h2>{$t.exp_title}</h2>
		<p>
			<!-- The digits are the big part -->
			<strong
				>{#each duration(total, $t).split(/(\d+)/) as part, i}{#if i % 2}<b>{part}</b
						>{:else}{part}{/if}{/each}</strong
			>
			{$t.exp_totalExperience}
		</p>
	</header>
	<div class="tl" class:wide bind:this={field} style:height={wide ? `${height}px` : undefined}>
		<svg {width} {height} aria-hidden="true">
			<defs>
				<clipPath id="reach"
					><rect
						x="-50"
						width={width + 100}
						height={Math.max(0, Math.min(reach, height))}
					/></clipPath
				>
			</defs>
			{#each paths as p}<path class="ghost" d={p.d} />{/each}
			<g clip-path="url(#reach)">
				{#each paths as p}<path
						class={p.strand}
						d={p.d}
						opacity={1 - Math.abs(p.k) * 0.55}
					/>{/each}
			</g>
			{#each heads as h}
				<circle class="halo" cx={h.x} cy={reach} r="16" />
				<circle class="head" cx={h.x} cy={reach} r="3.5" />
			{/each}
			{#if wide}
				{#each YEARS as year}
					{@const py = plan.y(monthOf(year))}
					<text x={mid + sway(py)} y={py} class:lit={reach > py}>{year}</text>
				{/each}
				{#each SPANS as s, i}
					<!-- From the trail, a little after its start, to the card's title -->
					{@const py = tops[i] + 14}
					<line
						class:lit={reach > py}
						x1={strandX(s.strand, plan.monthAt(py))}
						x2={mid + (s.strand === 'work' ? 122 : -122)}
						y1={py}
						y2={py}
					/>
				{/each}
			{/if}
		</svg>
		<ol>
			{#each items as item, i}
				<li
					class={item.type}
					class:seen={reach > tops[i] - 40}
					style:top={wide ? `${tops[i]}px` : undefined}
					style:height={wide ? `${plan.ends[i] - tops[i]}px` : undefined}
				>
					<!-- It stays on screen for as long as that time lasts on the line -->
					<div
						class="tl-card veil"
						bind:this={cards[i]}
						use:tell={i}
						style:top={wide ? `${Math.min(110, tall - heights[i] - 30)}px` : undefined}
					>
						<span class="tl-kind">{item.type === 'work' ? $t.exp_work : $t.exp_education}</span>
						<p class="tl-when">
							{item.date}{#if item.durationFixed}, {item.durationFixed}{:else if item.durationSince},
								{duration(since(item.durationSince), $t)}{/if}
						</p>
						<h3>{item.title}</h3>
						<p class="tl-where">
							{#if item.logo}<img
									src={item.logo}
									alt=""
									width="28"
									height="28"
									loading="lazy"
								/>{/if}
							{#if item.linkedinUrl}<a
									href={item.linkedinUrl}
									target="_blank"
									rel="noopener noreferrer">{item.subtitle}</a
								>{:else}{item.subtitle}{/if}
						</p>
						<p class="tl-what">{item.description}</p>
						<!-- The first highlight of a job repeats its description -->
						{#each [item.highlights.filter((h) => h !== item.description)] as points}
							{#if points.length}
								<ul>
									{#each points as h}<li>{h}</li>{/each}
								</ul>
							{/if}
						{/each}
					</div>
				</li>
			{/each}
		</ol>
	</div>
</section>
