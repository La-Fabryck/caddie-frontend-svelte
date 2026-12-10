<script lang="ts">
	import { cn } from '#lib/utils.js';
	import type { Snippet } from 'svelte';

	type Props = {
		title: string;
		description?: string;
		marker?: Snippet;
		actions?: Snippet;
		actionsClass?: string;
	};

	let { title, description, marker, actions, actionsClass }: Props = $props();
</script>

<header class="mb-8 flex flex-wrap items-end justify-between gap-4">
	<div class="min-w-0">
		<div class="flex items-center gap-3">
			<h1 class="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1>
			{#if marker}
				{@render marker()}
			{/if}
		</div>
		{#if description}
			<p class="mt-2 text-base text-muted-foreground">{description}</p>
		{/if}
	</div>
	{#if actions}
		<div class={cn('flex shrink-0 items-center gap-2', actionsClass)}>
			{@render actions()}
		</div>
	{/if}
</header>
