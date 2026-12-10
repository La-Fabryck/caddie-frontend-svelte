<script lang="ts">
	import { Checkbox } from '#lib/components/ui/index.js';
	import type { Item } from '#lib/response/item.js';
	import { cn } from '#lib/utils.js';

	type Props = {
		item: Item;
		checked: boolean;
		struck?: boolean;
		onChange: (checked: boolean) => void;
	};

	let { item, checked, struck = false, onChange }: Props = $props();

	// bits-ui can report "indeterminate" (third state: neither fully checked nor unchecked), e.g. for
	// “select all” rows. This list row is strictly boolean, so we ignore it.
	function handleCheckedChange(v: boolean | 'indeterminate') {
		if (v === 'indeterminate') return;
		onChange(v);
	}
</script>

<li class="list-none border-b border-foreground/10 last:border-b-0">
	<label
		for={item.id}
		class="flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 py-3 hover:bg-foreground/5"
		aria-labelledby="label-{item.id}"
	>
		<Checkbox
			id={item.id}
			class="size-5 shrink-0 cursor-pointer border-green shadow-none focus-visible:border-green focus-visible:ring-green/40 data-[state=checked]:border-green data-[state=checked]:bg-green data-[state=checked]:text-background dark:bg-transparent dark:data-[state=checked]:border-green dark:data-[state=checked]:bg-green"
			{checked}
			onCheckedChange={handleCheckedChange}
			aria-labelledby="label-{item.id}"
		/>
		<span
			id="label-{item.id}"
			class={cn('text-base', struck && 'text-muted-foreground line-through')}
		>
			{item.name}
			{#if item.quantity > 1}
				<span class="font-semibold text-green"> ×{item.quantity}</span>
			{/if}
		</span>
	</label>
</li>
