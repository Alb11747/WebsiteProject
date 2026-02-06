# alb11747.com Platform - LLM Documentation

This document provides context for AI assistants working with this codebase.

## Project Overview

**alb11747.com** is a personal platform built with SvelteKit 5 that supports multiple independent sub-projects. Each sub-project can have its own:

- Routes and layouts
- Database tables (with prefixes)
- Background workers
- Configuration

## Tech Stack

- **Frontend**: Svelte 5, SvelteKit, TypeScript, Tailwind CSS
- **Backend**: Convex (reactive database)
- **Auth**: BetterAuth (email/password + OAuth)
- **Analytics**: PostHog
- **Runtime**: Bun
- **Containerization**: Docker Compose

## Project Structure

```
/
├── convex/                    # Convex backend
│   ├── schema.ts             # Root schema (imports all project schemas)
│   ├── shared/               # Shared Convex functions
│   └── projects/             # Per-project Convex modules
│       └── games/funGame/    # Example: games/fun-game project
│
├── workers/                   # Background workers
│   ├── shared/               # Shared worker utilities
│   └── projects/             # Per-project workers
│
├── src/
│   ├── lib/
│   │   ├── components/       # Shared UI components
│   │   ├── server/           # Server-only code (auth, convex client)
│   │   ├── stores/           # Svelte 5 runes/stores
│   │   ├── utils/            # Utility functions
│   │   ├── types/            # TypeScript types
│   │   └── config/           # Configuration (project registry)
│   │
│   └── routes/
│       ├── (auth)/           # Auth routes (login, register)
│       ├── (projects)/       # Sub-project routes
│       │   └── games/
│       │       └── fun-game/ # Example sub-project
│       └── api/              # API endpoints
│
└── docker/                    # Docker configuration
```

## Key Patterns

### 1. Sub-Project Architecture

Sub-projects are organized under `src/routes/(projects)/`. Each sub-project:

- Has its own layout at `+layout.svelte`
- Sets project context using `setProjectContext()`
- Can have project-specific components in `_components/` (underscore prevents routing)
- Can have project-specific utilities in `_lib/`

### 2. Database Prefixing

Each project uses prefixed table names in Convex:

- Shared tables: `users`, `sessions`, `accounts`
- Project tables: `games_funGame_characters`, `games_funGame_scraperJobs`

Define project tables in `convex/projects/{namespace}/{project}/schema.ts`:

```typescript
const PREFIX = 'games_funGame_';
export const gamesFunGameTables = {
  [`${PREFIX}characters`]: defineTable({...}),
};
```

### 3. Project Context

Set project context in the sub-project layout:

```typescript
setProjectContext({
	projectId: 'games/fun-game',
	dbPrefix: 'games_funGame_',
	workerEndpoint: '/api/workers/games/fun-game'
});
```

Access it anywhere with `getProjectContext()` or `useProjectContext()`.

### 4. Background Workers

Each project can have its own Docker container for background work:

- Define worker in `workers/projects/{namespace}/{project}/`
- Configure container in `docker/docker-compose.yml`
- Worker communicates with Convex via HTTP client

## Adding a New Sub-Project

1. **Create routes**: `src/routes/(projects)/{namespace}/{project}/`
2. **Create Convex schema**: `convex/projects/{namespace}/{project}/schema.ts`
3. **Add to root schema**: Import and spread in `convex/schema.ts`
4. **Register project**: Add to `src/lib/config/projects.ts`
5. **Optional worker**: Create `workers/projects/{namespace}/{project}/`
6. **Optional Docker**: Add service to `docker/docker-compose.yml`

## Common Commands

```bash
# Development
bun run dev              # Start SvelteKit dev server
bun run dev:convex       # Start Convex dev server
bun run dev:all          # Start both concurrently

# Code quality
bun run lint             # Run ESLint + Prettier check
bun run format           # Auto-format with Prettier
bun run check            # TypeScript type checking

# Docker
bun run docker:dev       # Start dev containers
bun run docker:build     # Build production images
bun run docker:prod      # Start production containers
```

## Environment Variables

Copy `.env.example` to `.env` and fill in:

- `CONVEX_URL`: Your Convex deployment URL
- `BETTER_AUTH_SECRET`: Random secret for auth
- OAuth credentials for Google, GitHub, Discord, Twitter
- `PUBLIC_POSTHOG_KEY`: PostHog project API key

## File Naming Conventions

- Routes: `+page.svelte`, `+layout.svelte`, `+server.ts`
- Server-only: `+page.server.ts`, `+layout.server.ts`
- Svelte 5 stores: `*.svelte.ts` (for runes)
- Project-local code: `_components/`, `_lib/` (underscore prefix)

## Svelte 5 Patterns Used

- **Runes**: `$state`, `$derived`, `$effect` for reactivity
- **Props**: `let { data } = $props()`
- **Snippets**: `{@render children()}`
- **Context**: `setContext()` / `getContext()` with rune wrappers
