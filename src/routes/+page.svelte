<script lang="ts">
	import { cn } from '$lib';
	import { getActiveProjects } from '$lib/config/projects';

	const projects = getActiveProjects();
</script>

<div class="mx-auto max-w-6xl px-4 py-16">
	<!-- Hero Section -->
	<header class="mb-16 text-center">
		<h1 class="mb-4 text-5xl font-bold text-gray-900">alb11747.com</h1>
		<p class="mx-auto max-w-2xl text-xl text-gray-600">
			A personal platform for projects, experiments, and tools. Built with SvelteKit, Convex, and
			modern web technologies.
		</p>
	</header>

	<!-- Projects Section -->
	<section class="mb-16">
		<h2 class="mb-8 text-center text-3xl font-semibold text-gray-800">Projects</h2>
		<div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
			{#each projects as project}
				<a
					href={project.path}
					class={cn(
						'group rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all',
						'hover:border-brand-500 hover:shadow-lg'
					)}
				>
					<div class="mb-3 flex items-center gap-3">
						<div
							class="flex h-10 w-10 items-center justify-center rounded-lg"
							style="background-color: {project.meta.color}20"
						>
							<span class="text-xl" style="color: {project.meta.color}">
								{#if project.meta.icon === 'gamepad'}
									🎮
								{:else if project.meta.icon === 'wrench'}
									🔧
								{:else}
									📦
								{/if}
							</span>
						</div>
						<div>
							<h3 class="font-semibold text-gray-900 group-hover:text-brand-600">
								{project.name}
							</h3>
							{#if project.meta.status !== 'active'}
								<span
									class="inline-block rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800"
								>
									{project.meta.status}
								</span>
							{/if}
						</div>
					</div>
					<p class="text-sm text-gray-600">{project.description}</p>
					<div class="mt-4 flex gap-2">
						{#if project.features.auth}
							<span class="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">Auth</span>
						{/if}
						{#if project.features.backgroundWorkers}
							<span class="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">Workers</span>
						{/if}
					</div>
				</a>
			{/each}

			<!-- Add New Project Card -->
			<div
				class="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 p-6 text-gray-400"
			>
				<span class="mb-2 text-4xl">+</span>
				<p class="text-sm">More projects coming soon</p>
			</div>
		</div>
	</section>

	<!-- Tech Stack Section -->
	<section class="text-center">
		<h2 class="mb-6 text-2xl font-semibold text-gray-800">Built With</h2>
		<div class="flex flex-wrap justify-center gap-4">
			{#each ['SvelteKit', 'Svelte 5', 'TypeScript', 'Tailwind CSS', 'Convex', 'BetterAuth', 'PostHog', 'Docker'] as tech}
				<span class="rounded-full bg-gray-100 px-4 py-2 text-sm text-gray-700">{tech}</span>
			{/each}
		</div>
	</section>
</div>
