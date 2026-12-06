import { SlashCommandBuilder, PermissionFlagsBits } from "discord.js";

export const commands = [
  new SlashCommandBuilder()
    .setName("enemies")
    .setDescription("Show every enemy in the database."),
  new SlashCommandBuilder()
    .setName("enemy")
    .setDescription("Show information about one enemy.")
    .addStringOption(option =>
      option.setName("name").setDescription("Enemy name").setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName("refresh")
    .setDescription("Fetch the latest enemy database from the API.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder()
    .setName("server")
    .setDescription("Check whether the enemy database API is online.")
].map(command => command.toJSON());
