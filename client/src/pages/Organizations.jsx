import { useEffect, useState } from 'react';
import api, { showError } from '../api';

const empty = { name: '', adminName: '', adminEmail: '', adminPassword: '' };

export default function Organizations() {
  const [orgs, setOrgs] = useState([]);
  const [form, setForm] = useState(empty);
  const load = () => api.get('/organizations').then((r) => setOrgs(r.data)).catch(showError);
  useEffect(() => { load(); }, []);

  const submit = (e) => {
    e.preventDefault();
    api.post('/organizations', form).then(() => { setForm(empty); load(); }).catch(showError);
  };

  return (
    <>
      <form onSubmit={submit} className="card flex flex-wrap gap-2">
        {Object.keys(empty).map((k) => (
          <input key={k} className="input" placeholder={k} required value={form[k]}
            type={k === 'adminPassword' ? 'password' : 'text'}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
        ))}
        <button className="btn">Create organisation</button>
      </form>
      <div className="card">{orgs.map((o) => <p key={o._id} className="py-1">{o.name}</p>)}</div>
    </>
  );
}