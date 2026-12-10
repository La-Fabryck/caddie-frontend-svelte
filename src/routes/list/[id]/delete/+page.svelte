<script lang="ts">
	import PageHeader from '#lib/components/page-header.svelte';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import type { PageProps } from './$types';
	import DeleteListForm from './delete-list-form.svelte';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{pageTitle('Supprimer', data.list.title)}</title>
</svelte:head>

<PageHeader title="Supprimer ma liste 😨" />
{#key data.list.id}
	<DeleteListForm list={data.list} />
{/key}
