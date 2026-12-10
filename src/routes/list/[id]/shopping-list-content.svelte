<script lang="ts">
	import PageEmpty from '#lib/components/page-empty.svelte';
	import { Button, buttonVariants } from '#lib/components/ui/index.js';
	import { isAbortError } from '#lib/fetch/index.js';
	import { abortGate } from '#lib/helpers/abort-gate.svelte.js';
	import type { Item } from '#lib/response/item.js';
	import { resolve } from '$app/paths';
	import { Plus, SquareArrowUpRightExit, Trash } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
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

		try {
			const results = await Promise.all(itemsToDelete.map(([, fn]) => fn(signal)));
			invalidateItems();
			itemsToDelete = [];

			if (results.every(Boolean)) {
				onActionChange('selection');
				return;
			}

			toast.error('Impossible de supprimer certains articles.');
		} catch (err) {
			if (isAbortError(err)) {
				return;
			}
			invalidateItems();
			itemsToDelete = [];
			toast.error('Impossible de supprimer certains articles.');
		} finally {
			deleting = false;
		}
	}

	const hasSections = $derived(sortMode === 'type' && sections.length > 0);
</script>

{#if action === 'selection'}
	<a
		class={buttonVariants({
			variant: 'default',
			size: 'lg',
			class: 'mb-4 rounded-full font-semibold',
		})}
		href={resolve(`list/${listId}/items/add`)}><Plus />Ajoute un article</a
	>

	{#if items.length === 0}
		<PageEmpty message="Pas d'articles trouvés" />
	{:else}
		<div class="overflow-hidden rounded-3xl bg-surface0/80 ring-1 ring-foreground/10">
			<ul class="list-none">
				{#if hasSections}
					{#each sections as section (section.label)}
						<li
							class="border-b border-foreground/10 bg-green/10 px-4 py-2 text-xs font-semibold tracking-[0.14em] text-green uppercase"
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
		<div class="overflow-hidden rounded-3xl bg-surface0/80 ring-1 ring-foreground/10">
			<ul class="list-none">
				{#if hasSections}
					{#each sections as section (section.label)}
						<li
							class="border-b border-foreground/10 bg-green/10 px-4 py-2 text-xs font-semibold tracking-[0.14em] text-green uppercase"
						>
							{section.label}
						</li>
						{#each section.items as item (item.id)}
							<li class="list-none border-b border-foreground/10 last:border-b-0">
								<a
									class="flex min-h-14 flex-1 cursor-pointer items-center gap-3 px-4 py-3 text-base hover:bg-foreground/5"
									href={resolve(`list/${item.listId}/items/${item.id}/edit`)}
								>
									<SquareArrowUpRightExit class="text-pink" />
									<span>
										{item.name}
										{#if item.quantity > 1}
											<span class="font-semibold text-green"
												>×{item.quantity}</span
											>
										{/if}
									</span>
								</a>
							</li>
						{/each}
					{/each}
				{:else}
					{#each items as item (item.id)}
						<li class="list-none border-b border-foreground/10 last:border-b-0">
							<a
								class="flex min-h-14 flex-1 cursor-pointer items-center gap-3 px-4 py-3 text-base hover:bg-foreground/5"
								href={resolve(`list/${item.listId}/items/${item.id}/edit`)}
							>
								<SquareArrowUpRightExit class="text-pink" />
								<span>
									{item.name}
									{#if item.quantity > 1}
										<span class="font-semibold text-green"
											>×{item.quantity}</span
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
		class="mb-4 rounded-full font-semibold text-destructive-foreground"
		disabled={itemsToDelete.length === 0 || deleting}
		onclick={handleDeleteSelected}
	>
		<Trash />
		{computeDeletionButtonText(itemsToDelete.length)}
	</Button>
	{#if items.length === 0}
		<PageEmpty message="Pas d'articles trouvés" />
	{:else}
		<div class="overflow-hidden rounded-3xl bg-surface0/80 ring-1 ring-foreground/10">
			<ul class="list-none">
				{#if hasSections}
					{#each sections as section (section.label)}
						<li
							class="border-b border-foreground/10 bg-green/10 px-4 py-2 text-xs font-semibold tracking-[0.14em] text-green uppercase"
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
