# alb11747.com Platform

A personal platform for projects and experiments, built with SvelteKit 5, Convex, and modern web technologies.

## Tech Stack

- **Frontend**: Svelte 5, SvelteKit, TypeScript, Tailwind CSS
- **Backend**: Convex (reactive database)
- **Auth**: BetterAuth (email/password + OAuth)
- **Analytics**: PostHog
- **Runtime**: Bun
- **Containerization**: Docker Compose

## Quick Start

### Prerequisites

- [Bun](https://bun.sh) installed
- [Convex](https://convex.dev) account (free tier available)

### Installation

```bash
# Install dependencies
bun install

# Copy environment variables
cp .env.example .env

# Start Convex development server
bun run dev:convex

# Start SvelteKit development server
bun run dev
```

Visit `http://localhost:5173` to see the app.

## Project Structure

```
/
├── convex/                    # Convex backend (schema, functions)
│   ├── schema.ts             # Root schema
│   └── projects/             # Per-project modules
├── workers/                   # Background workers
├── src/
│   ├── lib/                  # Shared library code
│   │   ├── components/       # UI components
│   │   ├── server/           # Server-only code
│   │   ├── stores/           # Svelte 5 stores
│   │   └── config/           # Configuration
│   └── routes/               # SvelteKit routes
│       └── (projects)/       # Sub-project routes
├── docker/                    # Docker configuration
└── docs/llms/                # LLM documentation
```

## Commands

```bash
# Development
bun run dev              # Start dev server
bun run dev:convex       # Start Convex dev server
bun run dev:all          # Start both

# Quality
bun run lint             # ESLint + Prettier check
bun run format           # Auto-format
bun run check            # TypeScript check

# Docker
bun run docker:dev       # Development containers
bun run docker:build     # Build images
bun run docker:prod      # Production containers
```

## Adding a New Sub-Project

1. Create routes in `src/routes/(projects)/{namespace}/{project}/`
2. Create Convex schema in `convex/projects/{namespace}/{project}/schema.ts`
3. Add tables to `convex/schema.ts`
4. Register in `src/lib/config/projects.ts`
5. Optional: Add worker and Docker service

## Architecture

This platform supports independent sub-projects that:

- Have their own routes and layouts
- Use prefixed database tables (e.g., `games_funGame_*`)
- Can have background workers in Docker containers
- Share authentication and analytics

See `docs/llms/PROJECT.md` for detailed documentation.

## Environment Variables

See `.env.example` for required variables:

- `CONVEX_URL`: Convex deployment URL
- `BETTER_AUTH_SECRET`: Auth secret key
- OAuth credentials for social login
- `PUBLIC_POSTHOG_KEY`: PostHog API key

## License

Private project.
