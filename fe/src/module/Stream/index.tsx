import Button from "components/ui/Button";
import { useRef, useState } from "react";

const STREAM_URL = "http://localhost:8080/stream";
const WS_URL = "ws://localhost:8080/?streamKey=myradiokey123";

export default function RadioStreamApp() {
  const [token, setToken] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const login = async () => {
    const res = await fetch("http://localhost:8080/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "dj", password: "password" }),
    });
    const data = await res.json();
    setToken(data.token);
  };

  const startListening = () => {
    if (!token) return alert("Login first");
    const audio = new Audio(STREAM_URL);
    audioRef.current = audio;
    audio.src = STREAM_URL;
    audio.autoplay = true;
    audio.crossOrigin = "anonymous";
    audioRef.current.play();
    setIsListening(true);
  };

  const stopListening = () => {
    audioRef.current?.pause();
    setIsListening(false);
  };

  const startBroadcasting = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);
    const ws = new WebSocket(WS_URL);

    wsRef.current = ws;

    ws.onopen = () => {
      mediaRecorder.start(250); // send data every 250ms
      mediaRecorder.ondataavailable = (event) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(event.data);
        }
      };
      setIsBroadcasting(true);
    };

    ws.onclose = () => {
      setIsBroadcasting(false);
    };
  };

  const stopBroadcasting = () => {
    wsRef.current?.close();
    setIsBroadcasting(false);
  };

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-2xl font-bold">🎙️ Old-School Radio Stream</h1>

      {!token && <Button onClick={login}>Login as DJ</Button>}

      {token && (
        <div className="space-x-2">
          {isListening ? (
            <Button variant="destructive" onClick={stopListening}>
              Stop Listening
            </Button>
          ) : (
            <Button onClick={startListening}>Start Listening</Button>
          )}

          {isBroadcasting ? (
            <Button variant="destructive" onClick={stopBroadcasting}>
              Stop Broadcasting
            </Button>
          ) : (
            <Button onClick={startBroadcasting}>Start Broadcasting</Button>
          )}
        </div>
      )}
    </div>
  );
}
