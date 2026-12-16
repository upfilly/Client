import { io } from "socket.io-client";
import environment from "@/environment";

let SocketURL =
  process.env.NEXT_PUBLIC_CHAT_URL ||
  environment?.chatUrl ||
  "https://upfillychat.inonecall.org/";
let ConnectSocket = io(SocketURL, {
  transports: ["polling", "websocket"],
});

ConnectSocket.connect();

export { SocketURL, ConnectSocket };