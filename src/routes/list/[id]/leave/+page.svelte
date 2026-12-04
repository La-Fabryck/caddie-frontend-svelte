<script lang="ts">
	import { pageTitle } from '#lib/helpers/page-title.js';
	import type { PageProps } from './$types';
	import LeaveListForm from './leave-list-form.svelte';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{pageTitle('Quitter', data.list.title)}</title>
</svelte:head>

<div class="mx-auto my-5 max-w-2xl lg:mx-0">
	<h2 class="text-4xl font-semibold tracking-tight sm:text-5xl">Quitter la liste</h2>
</div>
{#key data.list.id}
	<LeaveListForm list={data.list} subscriptionId={data.subscriptionId} />
{/key}
