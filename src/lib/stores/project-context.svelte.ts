import { getContext, setContext } from 'svelte';

const PROJECT_CONTEXT_KEY = Symbol('project-context');

export interface ProjectContext {
	projectId: string;
	dbPrefix: string;
	workerEndpoint?: string;
	features?: {
		analytics?: boolean;
		backgroundWorkers?: boolean;
	};
}

let currentContext = $state<ProjectContext | null>(null);

export function setProjectContext(context: ProjectContext) {
	currentContext = context;
	setContext(PROJECT_CONTEXT_KEY, context);
}

export function getProjectContext(): ProjectContext | null {
	// Try Svelte context first (for component tree)
	try {
		const svelteContext = getContext<ProjectContext>(PROJECT_CONTEXT_KEY);
		if (svelteContext) return svelteContext;
	} catch {
		// Not in component context
	}

	// Fall back to module state
	return currentContext;
}

export function useProjectContext() {
	return {
		get context() {
			return currentContext;
		},
		get projectId() {
			return currentContext?.projectId ?? null;
		},
		get dbPrefix() {
			return currentContext?.dbPrefix ?? '';
		}
	};
}

export function clearProjectContext() {
	currentContext = null;
}
