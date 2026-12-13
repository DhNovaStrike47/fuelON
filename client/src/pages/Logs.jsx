import { useEffect, useState } from 'react';
import api, { showError } from '../api';
import { useAuth } from '../context/AuthContext';

const time = (d) => new Date(d).toLocaleString('en-IN');

export default function Logs() {
  const { user } = useAuth();
  const isAdmin = user.role !== 'member';
  const [notes, setNotes] = useState([]);
  const [audits, setAudits] = useState([]);

  useEffect(() => {
    api.get('/logs/notifications').then((r) => setNotes(r.data)).catch(showError);
    if (isAdmin) api.get('/logs/audit').then((r) => setAudits(r.data)).catch(showError);
  }, [isAdmin]);

  return (
    <>
      <div className="card">
        <h2 className="font-bold mb-2">WhatsApp notifications</h2>
        <table className="w-full">
          <thead><tr><th>Time</th><th>Event</th><th>Message</th><th>Status</th></tr></thead>
          <tbody>
            {notes.map((n) => (
              <tr key={n._id}>
                <td>{time(n.createdAt)}</td><td>{n.event}</td>
                <td className="whitespace-pre-line">{n.message}</td>
                <td title={n.error}>{n.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isAdmin && (
        <div className="card">
          <h2 className="font-bold mb-2">Audit log</h2>
          <table className="w-full">
            <thead><tr><th>Time</th><th>User</th><th>Action</th><th>Details</th></tr></thead>
            <tbody>
              {audits.map((a) => (
                <tr key={a._id}>
                  <td>{time(a.createdAt)}</td><td>{a.userId?.name}</td><td>{a.action}</td>
                  <td className="text-xs break-all">{JSON.stringify(a.details)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}