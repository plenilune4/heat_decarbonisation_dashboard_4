import { io } from "socket.io-client";

const socket = io(
    import.meta.env.VITE_API_URL,
    {
        autoConnect: false,
        transports: ["websocket", "polling"],
        //transports: ["websocket"]
    }
);

export default socket;