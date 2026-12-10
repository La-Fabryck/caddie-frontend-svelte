<script lang="ts">
	import { Button } from '#lib/components/ui/index.js';
	import { cn } from '#lib/utils.js';
	import { SquareCheckBig, SquarePen, Trash } from '@lucide/svelte';

	export type Action = 'selection' | 'edition' | 'deletion';

	type Props = {
		action: Action;
		onActionChange: (value: Action) => void;
	};

	let { action, onActionChange }: Props = $props();

	const baseClass = 'h-10 min-w-0 flex-1 rounded-full border-0 shadow-none';
</script>

<div
	class="flex w-full items-center gap-1 rounded-full bg-surface0 p-1 ring-1 ring-foreground/10"
	role="group"
	aria-label="Mode"
>
	<Button
		variant="ghost"
		size="lg"
		class={cn(
			baseClass,
			action === 'selection' && 'bg-green text-background hover:bg-green/90',
		)}
		aria-pressed={action === 'selection'}
		aria-label="selection"
		onclick={() => onActionChange('selection')}
	>
		<SquareCheckBig />
		Cocher
	</Button>
	<Button
		variant="ghost"
		size="lg"
		class={cn(baseClass, action === 'edition' && 'bg-green text-background hover:bg-green/90')}
		aria-pressed={action === 'edition'}
		aria-label="edition"
		onclick={() => onActionChange('edition')}
	>
		<SquarePen />
		Éditer
	</Button>
	<Button
		variant="ghost"
		size="lg"
		class={cn(
			baseClass,
			action === 'deletion' && 'bg-destructive text-background hover:bg-destructive/90',
		)}
		aria-pressed={action === 'deletion'}
		aria-label="deletion"
		onclick={() => onActionChange('deletion')}
	>
		<Trash />
		Retirer
	</Button>
</div>
