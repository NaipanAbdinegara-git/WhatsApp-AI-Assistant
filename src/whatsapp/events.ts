import type { BaileysEventMap, WASocket } from "@whiskeysockets/baileys";
import { DisconnectReason } from "@whiskeysockets/baileys";
import qrcode from "qrcode-terminal";
import { logger } from "../utils/logger.js";
import { handleIncomingMessage } from "./messageHandler.js";

type RegisterEventsParams = {
  socket: WASocket;
  saveCreds: () => Promise<void>;
  onReconnect: () => void;
};

type DisconnectError = {
  output?: {
    statusCode?: number;
  };
};

const getStatusCode = (
  connectionUpdate: Partial<BaileysEventMap["connection.update"]>
): number | undefined => {
  const error = connectionUpdate.lastDisconnect?.error as DisconnectError | undefined;
  return error?.output?.statusCode;
};

export const registerSocketEvents = ({
  socket,
  saveCreds,
  onReconnect
}: RegisterEventsParams): void => {
  socket.ev.on("creds.update", saveCreds);

  socket.ev.on("connection.update", (connectionUpdate) => {
    if (connectionUpdate.qr) {
      logger.info("QR diterima. Scan QR berikut dari WhatsApp:");
      qrcode.generate(connectionUpdate.qr, { small: true });
    }

    if (connectionUpdate.connection === "open") {
      logger.info("WhatsApp terhubung.");
    }

    if (connectionUpdate.connection !== "close") {
      return;
    }

    const statusCode = getStatusCode(connectionUpdate);
    if (statusCode === DisconnectReason.loggedOut) {
      logger.warn("Session logout. Hapus folder session jika ingin login ulang.");
      return;
    }

    logger.warn("Koneksi terputus. Mencoba reconnect...");
    onReconnect();
  });

  socket.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") {
      return;
    }

    for (const message of messages) {
      await handleIncomingMessage(socket, message);
    }
  });
};
