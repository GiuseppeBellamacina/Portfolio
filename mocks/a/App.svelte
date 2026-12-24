<script lang="ts">
	import Skills from '$lib/components/skills/Skills.svelte';
	import Contact from '../shared/Contact.svelte';
	import { w } from '../shared/copy';
	import Hero from '../shared/Hero.svelte';
	import Projects from '../shared/Projects.svelte';
	import Shell from '../shared/Shell.svelte';
	import About from './About.svelte';
	import Dock from './Dock.svelte';
	import Hole from './Hole.svelte';
	import { scene } from './scene';
	import Timeline from './Timeline.svelte';

	let open = $state(false);
	let inAbout = $state(false);
	let near = $state(0);
	let dock: Dock;
</script>

<Shell
	{scene}
	onleg={({ from, travel }) => {
		inAbout = (from === 0 && travel > 0.72) || (from === 1 && travel < 0.35);
		near = from === 5 ? 1 : from === 4 ? Math.max(0, travel * 1.6 - 0.6) : 0;
	}}
>
	{#snippet tool()}
		<button class="plain tool" aria-label={$w.openTerminal} onclick={() => dock.toggle()}
			>{$w.terminal}</button
		>
	{/snippet}
	<Hero layout="core" />
	<About />
	<Timeline />
	<Projects />
	<Skills />
	<Contact layout="side" />
</Shell>
<Hole {near} />
<Dock bind:this={dock} bind:open {inAbout} />

<style>
	.tool {
		min-height: 44px;
		padding: 0 0.7rem;
		font-size: 0.94rem;
		color: var(--soft);
	}
	.tool:hover {
		color: var(--ink);
	}
</style>
