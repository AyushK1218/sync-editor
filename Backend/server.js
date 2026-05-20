import express from "express";
import {createServer} from "http";
import {Server} from "socket.io";
import {YSocketIO} from "y-socket.io/dist/server";
import * as http from "node:http";

const app = express();

app.use(express.static("public"))

const httpServer = createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
    },
});

const ySocketIo = new YSocketIO(io); // Yjs setup
ySocketIo.initialize();


app.get("/health", (req, res) => {
    res.status(200).json({
        message: "ok",
        success: true,
    });
});

httpServer.listen(3000, () => {
    console.log("Server is running on http://localhost:3000");
});
