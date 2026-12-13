import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { showError } from '../api';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email, password);
    } catch (err) {
      showError(err);
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center p-4 bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-900">
      <form onSubmit={submit} className="card w-full max-w-sm flex flex-col gap-4">
        <div className="text-center">
          <div className="text-4xl animate-bounce">⛽</div>
          <h1 className="text-2xl font-bold">FuelON Portal</h1>
          <p className="text-sm text-slate-500">Orders, invoices and reconciliation</p>
        </div>
        <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn disabled:opacity-60" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
      </form>
    </div>
  );
}