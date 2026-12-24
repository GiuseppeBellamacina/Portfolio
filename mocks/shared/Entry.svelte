<script lang="ts">
	import type { TimelineItem } from '$lib/components/experience/experienceData';
	let { item }: { item: TimelineItem } = $props();
	// The first highlight of a job repeats its description
	let points = $derived(item.highlights.filter((h) => h !== item.description));
</script>

<p class="when">
	{item.date}{#if item.durationFixed}, {item.durationFixed}{/if}
</p>
<h3>{item.title}</h3>
<p class="where">
	{#if item.logo}<img src={item.logo} alt="" width="28" height="28" loading="lazy" />{/if}
	{#if item.linkedinUrl}<a href={item.linkedinUrl} target="_blank" rel="noopener noreferrer"
			>{item.subtitle}</a
		>{:else}{item.subtitle}{/if}
</p>
<p class="what">{item.description}</p>
{#if points.length}
	<ul>
		{#each points as h}<li>{h}</li>{/each}
	</ul>
{/if}

<style>
	.when {
		color: color-mix(in srgb, var(--accent) 72%, white);
		font-weight: 500;
	}
	h3 {
		margin: 0.3rem 0 0.5rem;
		font:
			600 clamp(1.45rem, 1.2rem + 0.8vw, 1.95rem) / 1.15 'Outfit',
			sans-serif;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.where {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		font-weight: 600;
	}
	.where img {
		border-radius: 7px;
	}
	.where a {
		color: inherit;
		text-underline-offset: 4px;
		text-decoration-color: var(--mute);
	}
	.what {
		margin-top: 0.8rem;
		color: var(--ink);
		line-height: 1.6;
	}
	ul {
		margin-top: 0.7rem;
		padding-left: 1.1rem;
		display: grid;
		gap: 0.45rem;
		color: var(--soft);
		font-size: 0.95rem;
		line-height: 1.5;
	}
	li::marker {
		color: var(--mute);
	}
</style>
