<script lang="ts">
	type Props = {
		message: string;
	};

	let { message }: Props = $props();
</script>

<p>{message}</p>
