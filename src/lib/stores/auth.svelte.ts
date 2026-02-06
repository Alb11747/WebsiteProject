import type { User, Session } from '$types';

// Auth state using Svelte 5 runes
let user = $state<User | null>(null);
let session = $state<Session | null>(null);
let isLoading = $state(true);

export function getAuthState() {
	return {
		get user() {
			return user;
		},
		get session() {
			return session;
		},
		get isLoading() {
			return isLoading;
		},
		get isAuthenticated() {
			return !!user && !!session;
		}
	};
}

export function setUser(newUser: User | null) {
	user = newUser;
}

export function setSession(newSession: Session | null) {
	session = newSession;
}

export function setLoading(loading: boolean) {
	isLoading = loading;
}

export function clearAuth() {
	user = null;
	session = null;
	isLoading = false;
}

export function initAuth(userData: User | null, sessionData: Session | null) {
	user = userData;
	session = sessionData;
	isLoading = false;
}
