const territories = [
  { id: 'na', name: 'North America Sector', center: [40.7, -74], radiusMeters: 480000, ownerId: undefined, ownerName: undefined, ownerSquadId: undefined, captureProgress: {} },
  { id: 'eu', name: 'Europe Sector', center: [48.8, 2.3], radiusMeters: 400000, ownerId: undefined, ownerName: undefined, ownerSquadId: undefined, captureProgress: {} },
  { id: 'asia', name: 'Asia Sector', center: [35.6, 139.7], radiusMeters: 520000, ownerId: undefined, ownerName: undefined, ownerSquadId: undefined, captureProgress: {} },
];

const players = new Map();
const squads = new Map();

const weapons = {
  gun: { damage: 14, rangeMeters: 100 },
  grenade: { damage: 28, rangeMeters: 85, splashRadiusMeters: 35 },
  missile: { damage: 55, rangeMeters: 220, splashRadiusMeters: 25 },
};

const toRad = (value) => (value * Math.PI) / 180;
const distanceMeters = (a, b) => {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const h = s1 * s1 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * s2 * s2;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const serialize = () => ({ players: [...players.values()], territories, squads: [...squads.values()] });

const incomeTick = () => {
  players.forEach((player, id) => {
    const owned = territories.filter((t) => t.ownerId === id).length;
    if (owned > 0) player.coins += owned * 4;
  });
};

setInterval(incomeTick, 6000);

export { players, territories, squads, weapons, distanceMeters, serialize };
