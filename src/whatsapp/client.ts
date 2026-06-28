import makeWASocket, {
  Browsers,
  type WASocket,
  useMultiFileAuthState
} from "@whiskeysockets/baileys";
import pino from "pino";
import { logger } from "../utils/logger.js";
import { registerSocketEvents } from "./events.js";

const DEFAULT_SESSION_DIR = process.env.WHATSAPP_SESSION_DIR ?? "sessions";

export const startWhatsAppClient = async (
  sessionDir: string = DEFAULT_SESSION_DIR
): Promise<WASocket> => {
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

  const socket = makeWASocket({
    auth: state,
    browser: Browsers.macOS("Desktop"),
    logger: pino({ level: "silent" })
  });

  registerSocketEvents({
    socket,
    saveCreds,
    onReconnect: () => {
      setTimeout(() => {
        void startWhatsAppClient(sessionDir);
      }, 2000);
    }
  });

  logger.info(`WhatsApp client siap. Session dir: ${sessionDir}`);
  return socket;
};
