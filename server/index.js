import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { distanceMeters, players, serialize, squads, territories, weapons } from './state.js';

const httpServer = createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  res.writeHead(200);
  res.end('BOCS WS server');
});

const wss = new WebSocketServer({ server: httpServer });

const send = (ws, message) => ws.send(JSON.stringify(message));
const broadcast = (message) => {
  const encoded = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(encoded);
  });
};
const emitWorld = () => broadcast({ type: 'worldState', payload: serialize() });

wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    const message = JSON.parse(raw.toString());
    const uid = ws.uid;

    if (message.type === 'joinWorld') {
      const profile = message.payload;
      ws.uid = profile.uid;
      players.set(profile.uid, {
        ...profile,
        lat: 37.77 + Math.random() * 0.08,
        lng: -122.4 + Math.random() * 0.08,
        health: 100,
        kills: 0,
        online: true,
      });
      emitWorld();
      return;
    }

    if (!uid) return;
    const player = players.get(uid);
    if (!player) return;

    if (message.type === 'move') {
      player.lat = message.payload.lat;
      player.lng = message.payload.lng;
    }

    if (message.type === 'attack') {
      const target = players.get(message.payload.targetId);
      if (target) {
        const config = weapons[message.payload.weapon] ?? weapons.gun;
        if (distanceMeters(player, target) <= config.rangeMeters) {
          target.health -= config.damage;
          broadcast({ type: 'attackTrace', payload: { from: player.uid, to: target.uid, weapon: message.payload.weapon } });
          if (target.health <= 0) {
            target.health = 100;
            player.kills += 1;
            player.coins += 80;
            broadcast({ type: 'combatLog', payload: `${player.username} eliminated ${target.username}` });
          }
        }
      }
    }

    if (message.type === 'capture') {
      const territory = territories.find((t) => t.id === message.payload.territoryId);
      if (territory) {
        const dist = distanceMeters(player, { lat: territory.center[0], lng: territory.center[1] });
        if (dist <= territory.radiusMeters) {
          territory.captureProgress[player.uid] = (territory.captureProgress[player.uid] ?? 0) + 25;
          if (territory.captureProgress[player.uid] >= 100) {
            territory.ownerId = player.uid;
            territory.ownerName = player.username;
            territory.ownerSquadId = player.squadId;
            territory.captureProgress = {};
            broadcast({ type: 'combatLog', payload: `${player.username} captured ${territory.name}` });
          }
        }
      }
    }

    if (message.type === 'createSquad') {
      const id = `sq-${Date.now().toString(36)}`;
      squads.set(id, { id, name: message.payload.name, leaderId: player.uid, members: [player.uid] });
      player.squadId = id;
      player.squadName = message.payload.name;
    }

    if (message.type === 'joinSquad') {
      const squad = squads.get(message.payload.squadId);
      if (squad) {
        if (!squad.members.includes(player.uid)) squad.members.push(player.uid);
        player.squadId = squad.id;
        player.squadName = squad.name;
      }
    }

    if (message.type === 'equip') player.equippedWeapon = message.payload.weapon;
    if (message.type === 'purchase') {
      const cost = message.payload.weapon === 'grenade' ? 350 : message.payload.weapon === 'missile' ? 900 : 0;
      if (player.coins >= cost) {
        player.coins -= cost;
        player.equippedWeapon = message.payload.weapon;
      }
    }

    emitWorld();
  });

  ws.on('close', () => {
    if (ws.uid) players.delete(ws.uid);
    emitWorld();
  });
});

setInterval(() => {
  players.forEach((player, id) => {
    const owned = territories.filter((territory) => territory.ownerId === id).length;
    if (owned > 0) player.coins += owned * 4;
  });
  emitWorld();
}, 6000);

const port = Number(process.env.GAME_PORT || 3001);
httpServer.listen(port, () => console.log(`BOCS server listening on ${port}`));
