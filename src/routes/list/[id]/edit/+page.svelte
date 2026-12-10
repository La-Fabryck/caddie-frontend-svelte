<script lang="ts">
	import PageHeader from '#lib/components/page-header.svelte';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import type { PageProps } from './$types';
	import EditListForm from './edit-list-form.svelte';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{pageTitle('Modifier', data.list.title)}</title>
</svelte:head>

<PageHeader title="Modifier ma liste" />
{#key data.list.id}
	<EditListForm list={data.list} />
{/key}
