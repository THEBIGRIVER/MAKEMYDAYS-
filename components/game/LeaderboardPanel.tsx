import React from 'react';
import { WorldPlayer } from '../../shared/gameTypes';

interface Props {
  players: WorldPlayer[];
}

const LeaderboardPanel: React.FC<Props> = ({ players }) => {
  const ranked = [...players].sort((a, b) => (b.kills * 10 + b.coins) - (a.kills * 10 + a.coins)).slice(0, 8);

  return (
    <div className="panel">
      <h3>Global Leaderboard</h3>
      {ranked.map((player, index) => (
        <div key={player.uid} className="row">
          <span>#{index + 1} {player.username}</span>
          <span>{player.kills} K / {player.coins} C</span>
        </div>
      ))}
    </div>
  );
};

export default LeaderboardPanel;
