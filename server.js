const express = require("express");
const http = require("http");
const path = require("path");
const { WebSocketServer, WebSocket } = require("ws");
const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });
app.use(express.static(path.join(__dirname, "public")));
app.get("/healthz", (_, res) => res.json({ ok: true }));
const rooms = new Map();
const characters = new Set(["kuna", "jaga", "bunty", "nusu"]);
function send(ws, data) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data)); }
function broadcast(room, data) { for (const p of room.players.values()) send(p.ws, data); }
function snapshot(room) { return [...room.players.values()].map(p => ({ id:p.id, name:p.name, character:p.character, x:p.x, y:p.y })); }
wss.on("connection", ws => {
  let player = null, room = null;
  ws.on("message", raw => {
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === "join") {
      const code = String(msg.code || "").replace(/\D/g,"").slice(0,6);
      if (code.length !== 6 || !characters.has(msg.character)) return send(ws,{type:"error",message:"Choose a character and enter a 6-digit room code."});
      let target = rooms.get(code);
      if (!target) { target = { players:new Map() }; rooms.set(code,target); }
      if (target.players.size >= 4) return send(ws,{type:"error",message:"That room is full (4 players)."});
      room = target; player = { id:Math.random().toString(36).slice(2,10), ws, name:String(msg.name || "Player").slice(0,18), character:msg.character, x:220+Math.random()*120, y:220+Math.random()*100 };
      room.players.set(player.id,player);
      send(ws,{type:"joined",id:player.id,code,players:snapshot(room)});
      broadcast(room,{type:"players",players:snapshot(room)});
      return;
    }
    if (!player || !room) return;
    if (msg.type === "move") {
      player.x = Math.max(28,Math.min(1172,Number(msg.x)||player.x));
      player.y = Math.max(28,Math.min(772,Number(msg.y)||player.y));
      broadcast(room,{type:"players",players:snapshot(room)});
    }
    if (msg.type === "chat") {
      const text = String(msg.text || "").trim().slice(0,180);
      if (text) broadcast(room,{type:"chat",name:player.name,text,character:player.character});
    }
  });
  ws.on("close", () => {
    if (player && room) {
      room.players.delete(player.id);
      broadcast(room,{type:"players",players:snapshot(room)});
      if (!room.players.size) rooms.delete([...rooms.entries()].find(([,v])=>v===room)?.[0]);
    }
  });
});
const PORT = process.env.PORT || 3000;
server.listen(PORT,"0.0.0.0",()=>console.log("Odyssey RPG listening on "+PORT));
