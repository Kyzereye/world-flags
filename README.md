# World Flags Quiz

Expo + React Native quiz app for country flags, capitals, and geography.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and add your [REST Countries](https://restcountries.com/) API key:

   ```bash
   cp .env.example .env
   ```

3. In the REST Countries dashboard, add your dev hostname (`localhost`) and production hostname (e.g. `kyzereye.com`) to the API key's CORS allowed origins.

4. Start the app:

   ```bash
   npx expo start
   ```

## Web deploy

Build static files (requires `.env` with your API key):

```bash
npx expo export -p web
```

Upload the contents of `dist/` to your host under the `/flags` path (see `baseUrl` in `app.json`).
