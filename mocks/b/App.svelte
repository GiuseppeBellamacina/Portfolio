<script lang="ts">
	import { onMount } from 'svelte';
	import Skills from '$lib/components/skills/Skills.svelte';
	import Contact from '../shared/Contact.svelte';
	import Hero from '../shared/Hero.svelte';
	import Projects from '../shared/Projects.svelte';
	import Shell from '../shared/Shell.svelte';
	import About from './About.svelte';
	import Bar from './Bar.svelte';
	import Orbits from './Orbits.svelte';
	import { scene } from './scene';
	import { initTakeoff } from './takeoff';

	onMount(initTakeoff);
</script>

<Shell {scene}>
	<Hero layout="split" />
	<About />
	<Orbits />
	<Projects />
	<Skills />
	<Contact layout="horizon" />
</Shell>
<Bar />
