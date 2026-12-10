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
- Når API-integrationerne kommer til, placeres kald og validering af svar i dataadgangslaget. Sortering, filtrering og anden databehandling placeres i funktioner, der kan testes uden browser og netværk.
- Håndtér asynkrone API-fejl i den relevante funktion eller side. Vis indlæsningsstatus, tomme resultater og fejl, så resten af brugerfladen fortsat kan bruges.
