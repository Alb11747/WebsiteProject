<script lang="ts">
	let { data } = $props();
</script>

<div>
	<h2 class="mb-6 text-2xl font-bold text-gray-900">Welcome to Fun Game</h2>

	<div class="grid gap-6 md:grid-cols-2">
		<div class="rounded-lg border border-gray-200 bg-white p-6">
			<h3 class="mb-2 font-semibold text-gray-800">Characters Database</h3>
			<p class="mb-4 text-gray-600">
				Browse and manage game characters with stats and scraped data from the web.
			</p>
			<a
				href="/games/fun-game/characters"
				class="inline-block rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
			>
				View Characters
			</a>
		</div>

		<div class="rounded-lg border border-gray-200 bg-white p-6">
			<h3 class="mb-2 font-semibold text-gray-800">Background Workers</h3>
			<p class="mb-4 text-gray-600">
				This project has background workers that continuously scrape and update character data.
			</p>
			<span class="inline-flex items-center gap-2 text-sm text-green-600">
				<span class="h-2 w-2 rounded-full bg-green-500"></span>
				Worker Active
			</span>
		</div>
	</div>

	{#if data.user}
		<div class="mt-8 rounded-lg border border-blue-200 bg-blue-50 p-4">
			<p class="text-sm text-blue-800">
				Welcome back, <strong>{data.user.name || data.user.email}</strong>! You have access to admin
				features.
			</p>
		</div>
	{:else}
		<div class="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-4">
			<p class="text-sm text-gray-600">
				<a href="/login" class="text-indigo-600 hover:underline">Sign in</a> to access admin features.
			</p>
		</div>
	{/if}
</div>
