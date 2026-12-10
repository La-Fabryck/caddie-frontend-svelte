<script lang="ts">
	import PageHeader from '#lib/components/page-header.svelte';
	import { buttonVariants } from '#lib/components/ui/index.js';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import { resolve } from '$app/paths';
	import { Plus } from '@lucide/svelte';
	import type { PageProps } from './$types';
	import ShoppingLists from './shopping-lists.svelte';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{pageTitle('Mes listes')}</title>
</svelte:head>

<PageHeader title="Mes listes de courses" actionsClass="w-full sm:w-auto">
	{#snippet actions()}
		<a
			class={buttonVariants({
				variant: 'default',
				size: 'lg',
				class: 'h-12 w-full justify-center rounded-full px-6 font-semibold shadow-[0_10px_28px_-8px_var(--color-green)] sm:w-auto',
			})}
			href={resolve('list/create')}><Plus />Nouvelle liste</a
		>
	{/snippet}
</PageHeader>

<ShoppingLists initial={data.lists} />
