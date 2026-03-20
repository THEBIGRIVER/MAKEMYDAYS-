import React from 'react';
import { PlayerProfile, WeaponType, WEAPONS } from '../../shared/gameTypes';

interface Props {
  profile: PlayerProfile;
  onPurchase: (weapon: WeaponType) => void;
}

const StorePanel: React.FC<Props> = ({ profile, onPurchase }) => (
  <div className="panel">
    <h3>Armory Store</h3>
    <small>Balance: {profile.coins} coins</small>
    {(Object.keys(WEAPONS) as WeaponType[]).map((weapon) => (
      <div key={weapon} className="row">
        <span>{WEAPONS[weapon].name}</span>
        <button type="button" onClick={() => onPurchase(weapon)}>
          {WEAPONS[weapon].cost === 0 ? 'Owned' : `${WEAPONS[weapon].cost} coins`}
        </button>
      </div>
    ))}
    <small>Skins & boosts rotate every week.</small>
  </div>
);

export default StorePanel;
