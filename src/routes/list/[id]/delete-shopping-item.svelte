<script lang="ts">
	import { deleteData } from '#lib/fetch/index.js';
	import { buildApiUrl } from '#lib/helpers/url.js';
	import type { Item } from '#lib/response/item.js';
	import { page } from '$app/state';
	import ItemCheckbox from './item-checkbox.svelte';

	export type ItemToDeleteTuple = [string, (signal?: AbortSignal) => Promise<boolean>];

	type Props = {
		item: Item;
		itemsToDelete: ItemToDeleteTuple[];
		onItemsToDeleteChange: (items: ItemToDeleteTuple[]) => void;
	};

	let { item, itemsToDelete, onItemsToDeleteChange }: Props = $props();

	async function doDelete(signal?: AbortSignal) {
		const url = buildApiUrl(page.url.origin, `list/${item.listId}/items/${item.id}`);
		const result = await deleteData({ fetch, url: url.toString(), signal });
		return result.error == null;
	}

	const isChecked = $derived(itemsToDelete.some(([id]) => id === item.id));

	function handleChange(checked: boolean) {
		if (checked) {
			onItemsToDeleteChange([...itemsToDelete, [item.id, doDelete]]);
		} else {
			onItemsToDeleteChange(itemsToDelete.filter(([id]) => id !== item.id));
		}
	}
</script>

<ItemCheckbox {item} checked={isChecked} onChange={handleChange} />
