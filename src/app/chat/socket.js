import { io } from "socket.io-client";
import environment from "@/environment";

let SocketURL =
  process.env.NEXT_PUBLIC_CHAT_URL ||
  environment?.chatUrl ||
  environment?.api ||
  "https://upfillychat.inonecall.org/";
let ConnectSocket = io(SocketURL, {
  transports: ["websocket"],
});

ConnectSocket.connect();

export { SocketURL, ConnectSocket };