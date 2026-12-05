<script lang="ts">
	import { Button } from '#lib/components/ui/index.js';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import type { Item } from '#lib/response/item.js';
	import { cn } from '#lib/utils.js';
	import { goto, invalidate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { PageProps } from './$types';
	import RedirectWhenEmpty from './redirect-when-empty.svelte';
	import ShoppingListContent from './shopping-list-content.svelte';
	import ShoppingListHeader from './shopping-list-header.svelte';
	import ToggleActionGroup, { type Action } from './toggle-action-group.svelte';

	let { data }: PageProps = $props();

	type SortMode = 'default' | 'type';
	type ItemSection = { label: string; items: Item[] };

	function parseAction(raw: string | null): Action {
		switch (raw) {
			case 'edition':
			case 'deletion':
				return raw;
			case 'selection':
			default:
				return 'selection';
		}
	}

	function parseSortMode(raw: string | null): SortMode {
		switch (raw) {
			case 'type':
				return raw;
			case 'default':
			default:
				return 'default';
		}
	}

	const action = $derived(parseAction(page.url.searchParams.get('action')));
	const sortMode = $derived(parseSortMode(page.url.searchParams.get('sortMode')));

	function setListUiState(next: { action?: Action; sortMode?: SortMode }) {
		const nextAction = next.action ?? action;
		const nextSortMode = next.sortMode ?? sortMode;
		const url = new URL(page.url.href);

		if (nextAction === 'selection') {
			url.searchParams.delete('action');
		} else {
			url.searchParams.set('action', nextAction);
		}

		if (nextSortMode === 'default') {
			url.searchParams.delete('sortMode');
		} else {
			url.searchParams.set('sortMode', nextSortMode);
		}

		// Same route + query only: update page.url (shallow would leave page.url stale).
		void goto(resolve(`list/${data.list.id}${url.search}`), {
			replace: true,
			reset: false,
		});
	}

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
<ToggleActionGroup
	{action}
	onActionChange={(newAction) => {
		setListUiState({ action: newAction });
	}}
/>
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
		onclick={() => {
			setListUiState({ sortMode: 'default' });
		}}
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
		onclick={() => {
			setListUiState({ sortMode: 'type' });
		}}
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
	onActionChange={(newAction) => {
		setListUiState({ action: newAction });
	}}
/>
