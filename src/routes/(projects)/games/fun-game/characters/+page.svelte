<script lang="ts">
	let { data } = $props();

	// Placeholder characters until Convex is connected
	const characters = [
		{
			name: 'John',
			slug: 'john',
			description: 'A brave warrior',
			stats: { health: 100, attack: 50, defense: 30 }
		},
		{
			name: 'Alice',
			slug: 'alice',
			description: 'A skilled mage',
			stats: { health: 70, attack: 80, defense: 20 }
		},
		{
			name: 'Bob',
			slug: 'bob',
			description: 'A sturdy tank',
			stats: { health: 150, attack: 30, defense: 60 }
		}
	];
</script>

<div>
	<div class="mb-6 flex items-center justify-between">
		<h2 class="text-2xl font-bold text-gray-900">Characters</h2>
		{#if data.user}
			<button class="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700">
				Add Character
			</button>
		{/if}
	</div>

	<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
		{#each characters as character}
			<a
				href="/games/fun-game/characters/{character.slug}"
				class="block rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md"
			>
				<h3 class="mb-1 font-semibold text-gray-900">{character.name}</h3>
				<p class="mb-3 text-sm text-gray-600">{character.description}</p>
				<div class="flex gap-3 text-xs">
					<span class="rounded bg-red-100 px-2 py-1 text-red-700">
						HP: {character.stats.health}
					</span>
					<span class="rounded bg-orange-100 px-2 py-1 text-orange-700">
						ATK: {character.stats.attack}
					</span>
					<span class="rounded bg-blue-100 px-2 py-1 text-blue-700">
						DEF: {character.stats.defense}
					</span>
				</div>
			</a>
		{/each}
	</div>
</div>
