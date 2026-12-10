<script lang="ts">
	import PageHeader from '#lib/components/page-header.svelte';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import type { PageProps } from './$types';
	import LeaveListForm from './leave-list-form.svelte';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{pageTitle('Quitter', data.list.title)}</title>
</svelte:head>

<PageHeader title="Quitter la liste" />
{#key data.list.id}
	<LeaveListForm list={data.list} subscriptionId={data.subscriptionId} />
{/key}
