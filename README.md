# CIT31 – Movie Database Frontend

Group 31 built this frontend for Subproject 3 of **Complex IT Systems – Practice**
at Roskilde University (MSc Computer Science, Autumn 2026).

Users can search for movies, TV shows and people, browse by genre and explore
cast and crew credits. Signed-in users can bookmark titles and people, rate
titles and review their search and rating history.

## Frontend

We built the interface with React, TypeScript and React Bootstrap.
React Router handles navigation in [App.tsx](src/App.tsx).
[Pages](src/pages/) combine [reusable components](src/components/) and
use the [API client](src/api/client.ts) to communicate with the CIT31 REST API.

## Run locally

Start the CIT31 backend with its database configured. With Node.js and npm
installed, run the following commands from the frontend directory.

```bash
npm install
npm run dev
```

Open the URL Vite prints in the terminal. The frontend expects the API at
`http://localhost:3000`. For a different address, set `VITE_API_ORIGIN` in
`.env.local` and restart Vite. The backend's `FRONTEND_ORIGIN` must match
the URL you open in the browser.

## Group 31

- Christian Tobias Rasmussen
- Sigurd Arnsdorf Dam
- Sandra Kildemose Jørgensen
