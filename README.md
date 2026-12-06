# Enemy Database Discord Bot + Render API

## What's included
- `server/enemies.json`: your enemy database.
- `server/index.js`: Express API for Render.
- `bot/index.js`: Discord bot.
- `bot/commands.js`: slash-command definitions.
- `bot/deploy-commands.js`: registers slash commands in your Discord test server.

## 1. Set up locally
Install Node.js 20 or newer, then run:

```bash
npm install
```

Copy `.env.example` to `.env` and fill in your Discord credentials.

## 2. Deploy the API to Render
1. Push this project to a GitHub repository.
2. In Render, create a **Web Service** connected to that repository.
3. Build command: `npm install`
4. Start command: `npm run server`
5. Add no secret variables for the API.
6. Deploy and copy the service URL, e.g. `https://your-api.onrender.com`.

The API endpoints are `/health`, `/enemies`, `/enemies/NAME`, and `/random`.

## 3. Deploy the Discord bot to Render
Create a **Background Worker** using the same GitHub repository.
- Build command: `npm install`
- Start command: `npm run bot`

Add these environment variables to the worker:
- `DISCORD_TOKEN`: your bot token
- `CLIENT_ID`: your Discord application ID
- `API_BASE_URL`: your Render API URL
- `REFRESH_CHANNEL_ID`: optional channel ID to restrict `/refresh`

To register commands, run locally after creating `.env`:

```bash
npm run deploy-commands
```

`GUILD_ID` is needed for command registration and is only required for this local command-deployment step. You can also add it as a worker environment variable if you prefer.

## 4. Updating the database
Edit `server/enemies.json` in GitHub and commit the change. Render will redeploy the API if auto-deploy is enabled. Once the deploy finishes, use `/refresh` to check that the API returns the updated list.

## Image URLs
Use a direct image URL in the `icon` field. It should open the image itself in a browser. Supported formats include PNG, JPG, and GIF.

## Discord embed limit
Discord limits an embed description to 4,096 characters. `/enemies` puts all enemies into one embed, so keep the combined text under that limit. If it exceeds the limit, the bot will tell you to shorten the entries.
