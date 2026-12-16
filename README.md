# CIT31 Frontend

React, TypeScript, Vite og React Bootstrap.

- `npm install` installerer projektets afhængigheder.
- `npm run dev` starter udviklingsserveren.
- `npm run build` bygger projektet til produktion.
- `npm run lint` kører ESLint.

## 3f.1 · Teknologier

React-komponenterne bruger TypeScript og JSX til at beskrive sidernes HTML.
Gruppen har valgt React Bootstrap til layout og styling. Forsiden bruger `Container` til layout, og fejlvisningen bruger `Alert`. Bootstraps fælles CSS indlæses i `src/main.tsx`.

TypeScript gør typerne for props og data synlige og kan fange uoverensstemmelser
ved build. Data fra eksterne API'er skal stadig kontrolleres ved kørsel.

## 3f.2 · Struktur

- `src/App.tsx` samler appen. Sider ligger i `src/pages/`, og genbrugelige komponenter ligger i `src/components/`.
- `AppErrorBoundary` viser en fejlbesked, hvis React støder på en fejl under visning af en side.
- API-kald ligger i `src/api/`. Siderne håndterer visningen af data og fejl.
- Håndtér asynkrone API-fejl i den relevante funktion eller side. Vis indlæsningsstatus, tomme resultater og fejl, så resten af brugerfladen fortsat kan bruges.

## Backend

Start CIT31-backenden i `Subproject-2-cit31` med `npm run dev`. Frontend bruger som standard `http://localhost:3000`. Ved en anden backend-adresse kan du sætte `VITE_API_ORIGIN` i frontends `.env.local` og genstarte Vite.

Backendens `FRONTEND_ORIGIN` skal matche adressen i browseren. Standardværdien er `http://localhost:5173`. Login returnerer et token, som siderne skal videregive til API-funktioner for private endpoints.

## TMDB

Set TMDB_READ_TOKEN in .env.local to your TMDB API Read Access Token and restart Vite.
Use a server-only variable. Never prefix this token with VITE_.
Development and preview serve GET /tmdb/profile/:imdbId and /tmdb/portrait/:imdbId
through vite.config.ts. Static deployments need equivalent server routes.
The same proxy serves /tmdb/credits/:imdbId and /tmdb/poster/:imdbId.
Without a token the app falls back to Wikimedia portraits and omits biographies.
Person pages then show only the local credit for the title the visitor came from.
