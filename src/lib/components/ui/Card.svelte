<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		variant?: 'default' | 'bordered' | 'elevated';
		padding?: 'none' | 'sm' | 'md' | 'lg';
	}

	let {
		variant = 'default',
		padding = 'md',
		class: className,
		children,
		...restProps
	}: Props = $props();

	const variants = {
		default: 'bg-white',
		bordered: 'bg-white border border-gray-200',
		elevated: 'bg-white shadow-lg'
	};

	const paddings = {
		none: '',
		sm: 'p-3',
		md: 'p-4',
		lg: 'p-6'
	};
</script>

<div class={cn('rounded-lg', variants[variant], paddings[padding], className)} {...restProps}>
	{@render children?.()}
</div>
