import "dotenv/config";
import {
  Client,
  Events,
  GatewayIntentBits,
  EmbedBuilder,
  MessageFlags
} from "discord.js";

const { DISCORD_TOKEN, API_BASE_URL, REFRESH_CHANNEL_ID } = process.env;

if (!DISCORD_TOKEN || !API_BASE_URL) {
  throw new Error("Set DISCORD_TOKEN and API_BASE_URL in your environment.");
}

const apiBase = API_BASE_URL.replace(/\/+$/, "");
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

async function getDatabase() {
  const response = await fetch(`${apiBase}/enemies`, {
    headers: { "Cache-Control": "no-cache" }
  });

  if (!response.ok) {
    throw new Error(`API returned HTTP ${response.status}`);
  }

  const data = await response.json();
  if (!Array.isArray(data.enemies)) {
    throw new Error('API response must contain an "enemies" array.');
  }
  return data.enemies;
}

function makeEnemyEmbed(enemy) {
  const embed = new EmbedBuilder()
    .setTitle(enemy.name || "Unnamed enemy")
    .setDescription(enemy.description || "No description provided.")
    .addFields({
      name: "How to evade",
      value: enemy.evade || "No evasion information provided."
    });

  if (typeof enemy.icon === "string" && /^https?:\/\//i.test(enemy.icon)) {
    embed.setThumbnail(enemy.icon);
  }

  return embed;
}

client.once(Events.ClientReady, readyClient => {
  console.log(`Logged in as ${readyClient.user.tag}`);
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  try {
    if (interaction.commandName === "enemies") {
      await interaction.deferReply();
      const enemies = await getDatabase();

      if (enemies.length === 0) {
        return interaction.editReply("There are no enemies in the database yet.");
      }

      const embed = new EmbedBuilder()
        .setTitle("Enemy Database")
        .setDescription(
          enemies.map(enemy => {
            const name = enemy.name || "Unnamed enemy";
            const description = enemy.description || "No description provided.";
            const evade = enemy.evade || "No evasion information provided.";
            const iconLink = typeof enemy.icon === "string" && /^https?:\/\//i.test(enemy.icon)
              ? ` [Icon](${enemy.icon})`
              : "";
            return `**${name}**${iconLink}\n${description}\n**How to evade:** ${evade}`;
          }).join("\n\n")
        )
        .setFooter({ text: `${enemies.length} entr${enemies.length === 1 ? "y" : "ies"}` });

      // Discord embed descriptions have a 4,096-character limit.
      const fullText = embed.data.description || "";
      if (fullText.length > 4096) {
        return interaction.editReply(
          "The enemy list is too long for one Discord embed (4,096 character limit). Shorten the entries in enemies.json."
        );
      }

      return interaction.editReply({ embeds: [embed] });
    }

    if (interaction.commandName === "enemy") {
      await interaction.deferReply();
      const wanted = interaction.options.getString("name", true).trim();
      const enemies = await getDatabase();
      const enemy = enemies.find(item => item.name?.toLowerCase() === wanted.toLowerCase());

      if (!enemy) {
        return interaction.editReply(`I couldn't find an enemy named **${wanted}**.`);
      }

      return interaction.editReply({ embeds: [makeEnemyEmbed(enemy)] });
    }

    if (interaction.commandName === "refresh") {
      if (REFRESH_CHANNEL_ID && interaction.channelId !== REFRESH_CHANNEL_ID) {
        return interaction.reply({
          content: "You can only use /refresh in the configured refresh channel.",
          flags: MessageFlags.Ephemeral
        });
      }

      await interaction.deferReply({ flags: MessageFlags.Ephemeral });
      const enemies = await getDatabase();
      return interaction.editReply(`Successfully fetched **${enemies.length}** enemies from the API.`);
    }

    if (interaction.commandName === "server") {
      const response = await fetch(`${apiBase}/health`);
      if (!response.ok) throw new Error(`API returned HTTP ${response.status}`);
      return interaction.reply({
        content: "The enemy database API is online.",
        flags: MessageFlags.Ephemeral
      });
    }
  } catch (error) {
    console.error("Command error:", error);
    const message = "I couldn't reach the enemy database. Check that the Render API is running.";
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(message).catch(() => {});
    } else {
      await interaction.reply({ content: message, flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
});

client.login(DISCORD_TOKEN);
