<script lang="ts">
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

<a
	class={buttonVariants({ variant: 'default', size: 'lg', class: 'font-semibold' })}
	href={resolve('list/create')}><Plus />Nouvelle liste</a
>

<div class="mx-auto my-5 max-w-2xl lg:mx-0">
	<h2 class="text-4xl font-semibold tracking-tight sm:text-5xl">Mes listes de courses</h2>
</div>

<ShoppingLists initial={data.lists} />
