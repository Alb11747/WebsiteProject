<script lang="ts">
	let { children } = $props();
</script>

<svelte:head>
	<title>Wish History | alb11747.com</title>
	<meta name="description" content="Genshin Impact wish banner history" />
</svelte:head>

<div class="min-h-screen bg-gray-950 text-gray-100">
	<header class="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm">
		<div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
			<div class="flex items-center gap-3">
				<a href="/" class="text-sm text-gray-500 transition-colors hover:text-gray-300"
					>&larr; Home</a
				>
				<span class="text-gray-700">|</span>
				<h1 class="text-lg font-semibold tracking-tight text-amber-400">Wish History</h1>
			</div>
			<span class="text-xs text-gray-600">Genshin Impact</span>
		</div>
	</header>

	<main class="mx-auto max-w-7xl px-4 py-6 sm:px-6">
		{@render children()}
	</main>
</div>
