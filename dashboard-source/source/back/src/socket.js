import {Server} from "socket.io";
import jwt from "jsonwebtoken";

export function initialiseSocket(server) {

    console.log(`Initialising socket with origin ${process.env.FRONTEND_URL}`)

    const io = new Server(server, {
        cors: {
            origin: [process.env.FRONTEND_URL,"143.167.51.192"],
            methods: ["GET", "POST"],
            credentials: true,
        }
    });

    // Authenticate the connecting user.
    // There is already separate middleware so we should try to use that if possible? To do.
    // io.use((socket, next) => {
    //     try {
    //         const token = socket.handshake.auth.token;
    //
    //         console.log("Incoming socket connection with token: ", token)
    //
    //         const decoded = jwt.verify(
    //             token,
    //             process.env.JWT_SECRET
    //         );
    //
    //         socket.userId = decoded.userId;
    //
    //         next();
    //
    //     } catch (error) {
    //         console.log("Could not authorise attempt to connect to socket.")
    //         next(new Error("Unauthorised"));
    //     }
    // });


    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;
            console.log("Socket authentication attempt");
            if (!token) {
                throw new Error("No token supplied");
            }
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );
            console.log("Socket authentication successful.");
            // A decoded token looks like:
            // {
            //     uuid: '6a0f2d13f71ab05b6e01453b',
            //     iat: 1796915997895,
            //     exp:1796919597895
            // }

            // socket.userId = decoded.userId;
            console.log("decoded token: ", decoded)
            socket.userId = decoded['uuid'];
            console.log(`Decoded userID is ${decoded['uuid']}.`)
            next();

        } catch (error) {
            console.error("Socket authentication failed:", error.message);
            next(new Error(error.message));
        }
    });


    // Put the user into their own room
    io.on("connection", (socket) => {

        const userId = socket.userId;

        socket.join(`user:${userId}`);

        console.log(`User connected: ${userId}`);

        socket.on("disconnect", () => {
            console.log(`User disconnected: ${userId}`);
        });

    });

    console.log("socket.io server is set up.")

    return io;
}