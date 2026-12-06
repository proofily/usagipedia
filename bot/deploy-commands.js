import "dotenv/config";
import { REST, Routes } from "discord.js";
import { commands } from "./commands.js";

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error("Set DISCORD_TOKEN, CLIENT_ID, and GUILD_ID in your environment.");
}

const rest = new REST({ version: "10" }).setToken(DISCORD_TOKEN);

try {
  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: commands }
  );
  console.log("Successfully registered guild slash commands.");
} catch (error) {
  console.error("Could not register slash commands:", error);
  process.exitCode = 1;
}
