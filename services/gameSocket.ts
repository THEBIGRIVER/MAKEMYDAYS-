import { PlayerProfile, Squad, Territory, WeaponType, WorldPlayer } from '../shared/gameTypes';

type ClientMessage =
  | { type: 'joinWorld'; payload: PlayerProfile }
  | { type: 'move'; payload: { lat: number; lng: number } }
  | { type: 'attack'; payload: { targetId: string; weapon: WeaponType } }
  | { type: 'capture'; payload: { territoryId: string } }
  | { type: 'createSquad'; payload: { name: string } }
  | { type: 'joinSquad'; payload: { squadId: string } }
  | { type: 'purchase'; payload: { weapon: WeaponType } }
  | { type: 'equip'; payload: { weapon: WeaponType } };

type ServerMessage =
  | { type: 'worldState'; payload: { players: WorldPlayer[]; territories: Territory[]; squads: Squad[] } }
  | { type: 'combatLog'; payload: string }
  | { type: 'attackTrace'; payload: { from: string; to: string; weapon: WeaponType } };

let socket: WebSocket | null = null;

export const connectGameSocket = (
  handlers: {
    onWorldState: (payload: { players: WorldPlayer[]; territories: Territory[]; squads: Squad[] }) => void;
    onCombatLog: (message: string) => void;
    onAttackTrace: (payload: { from: string; to: string; weapon: WeaponType }) => void;
  },
) => {
  if (!socket || socket.readyState === WebSocket.CLOSED) {
    const url = (import.meta as any).env?.VITE_GAME_SOCKET_URL ?? 'ws://localhost:3001';
    socket = new WebSocket(url);
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data) as ServerMessage;
      if (message.type === 'worldState') handlers.onWorldState(message.payload);
      if (message.type === 'combatLog') handlers.onCombatLog(message.payload);
      if (message.type === 'attackTrace') handlers.onAttackTrace(message.payload);
    };
  }
  return socket;
};

export const sendGameMessage = (message: ClientMessage) => {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(message));
  }
};

export const disconnectGameSocket = () => {
  socket?.close();
  socket = null;
};
