// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces

import type { User, Session } from '$lib/types';

declare global {
	namespace App {
		interface Error {
			message: string;
			code?: string;
		}
		interface Locals {
			user: User | null;
			session: Session | null;
		}
		interface PageData {
			user?: User | null;
			session?: Session | null;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
