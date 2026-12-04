<script lang="ts">
	import PageError from '#lib/components/page-error.svelte';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	const message = $derived(page.error?.message?.trim() || 'Une erreur est survenue.');
</script>

<svelte:head>
	<title>{pageTitle('Erreur')}</title>
</svelte:head>

<div class="mx-auto my-5 max-w-2xl space-y-4">
	<h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">{page.status}</h1>
	<PageError {message} />
	<p>
		<a href={resolve('')} class="underline">Retour aux listes</a>
	</p>
</div>
