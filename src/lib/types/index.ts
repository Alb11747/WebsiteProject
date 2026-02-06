// User types - compatible with BetterAuth
export interface User {
	id: string;
	email: string;
	name: string;
	image?: string | null;
	emailVerified: boolean;
	createdAt: Date;
	updatedAt: Date;
}

// Session types - compatible with BetterAuth
export interface Session {
	id: string;
	userId: string;
	token: string;
	expiresAt: Date;
	ipAddress?: string | null;
	userAgent?: string | null;
	createdAt: Date;
	updatedAt: Date;
}

// Project types
export interface ProjectConfig {
	id: string;
	name: string;
	description: string;
	path: string;
	dbPrefix: string;
	features: {
		auth: boolean;
		analytics: boolean;
		backgroundWorkers: boolean;
	};
	worker?: {
		enabled: boolean;
		dockerService: string;
		healthEndpoint: string;
	};
	meta: {
		icon?: string;
		color?: string;
		status: 'active' | 'beta' | 'maintenance' | 'archived';
	};
}

// API Response types
export interface ApiResponse<T = unknown> {
	success: boolean;
	data?: T;
	error?: string;
}

// Page data types
export interface PageData {
	user: User | null;
	session: Session | null;
}

// Character types (for games/fun-game)
export interface Character {
	id: string;
	name: string;
	slug: string;
	description?: string;
	stats: {
		health: number;
		attack: number;
		defense: number;
	};
	imageUrl?: string;
	scrapedData?: unknown;
	lastScrapedAt?: number;
	createdAt: number;
	updatedAt: number;
}

// Scraper job types
export interface ScraperJob {
	id: string;
	status: 'pending' | 'running' | 'completed' | 'failed';
	targetUrl: string;
	result?: unknown;
	error?: string;
	startedAt?: number;
	completedAt?: number;
	createdAt: number;
}
