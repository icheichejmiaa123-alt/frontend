import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Bot, Settings, Users } from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import io from 'socket.io-client';
import Sidebar from '../components/Sidebar';

export default function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3000/api/tickets', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setTickets(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
    const socket = io('http://localhost:3000');
    socket.on('ticket_created', (t) => {
      setTickets(prev => [t, ...prev]);
      toast.info("Nouveau ticket reçu !");
    });
    socket.on('ticket_updated', (t) => {
      setTickets(prev => prev.map(old => old._id === t._id ? t : old));
    });
    return () => socket.disconnect();
  }, []);

  const updateTicketStatus = async (id, status) => {
    try {
      await fetch(`http://localhost:3000/api/tickets/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status })
      });
      toast.success("Statut mis à jour !");
    } catch (err) {
      toast.error("Erreur de mise à jour");
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activeTab="admin" setActiveTab={() => navigate('/dashboard')} onLogout={() => { localStorage.clear(); navigate('/'); }} />
      <main className="main-content">
        <header className="page-header">
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, background: 'linear-gradient(90deg, #ef4444, #f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Administration
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>Vue globale et gestion des agents.</p>
          </div>
        </header>

        {loading ? <p>Chargement...</p> : (
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2>Tous les tickets système</h2>
            <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--surface-border)', textAlign: 'left' }}>
                  <th style={{ padding: '1rem' }}>Titre</th>
                  <th style={{ padding: '1rem' }}>Priorité</th>
                  <th style={{ padding: '1rem' }}>Statut</th>
                  <th style={{ padding: '1rem' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map(t => (
                  <tr key={t._id} style={{ borderBottom: '1px solid var(--surface-border)' }}>
                    <td style={{ padding: '1rem' }}>{t.title}</td>
                    <td style={{ padding: '1rem' }}>
                      <span className={`badge priority-${t.priority?.toLowerCase() || 'medium'}`} style={{ background: 'var(--surface-border)' }}>{t.priority}</span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <select value={t.status} onChange={(e) => updateTicketStatus(t._id, e.target.value)} className="input-field" style={{ marginTop: 0 }}>
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <button className="btn" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>Associer Agent</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
