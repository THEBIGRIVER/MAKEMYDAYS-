export type WeaponType = 'gun' | 'grenade' | 'missile';

export interface WeaponConfig {
  name: string;
  damage: number;
  rangeMeters: number;
  cooldownMs: number;
  splashRadiusMeters?: number;
  cost: number;
}

export interface PlayerProfile {
  uid: string;
  username: string;
  level: number;
  coins: number;
  equippedWeapon: WeaponType;
  skin: string;
}

export interface WorldPlayer extends PlayerProfile {
  lat: number;
  lng: number;
  health: number;
  kills: number;
  squadId?: string;
  squadName?: string;
  online: boolean;
}

export interface Territory {
  id: string;
  name: string;
  center: [number, number];
  radiusMeters: number;
  ownerId?: string;
  ownerName?: string;
  ownerSquadId?: string;
  captureProgress: Record<string, number>;
}

export interface Squad {
  id: string;
  name: string;
  leaderId: string;
  members: string[];
}

export const WEAPONS: Record<WeaponType, WeaponConfig> = {
  gun: { name: 'Pulse Gun', damage: 14, rangeMeters: 100, cooldownMs: 700, cost: 0 },
  grenade: { name: 'EMP Grenade', damage: 28, rangeMeters: 85, cooldownMs: 4000, splashRadiusMeters: 35, cost: 350 },
  missile: { name: 'Viper Missile', damage: 55, rangeMeters: 220, cooldownMs: 6000, splashRadiusMeters: 25, cost: 900 },
};
