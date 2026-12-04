<script lang="ts">
	import { pageTitle } from '#lib/helpers/page-title.js';
	import type { PageProps } from './$types';
	import EditListForm from './edit-list-form.svelte';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{pageTitle('Modifier', data.list.title)}</title>
</svelte:head>

<div class="mx-auto my-5 max-w-2xl lg:mx-0">
	<h2 class="text-4xl font-semibold tracking-tight sm:text-5xl">Modifier ma liste</h2>
</div>
{#key data.list.id}
	<EditListForm list={data.list} />
{/key}
