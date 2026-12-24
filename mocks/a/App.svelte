<script lang="ts">
	import Sky from '../shared/space/Sky.svelte';
	import { scene } from './scene';
	document.body.classList.toggle('season-snow', new URLSearchParams(location.search).has('snow'));
</script>
<Sky {scene} />
{#each ['home','about','experience','projects','skills','contact'] as id}
<section {id} style="height:{id==='experience'?'220vh':'100vh'};position:relative"><h2>{id}</h2>{#if id==='home'}<div class="hero-photo" style="position:absolute;left:50%;top:26%;width:120px;height:120px;margin-left:-60px"></div>{/if}</section>
{/each}
