<script lang="ts">
	import { Button } from '#lib/components/ui/index.js';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import type { Item } from '#lib/response/item.js';
	import { cn } from '#lib/utils.js';
	import { invalidate } from '$app/navigation';
	import type { PageProps } from './$types';
	import RedirectWhenEmpty from './redirect-when-empty.svelte';
	import ShoppingListContent from './shopping-list-content.svelte';
	import ShoppingListHeader from './shopping-list-header.svelte';
	import ToggleActionGroup, { type Action } from './toggle-action-group.svelte';

	let { data }: PageProps = $props();

	let action = $state<Action>('selection');
	type SortMode = 'default' | 'type';
	type ItemSection = { label: string; items: Item[] };
	let sortMode = $state<SortMode>('default');

	function normalize(value: string | null | undefined): string {
		return value?.toLocaleLowerCase().trim() ?? '';
	}

	function compareByType(a: Item, b: Item): number {
		const aType = a.itemType?.label ?? null;
		const bType = b.itemType?.label ?? null;

		if (aType == null && bType != null) return 1;
		if (aType != null && bType == null) return -1;

		const typeComparison = normalize(aType).localeCompare(normalize(bType));
		return typeComparison;
	}

	function buildTypeSections(items: Item[]): ItemSection[] {
		const sortedItems = items.toSorted((a, b) => compareByType(a, b));
		const groupedByLabel = Object.groupBy(
			sortedItems,
			(item) => item.itemType?.label ?? 'Autre',
		);

		return Object.entries(groupedByLabel).map(([label, sectionItems]) => ({
			label,
			items: sectionItems ?? [],
		}));
	}

	const sortedItems = $derived(
		sortMode === 'default' ? data.items : data.items.toSorted((a, b) => compareByType(a, b)),
	);
	const itemSections = $derived(sortMode === 'type' ? buildTypeSections(data.items) : []);

	function invalidateItems() {
		void invalidate(`app:list-items:${data.list.id}`);
	}
</script>

<svelte:head>
	<title>{pageTitle(data.list.title)}</title>
</svelte:head>

<RedirectWhenEmpty listId={data.list.id} items={data.items} />
<ToggleActionGroup {action} onActionChange={(newAction) => (action = newAction)} />
<div
	class="my-3 flex w-full items-center rounded-md border shadow-xs"
	role="group"
	aria-label="Sort mode"
>
	<Button
		variant="outline"
		size="sm"
		class={cn(
			'min-h-11 min-w-0 flex-1 rounded-none rounded-l-md border-l',
			sortMode === 'default' && 'bg-accent text-accent-foreground',
		)}
		aria-pressed={sortMode === 'default'}
		onclick={() => (sortMode = 'default')}
	>
		Default
	</Button>
	<Button
		variant="outline"
		size="sm"
		class={cn(
			'min-h-11 min-w-0 flex-1 rounded-none rounded-r-md border-l-0',
			sortMode === 'type' && 'bg-accent text-accent-foreground',
		)}
		aria-pressed={sortMode === 'type'}
		onclick={() => (sortMode = 'type')}
	>
		Type
	</Button>
</div>
<ShoppingListHeader list={data.list} />
<ShoppingListContent
	{action}
	listId={data.list.id}
	items={sortedItems}
	{sortMode}
	sections={itemSections}
	{invalidateItems}
	onActionChange={(v) => (action = v)}
/>
