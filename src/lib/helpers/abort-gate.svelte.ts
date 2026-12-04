/**
 * One in-flight request slot: `next()` aborts the previous signal, and destroy aborts the current one.
 * Call during component setup so the cleanup `$effect` attaches to that component.
 */
export function abortGate() {
	let controller: AbortController | null = null;

	$effect(() => {
		return () => {
			controller?.abort();
		};
	});

	return {
		next(): AbortSignal {
			controller?.abort();
			controller = new AbortController();
			return controller.signal;
		},
	};
}
