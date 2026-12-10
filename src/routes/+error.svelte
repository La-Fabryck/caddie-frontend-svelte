<script lang="ts">
	import PageError from '#lib/components/page-error.svelte';
	import PageHeader from '#lib/components/page-header.svelte';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	const message = $derived(page.error?.message?.trim() || 'Une erreur est survenue.');
</script>

<svelte:head>
	<title>{pageTitle('Erreur')}</title>
</svelte:head>

<PageHeader title={String(page.status)} />
<PageError {message} />
<p class="mt-4">
	<a href={resolve('')} class="text-sm underline underline-offset-4">Retour aux listes</a>
</p>
