import type { ProjectConfig } from '$types';

export const projectRegistry: Record<string, ProjectConfig> = {
	'games/fun-game': {
		id: 'games/fun-game',
		name: 'Fun Game',
		description: 'Character database with automated scraping',
		path: '/games/fun-game',
		dbPrefix: 'games_funGame_',
		features: {
			auth: true,
			analytics: true,
			backgroundWorkers: true
		},
		worker: {
			enabled: true,
			dockerService: 'worker-games-fun-game',
			healthEndpoint: '/api/workers/games/fun-game/health'
		},
		meta: {
			icon: 'gamepad',
			color: '#6366f1',
			status: 'active'
		}
	},
	'genshin/WishHistory': {
		id: 'genshin/WishHistory',
		name: 'Wish History',
		description: 'Genshin Impact wish banner history tracker',
		path: '/genshin/WishHistory',
		dbPrefix: 'genshin_wishHistory_',
		features: {
			auth: false,
			analytics: true,
			backgroundWorkers: false
		},
		meta: {
			color: '#c4a44e',
			status: 'active'
		}
	}
};

export function getProjectConfig(projectId: string): ProjectConfig | undefined {
	return projectRegistry[projectId];
}

export function getProjectByPath(path: string): ProjectConfig | undefined {
	return Object.values(projectRegistry).find((p) => path.startsWith(p.path));
}

export function getAllProjects(): ProjectConfig[] {
	return Object.values(projectRegistry);
}

export function getActiveProjects(): ProjectConfig[] {
	return Object.values(projectRegistry).filter((p) => p.meta.status === 'active');
}
