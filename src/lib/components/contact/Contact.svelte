<script lang="ts">
	import { t } from '$lib/i18n';
	import { downloadCV } from '$lib/cvDownload';
	import { goHome, SOCIALS, writeEmail } from '$lib/site';
	import './contact.css';
</script>

<section id="contact" class="contact">
	<div class="contact-words">
		<h2>{$t.contact_title}</h2>
		<p>{$t.contact_subtitle}</p>
		<ul>
			{#each SOCIALS as s}
				<li>
					<a href={s.url} target="_blank" rel="noopener noreferrer"
						><i class={s.icon} aria-hidden="true"></i>{s.name}</a
					>
				</li>
			{/each}
			<li>
				<button class="plain" onclick={writeEmail}
					><i class="fas fa-envelope" aria-hidden="true"></i>{$t.contact_email}</button
				>
			</li>
			<li>
				<button class="plain" onclick={() => downloadCV()}
					><i class="fas fa-download" aria-hidden="true"></i>{$t.hero_downloadCV}</button
				>
			</li>
		</ul>
	</div>
	<footer>
		<span>© {new Date().getFullYear()} Giuseppe Bellamacina</span>
		<span>{$t.contact_built} <b>Sbaddu Supecchiu</b></span>
		<button class="btn btn-secondary" onclick={goHome}
			><i class="fas fa-arrow-up" aria-hidden="true"></i>{$t.contact_top}</button
		>
	</footer>
</section>
