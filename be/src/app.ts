require("dotenv").config();
import express, { Request, Response } from "express";
import http from "http";
import WS, { WebSocket } from "ws";
import {
  authenticate as authMiddleware,
  generateToken as generateAuthToken,
} from "./auth";
import cors from "cors";

const app = express();
const server = http.createServer(app);
const wss = new WS.Server({ server });

// Basic login to get a token
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

app.post("/login", (req: any, res: any) => {
  const { username, password } = req.body;
  // Simple dummy check
  if (username && password === "password") {
    const token = generateAuthToken(username);
    return res.json({ token });
  }
  res.status(401).json({ message: "Invalid credentials" });
});

// Route for streaming audio
// Route for streaming audio - HTTP endpoint
app.get("/stream", (req: Request, res: Response) => {
  // Set up proper HTTP streaming headers
  res.setHeader("Content-Type", "audio/mpeg");

  res.setHeader("Transfer-Encoding", "chunked");

  // Create a flag to track connection status
  let connectionActive = true;

  // Handle client disconnection
  req.on("close", () => {
    connectionActive = false;
    console.log("Client disconnected from stream");
  });

  // Set up a WebSocket client to receive audio data
  const audioSocket = new WebSocket("ws://localhost:8080/audio");
  const messages: string[] = [];
  audioSocket.on("open", () => {
    console.log("Connected to audio stream source");
  });

  audioSocket.on("message", (data) => {
    // Only write if the HTTP connection is still active
    if (connectionActive && !res.writableEnded) {
      messages.push(data.toString());
      res.write(data);
      res.json({ data: messages });
      console.log("Received audio data from WebSocket");
    } else {
      audioSocket.close();
    }
  });

  audioSocket.on("error", (error) => {
    console.error("WebSocket error:", error);
    if (!res.writableEnded) {
      res.status(500).end("Stream error occurred");
    }
  });

  audioSocket.on("close", () => {
    console.log("Audio source disconnected");
    if (!res.writableEnded) {
      res.end();
    }
  });
});

app.get("/streams", authMiddleware, (req: Request, res: Response) => {
  res.json({ message: "List of streams" });
});

app.get("/stream/:id", authMiddleware, (req: Request, res: Response) => {
  const { id } = req.params;
  res.json({ message: `Stream with ID: ${id}` });
});

//  Handle WebSocket broadcast (for sender)
/*
wss.on('connection', (ws: WebSocket, req: Request) => {
  const urlParams = new URLSearchParams(req.url?.replace('/?', '') || '');
  const streamKey = urlParams.get('streamKey');

  if (streamKey !== process.env.STREAM_KEY) {
    ws.close(1008, "Unauthorized");
    return;
  }

  console.log('Broadcaster connected via WebSocket');

  ws.on('message', (data: any) => {
    console.log('Received data from broadcaster');
    wss.clients.forEach((client: WebSocket) => {
      if (client.readyState === WebSocket.OPEN && client !== ws) {
        client.send(data);
      }
    });
    console.log('Broadcasted data to all clients');
  });

  ws.on('close', () => {
    console.log('Broadcaster disconnected');
  });
}); */

// Handle WebSocket connections for audio sources
wss.on("connection", (ws: WebSocket, req: http.IncomingMessage) => {
  const path = req.url || "";

  if (path.includes("/audio")) {
    console.log("Audio source connected via WebSocket");

    ws.on("message", (data: any) => {
      // Broadcast to clients listening for audio
      wss.clients.forEach((client: WebSocket) => {
        if (client.readyState === WebSocket.OPEN && client !== ws) {
          client.send(data);
        }
      });
    });

    ws.on("close", () => {
      console.log("Audio source disconnected");
    });
  }
});

const PORT = 8080;
server.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);
