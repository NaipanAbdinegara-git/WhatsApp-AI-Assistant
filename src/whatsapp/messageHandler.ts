import type { WASocket, WAMessage } from "@whiskeysockets/baileys";
import { assistant } from "../assistant/index.js";
import { logger } from "../utils/logger.js";

const FRIENDLY_ERROR_REPLY = "Maaf, terjadi kesalahan. Coba lagi sebentar ya.";

const getMessageText = (message: WAMessage): string => {
  const content = message.message;
  if (!content) {
    return "";
  }

  if (typeof content.conversation === "string") {
    return content.conversation;
  }

  if (typeof content.extendedTextMessage?.text === "string") {
    return content.extendedTextMessage.text;
  }

  return "";
};

export const handleIncomingMessage = async (
  socket: WASocket,
  message: WAMessage
): Promise<void> => {
  if (message.key.fromMe) {
    return;
  }

  const remoteJid = message.key.remoteJid;
  if (!remoteJid) {
    return;
  }

  const text = getMessageText(message).trim();
  if (!text) {
    return;
  }

  try {
    const response = await assistant.handleMessage({
      text,
      sender: remoteJid,
      timestamp: message.messageTimestamp ? Number(message.messageTimestamp) : Date.now()
    });

    await socket.sendMessage(remoteJid, { text: response.reply });
    logger.info(`Assistant reply terkirim ke ${remoteJid}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    logger.error(`Assistant gagal memproses pesan dari ${remoteJid}: ${errorMessage}`);
    await socket.sendMessage(remoteJid, { text: FRIENDLY_ERROR_REPLY });
  }
};
