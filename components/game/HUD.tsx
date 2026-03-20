import React from 'react';
import { PlayerProfile, WeaponType, WEAPONS, WorldPlayer } from '../../shared/gameTypes';

interface Props {
  self?: WorldPlayer;
  profile: PlayerProfile;
  onAttack: () => void;
  onWeaponChange: (weapon: WeaponType) => void;
}

const HUD: React.FC<Props> = ({ self, profile, onAttack, onWeaponChange }) => (
  <div className="hud">
    <div className="hud-card">
      <strong>{profile.username}</strong>
      <span>Lvl {profile.level}</span>
      <span>Coins: {profile.coins}</span>
      <span>HP: {Math.round(self?.health ?? 100)}</span>
    </div>

    <div className="hud-card">
      <span>Weapon: {WEAPONS[profile.equippedWeapon].name}</span>
      <div className="weapon-row">
        {(Object.keys(WEAPONS) as WeaponType[]).map((weapon) => (
          <button
            key={weapon}
            type="button"
            className={weapon === profile.equippedWeapon ? 'active' : ''}
            onClick={() => onWeaponChange(weapon)}
          >
            {WEAPONS[weapon].name}
          </button>
        ))}
      </div>
      <button type="button" className="attack-btn" onClick={onAttack}>Fire</button>
    </div>
  </div>
);

export default HUD;
