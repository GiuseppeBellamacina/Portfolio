<script lang="ts">
	import Skills from '$lib/components/skills/Skills.svelte';
	import Contact from '../shared/Contact.svelte';
	import Hero from '../shared/Hero.svelte';
	import Projects from '../shared/Projects.svelte';
	import Shell from '../shared/Shell.svelte';
	import About from './About.svelte';
	import Branches from './Branches.svelte';
	import { scene } from './scene';
</script>

<Shell {scene}>
	<Hero layout="line" />
	<About />
	<Branches />
	<Projects />
	<Skills />
	<Contact layout="star" />
</Shell>
