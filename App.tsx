import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import HUD from './components/game/HUD';
import LeaderboardPanel from './components/game/LeaderboardPanel';
import LoginGate from './components/game/LoginGate';
import SquadPanel from './components/game/SquadPanel';
import StorePanel from './components/game/StorePanel';
import { auth } from './services/firebase';
import { connectGameSocket, disconnectGameSocket, sendGameMessage } from './services/gameSocket';
import { loadProfile, persistProfile } from './services/playerProfile';
import { PlayerProfile, Squad, Territory, WeaponType, WEAPONS, WorldPlayer } from './shared/gameTypes';

declare global {
  interface Window { L: any }
}

const App: React.FC = () => {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [players, setPlayers] = useState<WorldPlayer[]>([]);
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [squads, setSquads] = useState<Squad[]>([]);
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [combatFeed, setCombatFeed] = useState<string[]>([]);
  const mapRef = useRef<any>(null);
  const playerLayerRef = useRef<any>(null);
  const territoryLayerRef = useRef<any>(null);
  const traceLayerRef = useRef<any>(null);

  const self = useMemo(() => players.find((p) => p.uid === profile?.uid), [players, profile?.uid]);

  useEffect(() => {
    if (!mapRef.current) {
      const L = window.L;
      const map = L.map('world-map', { zoomControl: true }).setView([20, 0], 3);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);
      mapRef.current = map;
      playerLayerRef.current = L.layerGroup().addTo(map);
      territoryLayerRef.current = L.layerGroup().addTo(map);
      traceLayerRef.current = L.layerGroup().addTo(map);
    }
  }, []);

  useEffect(() => {
    if (!profile) return;
    const socket = connectGameSocket({
      onWorldState: ({ players: p, territories: t, squads: s }) => {
        setPlayers(p);
        setTerritories(t);
        setSquads(s);
      },
      onCombatLog: (message) => setCombatFeed((prev) => [message, ...prev].slice(0, 8)),
      onAttackTrace: ({ from, to }) => {
        const L = window.L;
        const a = players.find((p) => p.uid === from);
        const b = players.find((p) => p.uid === to);
        if (!a || !b || !traceLayerRef.current) return;
        const line = L.polyline([[a.lat, a.lng], [b.lat, b.lng]], { color: '#ff2d75', weight: 3 });
        traceLayerRef.current.addLayer(line);
        setTimeout(() => traceLayerRef.current.removeLayer(line), 280);
      },
    });

    socket.onopen = () => sendGameMessage({ type: 'joinWorld', payload: profile });

    return () => {
      socket.onopen = null;
    };
  }, [profile, players]);

  useEffect(() => () => disconnectGameSocket(), []);

  useEffect(() => {
    const L = window.L;
    if (!playerLayerRef.current || !territoryLayerRef.current) return;
    playerLayerRef.current.clearLayers();
    territoryLayerRef.current.clearLayers();

    territories.forEach((territory) => {
      L.circle(territory.center, {
        radius: territory.radiusMeters,
        color: territory.ownerId ? '#00ffa3' : '#666',
        fillOpacity: 0.24,
      })
        .bindPopup(`<b>${territory.name}</b><br/>Owner: ${territory.ownerName ?? 'Neutral'}`)
        .addTo(territoryLayerRef.current);
    });

    players.forEach((player) => {
      const marker = L.circleMarker([player.lat, player.lng], {
        radius: 7,
        color: player.squadId ? '#9f61ff' : '#00e6ff',
        fillOpacity: 1,
      });
      marker.bindTooltip(player.username, { permanent: true, direction: 'top', offset: [0, -9] });
      marker.addTo(playerLayerRef.current);
    });
  }, [players, territories]);

  useEffect(() => {
    if (!profile) return;
    const id = navigator.geolocation.watchPosition((pos) => {
      sendGameMessage({
        type: 'move',
        payload: { lat: pos.coords.latitude, lng: pos.coords.longitude },
      });
    });
    return () => navigator.geolocation.clearWatch(id);
  }, [profile]);

  const login = async () => {
    setLoadingAuth(true);
    try {
      const credential = await signInWithPopup(auth, new GoogleAuthProvider());
      const loaded = await loadProfile(credential.user.uid, credential.user.displayName);
      setProfile(loaded);
    } finally {
      setLoadingAuth(false);
    }
  };

  const attackNearest = () => {
    if (!profile || !self) return;
    const enemy = players.filter((p) => p.uid !== profile.uid)[0];
    if (!enemy) return;
    sendGameMessage({ type: 'attack', payload: { targetId: enemy.uid, weapon: profile.equippedWeapon } });
  };

  const setWeapon = async (weapon: WeaponType) => {
    if (!profile) return;
    const updated = { ...profile, equippedWeapon: weapon };
    setProfile(updated);
    await persistProfile(updated);
    sendGameMessage({ type: 'equip', payload: { weapon } });
  };

  const purchase = async (weapon: WeaponType) => {
    if (!profile || profile.coins < WEAPONS[weapon].cost) return;
    const updated = { ...profile, coins: profile.coins - WEAPONS[weapon].cost, equippedWeapon: weapon };
    setProfile(updated);
    await persistProfile(updated);
    sendGameMessage({ type: 'purchase', payload: { weapon } });
  };

  if (!profile) return <LoginGate onLogin={login} loading={loadingAuth} />;

  return (
    <div className="app-shell">
      <div id="world-map" className="map" />
      <HUD profile={profile} self={self} onAttack={attackNearest} onWeaponChange={setWeapon} />
      <div className="side-panels">
        <LeaderboardPanel players={players} />
        <StorePanel profile={profile} onPurchase={purchase} />
        <SquadPanel
          squads={squads}
          currentPlayerId={profile.uid}
          onCreate={(name) => sendGameMessage({ type: 'createSquad', payload: { name } })}
          onJoin={(squadId) => sendGameMessage({ type: 'joinSquad', payload: { squadId } })}
        />
        <div className="panel">
          <h3>Territory Ops</h3>
          {territories.map((territory) => (
            <div className="row" key={territory.id}>
              <span>{territory.name}</span>
              <button type="button" onClick={() => sendGameMessage({ type: 'capture', payload: { territoryId: territory.id } })}>Capture</button>
            </div>
          ))}
        </div>
        <div className="panel">
          <h3>Combat Feed</h3>
          {combatFeed.map((line, i) => <div className="row" key={`${line}-${i}`}>{line}</div>)}
        </div>
      </div>
    </div>
  );
};

export default App;
