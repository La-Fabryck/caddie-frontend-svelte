<script lang="ts">
	import PageEmpty from '#lib/components/page-empty.svelte';
	import PageError from '#lib/components/page-error.svelte';
	import { Button, buttonVariants } from '#lib/components/ui/index.js';
	import { isAbortError } from '#lib/fetch/index.js';
	import { abortGate } from '#lib/helpers/abort-gate.svelte.js';
	import type { Item } from '#lib/response/item.js';
	import { resolve } from '$app/paths';
	import { Plus, SquareArrowUpRightExit, Trash } from '@lucide/svelte';
	import DeleteShoppingItem, { type ItemToDeleteTuple } from './delete-shopping-item.svelte';
	import SelectShoppingItem from './select-shopping-item.svelte';

	export type Action = 'selection' | 'edition' | 'deletion';
	type SortMode = 'default' | 'type';
	type ItemSection = {
		label: string;
		items: Item[];
	};

	type Props = {
		action: Action;
		listId: string;
		items: Item[];
		sortMode?: SortMode;
		sections?: ItemSection[];
		invalidateItems: () => void;
		onActionChange: (value: Action) => void;
	};

	let {
		action,
		listId,
		items = [],
		sortMode = 'default',
		sections = [],
		invalidateItems,
		onActionChange,
	}: Props = $props();

	let itemsToDelete = $state<ItemToDeleteTuple[]>([]);
	let deleteError = $state<string | null>(null);
	let deleting = $state(false);
	const deleteAbort = abortGate();

	function computeDeletionButtonText(length: number) {
		if (length === 0) return 'Sélectionner des éléments à supprimer';
		if (length === 1) return 'Supprimer 1 article';
		return `Supprimer ${length} articles`;
	}

	async function handleDeleteSelected() {
		const signal = deleteAbort.next();
		deleting = true;
		deleteError = null;

		try {
			const results = await Promise.all(itemsToDelete.map(([, fn]) => fn(signal)));
			invalidateItems();
			itemsToDelete = [];

			if (results.every(Boolean)) {
				onActionChange('selection');
				return;
			}

			deleteError = 'Impossible de supprimer certains articles.';
		} catch (err) {
			if (isAbortError(err)) {
				return;
			}
			invalidateItems();
			itemsToDelete = [];
			deleteError = 'Impossible de supprimer certains articles.';
		} finally {
			deleting = false;
		}
	}

	const hasSections = $derived(sortMode === 'type' && sections.length > 0);
</script>

{#if deleteError != null}
	<div class="mb-3">
		<PageError message={deleteError} />
	</div>
{/if}

{#if action === 'selection'}
	<a
		class={buttonVariants({ variant: 'default', size: 'lg', class: 'mb-3 font-semibold' })}
		href={resolve(`list/${listId}/items/add`)}><Plus />Ajoute un article</a
	>

	{#if items.length === 0}
		<PageEmpty message="Pas d'articles trouvés" />
	{:else}
		<div class="relative flex flex-col rounded-xl bg-crust">
			<ul class="flex min-w-60 list-none flex-col gap-1 p-2">
				{#if hasSections}
					{#each sections as section (section.label)}
						<li
							class="px-2 pt-3 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
						>
							{section.label}
						</li>
						{#each section.items as item (item.id)}
							<SelectShoppingItem {item} {invalidateItems} />
						{/each}
					{/each}
				{:else}
					{#each items as item (item.id)}
						<SelectShoppingItem {item} {invalidateItems} />
					{/each}
				{/if}
			</ul>
		</div>
	{/if}
{:else if action === 'edition'}
	{#if items.length === 0}
		<PageEmpty message="Pas d'articles trouvés" />
	{:else}
		<div class="relative flex flex-col rounded-xl bg-crust">
			<ul class="flex min-w-60 list-none flex-col gap-1 p-2">
				{#if hasSections}
					{#each sections as section (section.label)}
						<li
							class="px-2 pt-3 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
						>
							{section.label}
						</li>
						{#each section.items as item (item.id)}
							<li
								class="flex w-full list-none items-center rounded-lg p-0 transition-all hover:bg-surface1 focus:bg-slate-100 active:bg-slate-100"
							>
								<a
									class="flex flex-1 cursor-pointer items-center px-3 py-2"
									href={resolve(`list/${item.listId}/items/${item.id}/edit`)}
								>
									<SquareArrowUpRightExit class="text-pink" />
									<span class="ml-2 text-sm">
										{item.name}
										{#if item.quantity > 1}
											<span class="text-subtext0 font-semibold">
												x{item.quantity}</span
											>
										{/if}
									</span>
								</a>
							</li>
						{/each}
					{/each}
				{:else}
					{#each items as item (item.id)}
						<li
							class="flex w-full list-none items-center rounded-lg p-0 transition-all hover:bg-surface1 focus:bg-slate-100 active:bg-slate-100"
						>
							<a
								class="flex flex-1 cursor-pointer items-center px-3 py-2"
								href={resolve(`list/${item.listId}/items/${item.id}/edit`)}
							>
								<SquareArrowUpRightExit class="text-pink" />
								<span class="ml-2 text-sm">
									{item.name}
									{#if item.quantity > 1}
										<span class="text-subtext0 font-semibold">
											x{item.quantity}</span
										>
									{/if}
								</span>
							</a>
						</li>
					{/each}
				{/if}
			</ul>
		</div>
	{/if}
{:else if action === 'deletion'}
	<Button
		variant="destructive"
		size="lg"
		class="mb-3 font-semibold text-destructive-foreground"
		disabled={itemsToDelete.length === 0 || deleting}
		onclick={handleDeleteSelected}
	>
		<Trash />
		{computeDeletionButtonText(itemsToDelete.length)}
	</Button>
	{#if items.length === 0}
		<PageEmpty message="Pas d'articles trouvés" />
	{:else}
		<div class="relative flex flex-col rounded-xl bg-crust">
			<ul class="flex min-w-60 list-none flex-col gap-1 p-2">
				{#if hasSections}
					{#each sections as section (section.label)}
						<li
							class="px-2 pt-3 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
						>
							{section.label}
						</li>
						{#each section.items as item (item.id)}
							<DeleteShoppingItem
								{item}
								{itemsToDelete}
								onItemsToDeleteChange={(v) => (itemsToDelete = v)}
							/>
						{/each}
					{/each}
				{:else}
					{#each items as item (item.id)}
						<DeleteShoppingItem
							{item}
							{itemsToDelete}
							onItemsToDeleteChange={(v) => (itemsToDelete = v)}
						/>
					{/each}
				{/if}
			</ul>
		</div>
	{/if}
{/if}
