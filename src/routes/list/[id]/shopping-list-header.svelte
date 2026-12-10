<script lang="ts">
	import Menu from '#lib/components/menu.svelte';
	import PageHeader from '#lib/components/page-header.svelte';
	import type { List } from '#lib/response/list.js';
	import { Settings } from '@lucide/svelte';

	type ShoppingListHeaderProps = { list: List };

	let { list }: ShoppingListHeaderProps = $props();
</script>

<PageHeader title={list.title || 'Ma liste'}>
	{#snippet marker()}
		<span
			class="shrink-0 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap {list.isArchived
				? 'bg-destructive/15 text-destructive'
				: 'bg-green/15 text-green'}"
		>
			{list.isArchived ? 'Archivée' : 'En cours'}
		</span>
	{/snippet}
	{#snippet actions()}
		<Menu
			label="Actions de la liste"
			items={[
				{ label: 'Partager', path: `list/${list.id}/share` },
				{ label: 'Quitter', path: `list/${list.id}/leave` },
			]}
		>
			<Settings size={20} />
		</Menu>
	{/snippet}
</PageHeader>
