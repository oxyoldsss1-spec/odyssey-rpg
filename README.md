# Odyssey RPG

A browser-based multiplayer village exploration prototype. Choose one of four characters, create or join a room with a 6-digit code, move around the village, and chat with other players. Supports keyboard and touch controls.

## Run locally

```bash
npm install
npm start
```

Open http://localhost:3000 in a browser. Share the room code with friends. Up to four players can join a room.

## Deploy

Configured for Render as a Node.js web service. Build command: `npm install`; start command: `npm start`.

## Prototype scope

This version provides room-based multiplayer movement and chat. It does not yet include quests, combat, inventory, accounts, persistent saves, or public matchmaking. Room state is temporary and resets after everyone leaves.