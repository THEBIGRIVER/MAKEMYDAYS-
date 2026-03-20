import React from 'react';

interface Props {
  onLogin: () => Promise<void>;
  loading: boolean;
}

const LoginGate: React.FC<Props> = ({ onLogin, loading }) => (
  <div className="login-gate">
    <h1>BOCS: Battle of Controlled Sectors</h1>
    <p>Fight for global control in a real-time map battlefield.</p>
    <button type="button" onClick={onLogin} disabled={loading}>
      {loading ? 'Connecting...' : 'Sign in with Google'}
    </button>
  </div>
);

export default LoginGate;
