<script lang="ts">
	import { setProjectContext } from '$lib/stores/project-context.svelte';

	let { children, data } = $props();

	// Set project context for all child components
	setProjectContext({
		projectId: 'games/fun-game',
		dbPrefix: 'games_funGame_',
		workerEndpoint: '/api/workers/games/fun-game',
		features: {
			analytics: true,
			backgroundWorkers: true
		}
	});
</script>

<div class="games-fun-game-layout">
	<header class="border-b border-indigo-100 bg-indigo-50 px-4 py-4">
		<div class="mx-auto max-w-6xl">
			<div class="flex items-center gap-3">
				<span class="text-2xl">🎮</span>
				<div>
					<h1 class="text-xl font-bold text-indigo-900">Fun Game</h1>
					<p class="text-sm text-indigo-600">Character database with automated scraping</p>
				</div>
			</div>
			<nav class="mt-4 flex gap-4">
				<a
					href="/games/fun-game"
					class="text-sm text-indigo-700 hover:text-indigo-900 hover:underline"
				>
					Home
				</a>
				<a
					href="/games/fun-game/characters"
					class="text-sm text-indigo-700 hover:text-indigo-900 hover:underline"
				>
					Characters
				</a>
				{#if data.user}
					<a
						href="/games/fun-game/admin/scraper"
						class="text-sm text-indigo-700 hover:text-indigo-900 hover:underline"
					>
						Admin
					</a>
				{/if}
			</nav>
		</div>
	</header>

	<main class="mx-auto max-w-6xl px-4 py-8">
		{@render children()}
	</main>
</div>
