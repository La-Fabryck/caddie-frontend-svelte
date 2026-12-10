<script lang="ts">
	import Menu from '#lib/components/menu.svelte';
	import PageEmpty from '#lib/components/page-empty.svelte';
	import { Button, Spinner } from '#lib/components/ui/index.js';
	import { fetchData, isAbortError, mutateData } from '#lib/fetch/index.js';
	import { abortGate } from '#lib/helpers/abort-gate.svelte.js';
	import { formatDateToISO, formatDateToLongFormat } from '#lib/helpers/date.js';
	import { buildApiUrl, buildListCollectionUrl } from '#lib/helpers/url.js';
	import { LIST_PAGE_LIMIT, type List, type PaginatedLists } from '#lib/response/list.js';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Settings } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';

	type Props = {
		initial: PaginatedLists;
	};

	let { initial }: Props = $props();

	// Derived from load props; reassigned for load-more / archive (Svelte “Overriding derived values”).
	let lists = $derived([...initial.items]);
	let total = $derived(initial.total);
	let loadingMore = $state(false);
	let togglingId = $state<string | null>(null);
	const loadMoreAbort = abortGate();

	const hasMore = $derived(lists.length < total);

	async function loadMore() {
		if (loadingMore || !hasMore) {
			return;
		}

		loadingMore = true;

		try {
			const result = await fetchData<PaginatedLists>({
				fetch,
				url: buildListCollectionUrl(page.url.origin, {
					limit: LIST_PAGE_LIMIT,
					offset: lists.length,
				}),
				signal: loadMoreAbort.next(),
			});

			if (result.data == null) {
				toast.error('Impossible de charger plus de listes.');
				return;
			}

			lists = [...lists, ...result.data.items];
			total = result.data.total;
		} catch (err) {
			if (isAbortError(err)) {
				return;
			}
			toast.error('Impossible de charger plus de listes.');
		} finally {
			loadingMore = false;
		}
	}

	async function toggleArchive(list: List) {
		if (togglingId != null) {
			return;
		}

		togglingId = list.id;
		const nextArchived = !list.isArchived;
		const result = await mutateData<List>({
			fetch,
			url: buildApiUrl(page.url.origin, `list/${list.id}`).toString(),
			method: 'PATCH',
			body: { isArchived: nextArchived },
		});
		togglingId = null;

		if (result.data == null) {
			toast.error("Impossible de mettre à jour l'archivage.");
			return;
		}

		const updated = result.data;
		lists = lists.map((entry) => (entry.id === list.id ? updated : entry));
	}
</script>

{#if lists.length === 0}
	<PageEmpty message="Créé ta première liste nondidju !" />
{:else}
	<ul class="flex flex-col gap-3">
		{#each lists as list (list.id)}
			<li
				class="flex items-stretch overflow-hidden rounded-3xl bg-surface0 ring-1 ring-foreground/10 transition hover:ring-green/50"
			>
				<span
					class="w-1.5 shrink-0 {list.isArchived ? 'bg-destructive' : 'bg-green'}"
					aria-hidden="true"
				></span>
				<a
					href={resolve(`list/${list.id}`)}
					class="flex min-w-0 flex-auto gap-x-4 px-4 py-4"
				>
					<div class="min-w-0 flex-auto">
						<p class="text-xl font-semibold tracking-tight">{list.title}</p>
						<p class="mt-1 truncate text-sm text-muted-foreground">
							Créé le <time datetime={formatDateToISO(list.createdAt)}
								>{formatDateToLongFormat(list.createdAt)}</time
							>
						</p>
					</div>
					<div class="flex shrink-0 flex-col items-end justify-between gap-2">
						<p
							class="shrink-0 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap {list.isArchived
								? 'bg-destructive/15 text-destructive'
								: 'bg-green/15 text-green'}"
						>
							{list.isArchived ? 'Archivée' : 'En cours'}
						</p>
						<p class="hidden text-xs text-muted-foreground sm:block">
							Modifié le <time datetime={formatDateToISO(list.updatedAt)}
								>{formatDateToLongFormat(list.updatedAt)}</time
							>
						</p>
					</div>
				</a>
				<div class="flex shrink-0 items-center pr-3">
					<Menu
						label="Actions de la liste"
						items={[
							{ label: 'Modifier', path: `list/${list.id}/edit` },
							{
								label:
									togglingId === list.id
										? 'Mise à jour…'
										: list.isArchived
											? 'Désarchiver'
											: 'Archiver',
								disabled: togglingId === list.id,
								action: () => {
									void toggleArchive(list);
								},
							},
							{ label: 'Supprimer', path: `list/${list.id}/delete` },
						]}
					>
						<Settings size={20} />
					</Menu>
				</div>
			</li>
		{/each}
	</ul>

	{#if hasMore}
		<div class="mt-4 flex justify-center">
			<Button
				variant="outline"
				class="font-semibold"
				disabled={loadingMore}
				onclick={() => {
					void loadMore();
				}}
			>
				{#if loadingMore}
					<Spinner class="size-4" /> Chargement
				{:else}
					Charger plus
				{/if}
			</Button>
		</div>
	{/if}
{/if}
