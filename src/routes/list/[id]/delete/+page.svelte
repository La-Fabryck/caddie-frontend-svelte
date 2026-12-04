<script lang="ts">
	import type { PageProps } from './$types';
	import DeleteListForm from './delete-list-form.svelte';

	let { data }: PageProps = $props();
</script>

<div class="mx-auto my-5 max-w-2xl lg:mx-0">
	<h2 class="text-4xl font-semibold tracking-tight sm:text-5xl">Supprimer ma liste 😨</h2>
</div>
{#key data.list.id}
	<DeleteListForm list={data.list} />
{/key}
