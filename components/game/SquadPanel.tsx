import React, { useState } from 'react';
import { Squad } from '../../shared/gameTypes';

interface Props {
  squads: Squad[];
  currentPlayerId: string;
  onCreate: (name: string) => void;
  onJoin: (squadId: string) => void;
}

const SquadPanel: React.FC<Props> = ({ squads, currentPlayerId, onCreate, onJoin }) => {
  const [name, setName] = useState('');

  return (
    <div className="panel">
      <h3>Squads</h3>
      <div className="row">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New squad" />
        <button
          type="button"
          onClick={() => {
            if (!name.trim()) return;
            onCreate(name.trim());
            setName('');
          }}
        >
          Create
        </button>
      </div>
      {squads.slice(0, 6).map((squad) => (
        <div key={squad.id} className="row">
          <span>{squad.name} ({squad.members.length})</span>
          <button type="button" disabled={squad.members.includes(currentPlayerId)} onClick={() => onJoin(squad.id)}>
            Join
          </button>
        </div>
      ))}
    </div>
  );
};

export default SquadPanel;
