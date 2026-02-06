<script lang="ts">
	let { children, data } = $props();
</script>

<div class="min-h-screen bg-white">
	<nav class="border-b border-gray-200 bg-white px-4 py-3">
		<div class="mx-auto flex max-w-6xl items-center justify-between">
			<a href="/" class="text-sm text-gray-600 hover:text-gray-900">← Back to Home</a>
			<span class="text-sm text-gray-500">Projects</span>
		</div>
	</nav>
	{@render children()}
</div>
