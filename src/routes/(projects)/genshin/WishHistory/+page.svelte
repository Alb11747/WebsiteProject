<script lang="ts">
	import type { VersionGroup } from './+page.server';

	let { data } = $props();

	let expandedVersions = $state<Set<string>>(new Set());
	let searchQuery = $state('');

	function toggleVersion(version: string) {
		const next = new Set(expandedVersions);
		if (next.has(version)) {
			next.delete(version);
		} else {
			next.add(version);
		}
		expandedVersions = next;
	}

	function expandAll() {
		expandedVersions = new Set(data.versions.map((v: VersionGroup) => v.version));
	}

	function collapseAll() {
		expandedVersions = new Set();
	}

	const filteredVersions: VersionGroup[] = $derived.by(() => {
		const versions = data.versions as VersionGroup[];
		if (!searchQuery.trim()) return versions;
		const q = searchQuery.toLowerCase();
		return versions
			.map((v) => ({
				...v,
				banners: v.banners.filter(
					(b) =>
						b.name.toLowerCase().includes(q) ||
						b.featured.some((f) => f.name.toLowerCase().includes(q))
				)
			}))
			.filter((v) => v.banners.length > 0);
	});

	function getRarityBadgeClass(rarity: number): string {
		if (rarity === 5) return 'bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/30';
		if (rarity === 4) return 'bg-purple-400/15 text-purple-400 ring-1 ring-purple-400/30';
		return 'bg-gray-400/15 text-gray-400 ring-1 ring-gray-400/30';
	}

	function getBannerTypeLabel(name: string): { label: string; className: string } {
		const lower = name.toLowerCase();
		if (lower.includes('epitome invocation')) {
			return { label: 'Weapon', className: 'bg-blue-500/15 text-blue-400' };
		}
		if (lower.includes('wanderlust') || lower.includes("beginners'")) {
			return { label: 'Permanent', className: 'bg-gray-500/15 text-gray-400' };
		}
		if (lower.includes('chronicled')) {
			return { label: 'Chronicled', className: 'bg-emerald-500/15 text-emerald-400' };
		}
		return { label: 'Character', className: 'bg-amber-500/15 text-amber-400' };
	}
</script>

{#if data.error}
	<div class="rounded-lg border border-red-800 bg-red-950/50 px-4 py-3 text-sm text-red-400">
		{data.error}
	</div>
{:else}
	<!-- Controls -->
	<div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		<div class="flex items-center gap-2">
			<input
				type="text"
				placeholder="Search banners or characters..."
				bind:value={searchQuery}
				class="w-64 rounded-md border border-gray-700 bg-gray-800 px-3 py-1.5 text-sm text-gray-200 placeholder-gray-500 outline-none transition-colors focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30"
			/>
		</div>
		<div class="flex items-center gap-2 text-sm">
			<span class="text-gray-500">{filteredVersions.length} versions</span>
			<button
				onclick={expandAll}
				class="rounded px-2 py-1 text-gray-400 transition-colors hover:bg-gray-800 hover:text-gray-200"
			>
				Expand all
			</button>
			<button
				onclick={collapseAll}
				class="rounded px-2 py-1 text-gray-400 transition-colors hover:bg-gray-800 hover:text-gray-200"
			>
				Collapse all
			</button>
		</div>
	</div>

	<!-- Version groups - newest first -->
	<div class="space-y-2">
		{#each filteredVersions.toReversed() as group (group.version)}
			{@const isExpanded = expandedVersions.has(group.version)}
			<div class="overflow-hidden rounded-lg border border-gray-800 bg-gray-900/50">
				<button
					onclick={() => toggleVersion(group.version)}
					class="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-gray-800/50"
				>
					<div class="flex items-center gap-3">
						<span
							class="text-xs text-gray-600 transition-transform {isExpanded ? 'rotate-90' : ''}"
						>
							&#9654;
						</span>
						<span class="font-medium text-gray-200">{group.version}</span>
						<span class="text-xs text-gray-600"
							>{group.banners.length} banner{group.banners.length !== 1 ? 's' : ''}</span
						>
					</div>
				</button>

				{#if isExpanded}
					<div class="border-t border-gray-800">
						<table class="w-full text-sm">
							<thead>
								<tr class="border-b border-gray-800 text-xs uppercase tracking-wider text-gray-500">
									<th class="px-4 py-2 text-left font-medium">Banner</th>
									<th class="px-4 py-2 text-left font-medium">Featured</th>
									<th class="hidden px-4 py-2 text-left font-medium sm:table-cell">Duration</th>
								</tr>
							</thead>
							<tbody>
								{#each group.banners as banner, i}
									<tr
										class="border-b border-gray-800/50 last:border-b-0 {i % 2 === 0
											? 'bg-gray-900/30'
											: ''}"
									>
										<td class="px-4 py-3 align-top">
											<div class="flex flex-col gap-1">
												<span class="text-gray-200">{banner.name}</span>
												<span
													class="inline-flex w-fit rounded-full px-2 py-0.5 text-xs {getBannerTypeLabel(
														banner.name
													).className}"
												>
													{getBannerTypeLabel(banner.name).label}
												</span>
											</div>
										</td>
										<td class="px-4 py-3 align-top">
											{#if banner.featured.length === 0}
												<span class="text-gray-600">N/A</span>
											{:else}
												<div class="flex flex-wrap gap-1.5">
													{#each banner.featured as item}
														<span
															class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs {getRarityBadgeClass(
																item.rarity
															)}"
														>
															<span class="opacity-70"
																>{item.rarity === 5 ? '&#9733;' : '&#9733;'}</span
															>
															{item.name}
														</span>
													{/each}
												</div>
											{/if}
										</td>
										<td class="hidden px-4 py-3 align-top text-xs text-gray-500 sm:table-cell">
											{banner.duration}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</div>
		{/each}
	</div>
{/if}
