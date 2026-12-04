<script lang="ts">
	import { Button } from '#lib/components/ui/index.js';

	type Props = {
		message: string;
		onRetry?: () => void;
	};

	let { message, onRetry }: Props = $props();
</script>

<div class="space-y-3" role="alert">
	<p class="text-destructive">{message}</p>
	{#if onRetry != null}
		<Button type="button" variant="outline" onclick={onRetry}>Réessayer</Button>
	{/if}
</div>
