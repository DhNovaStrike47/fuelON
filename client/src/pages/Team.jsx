import { useEffect, useState } from 'react';
import api, { showError } from '../api';

const PERMS = ['place_order', 'manage_invoice', 'record_payment'];
const empty = { name: '', email: '', password: '' };

export default function Team() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(empty);
  const load = () => api.get('/team').then((r) => setUsers(r.data)).catch(showError);
  useEffect(() => { load(); }, []);

  const submit = (e) => {
    e.preventDefault();
    api.post('/team', form).then(() => { setForm(empty); load(); }).catch(showError);
  };
  const toggle = (u, p) => {
    const permissions = u.permissions.includes(p) ? u.permissions.filter((x) => x !== p) : [...u.permissions, p];
    api.patch(`/team/${u._id}/permissions`, { permissions }).then(load).catch(showError);
  };

  return (
    <>
      <form onSubmit={submit} className="card flex flex-wrap gap-2">
        {Object.keys(empty).map((k) => (
          <input key={k} className="input" placeholder={k} required value={form[k]}
            type={k === 'password' ? 'password' : k === 'email' ? 'email' : 'text'}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
        ))}
        <button className="btn">Add member</button>
      </form>
      <div className="card">
        {users.filter((u) => u.role === 'member').map((u) => (
          <div key={u._id} className="flex flex-wrap gap-4 py-2 border-b border-slate-200">
            <b>{u.name}</b>
            {PERMS.map((p) => (
              <label key={p}><input type="checkbox" checked={u.permissions.includes(p)} onChange={() => toggle(u, p)} /> {p}</label>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}