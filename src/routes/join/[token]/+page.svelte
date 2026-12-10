<script lang="ts">
	import PageHeader from '#lib/components/page-header.svelte';
	import {
		Button,
		FormControl,
		FormDescription,
		FormElementField,
		FormFieldErrors,
		FormLabel,
		Input,
		Spinner,
	} from '#lib/components/ui/index.js';
	import { mutateData } from '#lib/fetch/index.js';
	import { backendErrorsToFormErrors, type BackendFormErrors } from '#lib/helpers/form-errors.js';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import { buildApiUrl } from '#lib/helpers/url.js';
	import { subscriberErrorMessages } from '#lib/messages/subscriber.js';
	import type { Subscriber } from '#lib/response/subscriber.js';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { superForm } from 'sveltekit-superforms';

	type JoinFormData = { name: string };

	const form = superForm({ name: '' } satisfies JoinFormData, {
		SPA: true,
		validators: false,
	});

	const { form: formData, errors } = form;

	let submitting = $state(false);

	async function handleSubmit() {
		submitting = true;
		const token = page.params.token ?? '';
		const result = await mutateData<
			Subscriber,
			BackendFormErrors<JoinFormData & { token: string }>
		>({
			fetch,
			url: buildApiUrl(page.url.origin, 'subscribers/join').toString(),
			method: 'POST',
			body: { token, name: $formData.name },
		});
		submitting = false;

		if (result.error == null && result.data?.listId != null) {
			goto(resolve(`list/${result.data.listId}`), { replace: true });
			return;
		}

		if (result.status === 404) {
			errors.set({
				_errors: [subscriberErrorMessages.SHARE_LINK_INVALID],
			});
			return;
		}

		if (result.error != null) {
			const formErrors = backendErrorsToFormErrors(result.error, subscriberErrorMessages);
			// token is not a visible input; surface those messages as form-level errors
			if (formErrors.token != null) {
				formErrors._errors = [...(formErrors._errors ?? []), ...formErrors.token];
				delete formErrors.token;
			}
			errors.set(formErrors);
		}
	}
</script>

<svelte:head>
	<title>{pageTitle('Rejoindre une liste')}</title>
</svelte:head>

<PageHeader title="Rejoindre une liste" />

<form
	method="POST"
	class="space-y-8"
	onsubmit={(e) => {
		e.preventDefault();
		void handleSubmit();
	}}
>
	{#if ($errors._errors?.length ?? 0) > 0}
		<ul class="text-sm font-medium text-destructive">
			{#each $errors._errors ?? [] as msg (msg)}
				<li>{msg}</li>
			{/each}
		</ul>
	{/if}

	<FormElementField {form} name="name">
		{#snippet children(_)}
			<FormControl>
				{#snippet children({ props: controlProps })}
					<FormLabel>Ton surnom</FormLabel>
					<Input
						{...controlProps}
						placeholder="Ton surnom que tout le monde verra"
						bind:value={$formData.name}
					/>
				{/snippet}
			</FormControl>
			<FormDescription>Donne toi un surnom rigolo 🌶️</FormDescription>
			<FormFieldErrors />
		{/snippet}
	</FormElementField>

	<Button class="font-semibold" type="submit" disabled={submitting}>
		{#if submitting}
			<Spinner class="size-4" /> Attendez
		{:else}
			Rejoindre
		{/if}
	</Button>
</form>
