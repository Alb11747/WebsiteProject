<script lang="ts">
	import type { PageData } from './$types';

	let { data } = $props<{ data: PageData }>();

	// Placeholder - will be loaded from Convex
	const character = {
		name: data.name || 'Unknown',
		slug: data.name || 'unknown',
		description: 'A character from the game.',
		stats: { health: 100, attack: 50, defense: 30 },
		lastScrapedAt: Date.now()
	};
</script>

<div>
	<a
		href="/games/fun-game/characters"
		class="mb-4 inline-block text-sm text-indigo-600 hover:underline"
	>
		← Back to Characters
	</a>

	<div class="rounded-lg border border-gray-200 bg-white p-6">
		<h2 class="mb-2 text-2xl font-bold text-gray-900">{character.name}</h2>
		<p class="mb-6 text-gray-600">{character.description}</p>

		<div class="mb-6">
			<h3 class="mb-3 font-semibold text-gray-800">Stats</h3>
			<div class="grid grid-cols-3 gap-4">
				<div class="rounded-lg bg-red-50 p-4 text-center">
					<div class="text-2xl font-bold text-red-600">{character.stats.health}</div>
					<div class="text-sm text-red-700">Health</div>
				</div>
				<div class="rounded-lg bg-orange-50 p-4 text-center">
					<div class="text-2xl font-bold text-orange-600">{character.stats.attack}</div>
					<div class="text-sm text-orange-700">Attack</div>
				</div>
				<div class="rounded-lg bg-blue-50 p-4 text-center">
					<div class="text-2xl font-bold text-blue-600">{character.stats.defense}</div>
					<div class="text-sm text-blue-700">Defense</div>
				</div>
			</div>
		</div>

		<div class="border-t border-gray-200 pt-4 text-sm text-gray-500">
			Last updated: {new Date(character.lastScrapedAt).toLocaleString()}
		</div>
	</div>
</div>
