<script lang="ts">
	import { onMount } from 'svelte';
	import Navbar from '$lib/components/navbar/Navbar.svelte';
	import Sky from '$lib/components/space/Sky.svelte';
	import Hero from '$lib/components/hero/Hero.svelte';
	import About from '$lib/components/about/About.svelte';
	import Experience from '$lib/components/experience/Experience.svelte';
	import Projects from '$lib/components/projects/Projects.svelte';
	import Skills from '$lib/components/skills/Skills.svelte';
	import Contact from '$lib/components/contact/Contact.svelte';
	import TerminalDock from '$lib/components/terminal/TerminalDock.svelte';
	import { besideBio } from '$lib/components/terminal/dock';
	import TuriFx from '$lib/components/mascot/TuriFx.svelte';
	import Mascot from '$lib/components/mascot/Mascot.svelte';
	import { initSectionSnap } from '$lib/components/sectionSnap';

	onMount(initSectionSnap);
</script>

<!-- First in the page: the skip link must be the first stop of the keyboard -->
<a href="#main-content" class="skip-link">Skip to main content</a>
<Sky
	onleg={({ from, travel }) =>
		($besideBio =
			innerWidth >= 1100 && ((from === 0 && travel > 0.72) || (from === 1 && travel < 0.35)))}
/>
<Navbar />
<main>
	<div id="main-content" tabindex="-1">
		<Hero />
		<About />
		<Experience />
		<Projects />
		<Skills />
		<Contact />
	</div>
</main>
<TerminalDock />
<TuriFx />
<Mascot />
