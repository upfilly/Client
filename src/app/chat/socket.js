import { io } from "socket.io-client";
import environment from "@/environment";

let SocketURL =
  process.env.NEXT_PUBLIC_CHAT_URL ||
  environment?.chatUrl ||
  "https://upfillychat.inonecall.org/";
console.log("[Socket] Initializing with URL:", SocketURL);

let ConnectSocket = io(SocketURL, {
  transports: ["polling", "websocket"],
});

ConnectSocket.on("connect", () => {
  console.log("[Socket] Connected:", ConnectSocket.id);
});

ConnectSocket.on("connect_error", (err) => {
  console.error("[Socket] Connection error:", err.message, err);
});

ConnectSocket.on("disconnect", (reason) => {
  console.warn("[Socket] Disconnected:", reason);
});

ConnectSocket.connect();

export { SocketURL, ConnectSocket };