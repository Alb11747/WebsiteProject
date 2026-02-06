<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';

	let { children, data } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>alb11747.com</title>
	<meta name="description" content="Personal platform for projects and experiments" />
</svelte:head>

<div class="min-h-screen bg-gray-50">
	{@render children()}
</div>
