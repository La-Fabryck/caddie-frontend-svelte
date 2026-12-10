<script lang="ts">
	import PageHeader from '#lib/components/page-header.svelte';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import type { PageProps } from './$types';
	import EditItemForm from './edit-item-form.svelte';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{pageTitle('Modifier', data.item.name)}</title>
</svelte:head>

<PageHeader title="Modifier l'article" description={data.item.name} />
{#key data.item.id}
	<EditItemForm item={data.item} itemTypes={data.itemTypes} />
{/key}
