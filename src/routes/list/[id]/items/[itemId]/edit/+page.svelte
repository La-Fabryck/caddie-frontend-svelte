<script lang="ts">
	import { pageTitle } from '#lib/helpers/page-title.js';
	import type { PageProps } from './$types';
	import EditItemForm from './edit-item-form.svelte';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{pageTitle('Modifier', data.item.name)}</title>
</svelte:head>

<div class="mx-auto my-5 max-w-2xl lg:mx-0">
	<h2 class="mb-2 text-4xl font-semibold tracking-tight sm:text-5xl">
		Modifier l'article {data.item.name}
	</h2>
</div>
{#key data.item.id}
	<EditItemForm item={data.item} itemTypes={data.itemTypes} />
{/key}
