<script lang="ts">
	import { Button } from '#lib/components/ui/index.js';

	type Props = {
		message: string;
		onRetry?: () => void;
	};

	let { message, onRetry }: Props = $props();
</script>

<div
	class="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-destructive/10 px-4 py-3 ring-1 ring-destructive/30"
	role="alert"
>
	<p class="text-sm font-medium text-destructive">{message}</p>
	{#if onRetry != null}
		<Button type="button" variant="outline" onclick={onRetry}>Réessayer</Button>
	{/if}
</div>
