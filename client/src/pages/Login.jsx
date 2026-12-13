import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { showError } from '../api';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = (e) => { e.preventDefault(); login(email, password).catch(showError); };

  return (
    <form onSubmit={submit} className="card max-w-sm mx-auto mt-20 flex flex-col gap-3">
      <h1 className="text-xl font-bold">FuelON Login</h1>
      <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <button className="btn">Log in</button>
    </form>
  );
}