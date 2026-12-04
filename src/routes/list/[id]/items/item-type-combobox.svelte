<script lang="ts">
	import {
		Command,
		CommandEmpty,
		CommandGroup,
		CommandInput,
		CommandItem,
		CommandList,
	} from '#lib/components/ui/command/index.js';
	import { Button, Spinner } from '#lib/components/ui/index.js';
	import { Popover, PopoverContent, PopoverTrigger } from '#lib/components/ui/popover/index.js';
	import { isAbortError, mutateData } from '#lib/fetch/index.js';
	import { abortGate } from '#lib/helpers/abort-gate.svelte.js';
	import { buildApiUrl } from '#lib/helpers/url.js';
	import { itemTypeErrorMessages } from '#lib/messages/item-type.js';
	import type { ItemType } from '#lib/response/item-type.js';
	import { cn } from '#lib/utils.js';
	import { invalidate } from '$app/navigation';
	import { page } from '$app/state';
	import CheckIcon from '@lucide/svelte/icons/check';
	import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';

	type Props = {
		itemTypes: ItemType[];
		selectedItemTypeId?: string | null;
	};

	type BackendMessage = { message: string };

	let { itemTypes: initialItemTypes, selectedItemTypeId = $bindable(null) }: Props = $props();

	let itemTypes = $derived([...initialItemTypes]);
	let creating = $state(false);
	let error = $state<string | null>(null);
	let open = $state(false);
	let searchValue = $state('');
	const createAbort = abortGate();

	const normalizedQuery = $derived(searchValue.trim().toLowerCase());
	const hasQuery = $derived(normalizedQuery.length > 0);
	const selectedLabel = $derived(
		itemTypes.find((itemType) => itemType.id === selectedItemTypeId)?.label,
	);

	const canCreate = $derived(
		hasQuery &&
			!itemTypes.some((itemType) => itemType.label.toLowerCase() === normalizedQuery) &&
			!creating,
	);

	function messageFromBackend(
		backendError: Record<string, BackendMessage[]> | null,
	): string | null {
		const messageKey = Object.values(backendError ?? {})
			.flat()
			.find((item) => item.message != null)?.message;

		if (messageKey == null) {
			return null;
		}

		return itemTypeErrorMessages[messageKey];
	}

	async function createItemType() {
		if (!canCreate) return;

		creating = true;
		error = null;

		const label = searchValue.trim();
		const url = buildApiUrl(page.url.origin, 'item-types');

		try {
			const result = await mutateData<ItemType, Record<string, BackendMessage[]>>({
				fetch,
				url: url.toString(),
				method: 'POST',
				body: { label },
				signal: createAbort.next(),
			});

			if (result.data != null) {
				itemTypes = [...itemTypes, result.data];
				selectedItemTypeId = result.data.id;
				searchValue = '';
				open = false;
				void invalidate('app:item-types');
				return;
			}

			error = messageFromBackend(result.error) ?? "Impossible de creer ce type d'article.";
		} catch (err) {
			if (isAbortError(err)) {
				return;
			}
			error = "Impossible de creer ce type d'article.";
		} finally {
			creating = false;
		}
	}

	function clearSelection() {
		selectedItemTypeId = null;
		open = false;
	}
</script>

<div class="space-y-3">
	<Popover bind:open>
		<PopoverTrigger>
			<Button
				type="button"
				variant="outline"
				role="combobox"
				aria-expanded={open}
				class="min-h-11 w-full justify-between"
			>
				{selectedLabel ?? "Choisir un type d'article..."}
				<ChevronsUpDownIcon class="ml-2 size-4 shrink-0 opacity-50" />
			</Button>
		</PopoverTrigger>

		<PopoverContent class="max-h-[50svh] w-(--radix-popover-trigger-width) p-0">
			<Command>
				<CommandInput placeholder="Rechercher un type..." bind:value={searchValue} />
				<CommandList class="max-h-[calc(50svh-3rem)]">
					<CommandEmpty>Aucun type trouve.</CommandEmpty>
					<CommandGroup>
						<CommandItem value="none" class="min-h-11" onclick={clearSelection}>
							Aucun type
							<CheckIcon
								class={cn(
									'ml-auto size-4',
									selectedItemTypeId == null ? 'opacity-100' : 'opacity-0',
								)}
							/>
						</CommandItem>

						{#each itemTypes as itemType (itemType.id)}
							<CommandItem
								value={itemType.label}
								class="min-h-11"
								onclick={() => {
									selectedItemTypeId = itemType.id;
									open = false;
								}}
							>
								{itemType.label}
								<CheckIcon
									class={cn(
										'ml-auto size-4',
										selectedItemTypeId === itemType.id
											? 'opacity-100'
											: 'opacity-0',
									)}
								/>
							</CommandItem>
						{/each}
					</CommandGroup>

					{#if canCreate}
						<CommandGroup>
							<CommandItem
								value={`create-${normalizedQuery}`}
								class="min-h-11"
								disabled={creating}
								onclick={createItemType}
							>
								{#if creating}
									<Spinner class="size-4" />
								{:else}
									Creer "{searchValue.trim()}"
								{/if}
							</CommandItem>
						</CommandGroup>
					{/if}
				</CommandList>
			</Command>
		</PopoverContent>
	</Popover>

	{#if error != null}
		<p class="text-sm text-destructive">{error}</p>
	{/if}
</div>
