# AGENTS.md

## Cursor Cloud specific instructions

### Project overview

ClFinAI is a Korean financial dashboard web application. It consists of two services:

- **Next.js frontend** (port 3000): React 19 + Next.js 16 + Tailwind CSS 4 + shadcn/ui. Run with `pnpm dev`.
- **Java API backend** (port 8080): Minimal Java HTTP server (no Maven/Gradle) that scrapes Naver Finance for real-time Korean stock market data. Compile and run with `javac`/`java` directly.

All source code lives on the `feat/add-personalize` branch; the `main` branch is nearly empty.

### Running services

**Frontend** (required):
```
pnpm dev
```

**Java backend** (optional — stock data sections break without it, but the rest of the UI renders):
```
cd java-server
mkdir -p out
javac -encoding UTF-8 -d out src/Valiables.java src/FinStockInfo.java
java -cp out FinStockInfo --port 8080
```

The frontend connects to the Java API at `http://localhost:8080` by default (configurable via `NEXT_PUBLIC_JAVA_API_BASE` env var).

### Lint

`pnpm lint` (`eslint .`) is defined in `package.json` but **eslint and eslint-config-next are not listed as dependencies**. The lint command will fail until those packages are added to `devDependencies`. This is a pre-existing gap in the repo.

### Build

```
pnpm build
```

### No database or external services required

All data is either hardcoded in the frontend or fetched live from Naver Finance by the Java backend. No database, Redis, Docker, or auth service is needed.

### Gotchas

- The Java backend requires outbound internet access to `https://polling.finance.naver.com` and `https://finance.naver.com`. Without internet, stock endpoints return 502 errors.
- The Java server uses `com.sun.net.httpserver.HttpServer` (JDK built-in) — zero external Java dependencies.
- `next.config.mjs` sets `typescript: { ignoreBuildErrors: true }`, so `pnpm build` will succeed even with type errors.
