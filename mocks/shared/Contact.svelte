<script lang="ts">
	import { t } from '$lib/i18n';
	import { CV_URL, goTo, SOCIALS, w } from './copy';
	let { layout }: { layout: 'side' | 'horizon' | 'star' } = $props();
</script>

<section id="contact" class={layout}>
	<div class="words">
		<h2>{$t.contact_title}</h2>
		<p>{$t.contact_subtitle}</p>
		<ul>
			{#each SOCIALS as s}
				<li>
					<a href={s.url} target="_blank" rel="noopener noreferrer"
						><i class="fab {s.icon}" aria-hidden="true"></i>{s.name}</a
					>
				</li>
			{/each}
			<li>
				<a href={CV_URL} target="_blank" rel="noopener noreferrer"
					><i class="fas fa-download" aria-hidden="true"></i>{$w.cv}</a
				>
			</li>
		</ul>
	</div>
	<footer>
		<span>Giuseppe Bellamacina, {new Date().getFullYear()}</span>
		<button
			class="plain"
			onclick={() => {
				dispatchEvent(new CustomEvent('back-to-top', { detail: { from: scrollY } }));
				goTo('home');
			}}>{$w.top}</button
		>
	</footer>
</section>

<style>
	section {
		min-height: 100svh;
		padding: 130px var(--gutter) 24px;
		display: flex;
		flex-direction: column;
	}
	.words {
		flex: 1;
		width: 100%;
		max-width: 1160px;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		justify-content: center;
	}
	h2 {
		font-size: clamp(2.8rem, 1.6rem + 5vw, 5.8rem);
	}
	p {
		margin-top: 1.1rem;
		max-width: 32ch;
		font-size: clamp(1.1rem, 1rem + 0.5vw, 1.4rem);
		line-height: 1.45;
		color: var(--soft);
	}
	ul {
		list-style: none;
		margin-top: 2.2rem;
		display: grid;
		justify-items: start;
	}
	li a {
		display: inline-flex;
		align-items: center;
		gap: 0.9rem;
		min-height: 52px;
		font:
			500 1.4rem/1 'Outfit',
			sans-serif;
		color: var(--ink);
		text-decoration: none;
		transition: transform 0.35s var(--ease);
	}
	li a:hover {
		transform: translateX(8px);
		color: color-mix(in srgb, var(--accent) 70%, white);
	}
	li i {
		width: 1.4rem;
		text-align: center;
		color: var(--mute);
	}
	footer {
		display: flex;
		justify-content: space-between;
		align-items: center;
		max-width: 1160px;
		width: 100%;
		margin: 0 auto;
		font-size: 0.92rem;
		color: var(--mute);
	}
	footer button {
		min-height: 44px;
		color: var(--soft);
	}
	footer button:hover {
		color: var(--ink);
	}

	/* B and C: centred, the links on one line */
	.horizon .words,
	.star .words {
		align-items: center;
		text-align: center;
	}
	.horizon .words {
		justify-content: flex-start;
		padding-top: 7vh;
	}
	.star .words {
		justify-content: flex-end;
		padding-bottom: 9vh;
	}
	.horizon ul,
	.star ul {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem 2.2rem;
	}
	@media (max-width: 767px) {
		section {
			padding: calc(100px + var(--turi-strip, 84px)) 20px 70px;
		}
		.side .words {
			justify-content: flex-end;
			padding-bottom: 2rem;
		}
	}
</style>
