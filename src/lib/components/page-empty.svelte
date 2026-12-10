<script lang="ts">
	type Props = {
		message: string;
	};

	let { message }: Props = $props();
</script>

<p
	class="rounded-3xl border border-dashed border-foreground/15 bg-surface0/60 px-6 py-14 text-center text-base text-muted-foreground"
>
	{message}
</p>
