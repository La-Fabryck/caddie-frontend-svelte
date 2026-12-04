<script lang="ts">
	import {
		Button,
		Checkbox,
		FormControl,
		FormDescription,
		FormElementField,
		FormFieldErrors,
		FormLabel,
		Input,
		Spinner,
	} from '#lib/components/ui/index.js';
	import { mutateData } from '#lib/fetch/index.js';
	import { backendErrorsToFormErrors } from '#lib/helpers/form-errors.js';
	import { buildApiUrl } from '#lib/helpers/url.js';
	import { itemErrorMessages } from '#lib/messages/item.js';
	import type { ItemType } from '#lib/response/item-type.js';
	import type { Item } from '#lib/response/item.js';
	import { goto, invalidate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { superForm } from 'sveltekit-superforms';
	import ItemTypeCombobox from '../../item-type-combobox.svelte';

	type EditItemFormData = Pick<Item, 'name' | 'isInCart' | 'quantity' | 'itemTypeId'>;
	type Props = { item: Item; itemTypes: ItemType[] };

	let { item, itemTypes }: Props = $props();

	/** Closure over item so Svelte tracks it; superForm calls this to get initial data. */
	const getInitialFormState = () =>
		({
			name: item.name,
			quantity: item.quantity,
			isInCart: item.isInCart,
			itemTypeId: item.itemTypeId,
		}) satisfies EditItemFormData;

	const form = superForm(getInitialFormState(), { SPA: true, validators: false });
	const { form: formData, errors } = form;

	let submitting = $state(false);

	async function handleSubmit() {
		submitting = true;
		const url = buildApiUrl(page.url.origin, `list/${item.listId}/items/${item.id}`);
		const result = await mutateData<Item, Record<string, { message: string }[]>>({
			fetch,
			url: url.toString(),
			method: 'PATCH',
			body: $formData,
		});
		submitting = false;

		if (result.error == null && result.data != null) {
			await invalidate(`app:list-items:${item.listId}`);
			goto(resolve(`list/${item.listId}`), { replace: true });
		} else if (result.error != null) {
			const formErrors = backendErrorsToFormErrors(result.error, itemErrorMessages);
			errors.set(formErrors);
		}
	}
</script>

<form
	method="POST"
	class="space-y-8"
	onsubmit={(e) => {
		e.preventDefault();
		handleSubmit();
	}}
>
	<FormElementField {form} name="name">
		{#snippet children(_)}
			<FormControl>
				{#snippet children({ props: controlProps })}
					<FormLabel>Nom de l'article</FormLabel>
					<Input {...controlProps} placeholder="🍔 ou 🍫" bind:value={$formData.name} />
				{/snippet}
			</FormControl>
			<FormDescription>Bravo on a fait une faute 🤦</FormDescription>
			<FormFieldErrors />
		{/snippet}
	</FormElementField>

	<FormElementField {form} name="quantity">
		{#snippet children(_)}
			<FormControl>
				{#snippet children({ props: controlProps })}
					<FormLabel>Quantité</FormLabel>
					<Input
						{...controlProps}
						type="number"
						min={1}
						step={1}
						placeholder="1"
						bind:value={$formData.quantity}
					/>
				{/snippet}
			</FormControl>
			<FormDescription>Garde une quantité pour ton article fieu !</FormDescription>
			<FormFieldErrors />
		{/snippet}
	</FormElementField>

	<FormElementField {form} name="itemTypeId">
		{#snippet children(_)}
			<FormControl>
				{#snippet children(_)}
					<FormLabel>Type</FormLabel>
					<ItemTypeCombobox {itemTypes} bind:selectedItemTypeId={$formData.itemTypeId} />
				{/snippet}
			</FormControl>
			<FormDescription>Optionnel: choisis ou crée un type d'article.</FormDescription>
			<FormFieldErrors />
		{/snippet}
	</FormElementField>

	<FormElementField {form} name="isInCart">
		{#snippet children(_)}
			<div class="flex flex-row items-start space-y-0 space-x-3 rounded-md border p-4 shadow">
				<FormControl>
					{#snippet children({ props: controlProps })}
						<Checkbox bind:checked={$formData.isInCart} {...controlProps} />
						<div class="space-y-1 leading-none">
							<FormLabel>Dans le panier 🛒 ?</FormLabel>
							<FormDescription>As-tu déjà pris l'article ?</FormDescription>
						</div>
					{/snippet}
				</FormControl>
			</div>
			<FormFieldErrors />
		{/snippet}
	</FormElementField>

	<Button class="font-semibold" type="submit" disabled={submitting}>
		{#if submitting}
			<Spinner class="size-4" /> Attendez
		{:else}
			Modifier
		{/if}
	</Button>
</form>
