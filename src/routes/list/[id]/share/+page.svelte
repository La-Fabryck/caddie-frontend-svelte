<script lang="ts">
	import PageHeader from '#lib/components/page-header.svelte';
	import { Button, Spinner } from '#lib/components/ui/index.js';
	import { mutateData } from '#lib/fetch/index.js';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import { buildApiUrl } from '#lib/helpers/url.js';
	import { subscriberErrorMessages } from '#lib/messages/subscriber.js';
	import type { ShareLink } from '#lib/response/share-link.js';
	import { page } from '$app/state';
	import { toast } from 'svelte-sonner';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let creating = $state(false);
	let shareLink = $state<ShareLink | null>(null);
	let copied = $state(false);

	const joinUrl = $derived(
		shareLink == null ? null : `${page.url.origin}/join/${shareLink.token}`,
	);

	async function createShareLink(listId: string) {
		creating = true;
		copied = false;

		const result = await mutateData<ShareLink>({
			fetch,
			url: buildApiUrl(page.url.origin, `list/${listId}/share-links`).toString(),
			method: 'POST',
			body: null,
		});

		creating = false;

		if (result.data != null) {
			shareLink = result.data;
			return;
		}

		toast.error(
			result.status === 404
				? subscriberErrorMessages.SHARE_LINK_INVALID
				: subscriberErrorMessages.REQUEST_FAILED,
		);
	}

	async function copyJoinUrl() {
		if (joinUrl == null) {
			return;
		}

		await navigator.clipboard.writeText(joinUrl);
		copied = true;
	}
</script>

<svelte:head>
	<title>{pageTitle('Partager', data.list.title)}</title>
</svelte:head>

<PageHeader title="Partager la liste" description={data.list.title} />

{#if shareLink == null}
	<div class="space-y-4">
		<p>Crée un lien pour inviter quelqu’un à rejoindre cette liste.</p>
		<Button
			class="font-semibold"
			disabled={creating}
			onclick={() => {
				void createShareLink(data.list.id);
			}}
		>
			{#if creating}
				<Spinner class="size-4" /> Attendez
			{:else}
				Créer un lien
			{/if}
		</Button>
	</div>
{:else}
	<div class="space-y-4">
		<p>Partage ce lien avec la personne à inviter :</p>
		<code class="block rounded-md bg-surface0 p-3 text-sm break-all">{joinUrl}</code>
		<div class="flex flex-wrap gap-3">
			<Button
				class="font-semibold"
				onclick={() => {
					void copyJoinUrl();
				}}
			>
				{copied ? 'Copié !' : 'Copier le lien'}
			</Button>
			<Button
				variant="outline"
				class="font-semibold"
				disabled={creating}
				onclick={() => {
					void createShareLink(data.list.id);
				}}
			>
				{#if creating}
					<Spinner class="size-4" /> Attendez
				{:else}
					Créer un nouveau lien
				{/if}
			</Button>
		</div>
	</div>
{/if}
