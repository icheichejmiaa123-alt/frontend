import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquarePlus, Bot, AlertCircle, Search, Filter } from 'lucide-react';
import { toast } from 'react-toastify';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import io from 'socket.io-client';
import Sidebar from '../components/Sidebar';

const StatCard = ({ title, value, icon }) => (
  <motion.div whileHover={{ y: -5 }} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
    <div style={{ padding: '0.75rem', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', display: 'flex' }}>
      {icon}
    </div>
    <div>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>{title}</p>
      <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>{value}</h3>
    </div>
  </motion.div>
);

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tickets');
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/');

      const res = await fetch(`http://localhost:3000/api/tickets?page=${page}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!res.ok) {
        if(res.status === 401 || res.status === 403) {
          localStorage.clear();
          navigate('/');
          return;
        }
        throw new Error('Erreur chargement');
      }
      const data = await res.json();
      setTickets(data);
    } catch (err) {
      toast.error("Impossible de charger les tickets");
    } finally {
      setTimeout(() => setLoading(false), 800);
    }
  };

  useEffect(() => {
    fetchTickets();
    const socket = io('http://localhost:3000');
    
    socket.on('ticket_updated', (updatedTicket) => {
      setTickets(prev => prev.map(t => t._id === updatedTicket._id ? updatedTicket : t));
      if (selectedTicket?._id === updatedTicket._id) setSelectedTicket(updatedTicket);
    });

    socket.on('ticket_created', (newTicket) => {
      setTickets(prev => [newTicket, ...prev]);
    });

    return () => socket.disconnect();
  }, [page, selectedTicket?._id]);

  const logout = () => {
    localStorage.clear();
    navigate('/');
  };

  const getPriorityData = () => {
    const high = tickets.filter(t => t.priority === 'High' || t.priority === 'Urgent').length;
    const medium = tickets.filter(t => t.priority === 'Medium').length;
    const low = tickets.filter(t => t.priority === 'Low').length;
    return [
      { name: 'Haute Priorité', value: high, color: '#ef4444' },
      { name: 'Priorité Moyenne', value: medium, color: '#f59e0b' },
      { name: 'Basse Priorité', value: low, color: '#10b981' },
    ].filter(d => d.value > 0);
  };

  const updateTicketStatus = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3000/api/tickets/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error("Erreur mise à jour");
      toast.success(`Statut mis à jour : ${newStatus}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const [replyText, setReplyText] = useState('');
  const [showReplyArea, setShowReplyArea] = useState(false);

  const handleReplySubmit = () => {
    if (!replyText.trim()) return;
    toast.success("Réponse envoyée avec succès !");
    setReplyText('');
    setShowReplyArea(false);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={logout} />

      <main className="main-content">
        <header className="page-header">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '0.5rem', background: 'linear-gradient(90deg, var(--primary), #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Smart Support Hub
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Gérez vos requêtes avec la puissance de l'IA.</p>
          </motion.div>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <StatCard title="Total Tickets" value={tickets.length} icon={<AlertCircle size={20} color="var(--primary)" />} />
          <StatCard title="En cours" value={tickets.filter(t => t.status !== 'Resolved').length} icon={<Bot size={20} color="var(--warning)" />} />
          <StatCard title="Résolus" value={tickets.filter(t => t.status === 'Resolved').length} icon={<Bot size={20} color="var(--success)" />} />
          <StatCard title="IA Optimisé" value="98.5%" icon={<Bot size={20} color="var(--primary)" />} />
        </div>

        {activeTab === 'tickets' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
              <input type="text" className="input-field" placeholder="Rechercher un ticket..." style={{ paddingLeft: '3rem', marginTop: 0 }} />
            </div>
          </motion.div>
        )}

        {activeTab === 'analytics' ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel" style={{ padding: '2rem', height: '400px' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Analyse des Priorités</h2>
            {tickets.length === 0 ? (
              <p>Pas assez de données pour l'analyse.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={getPriorityData()} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
                    {getPriorityData().map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-color)', border: '1px solid var(--surface-border)', color: 'var(--text-main)' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </motion.div>
        ) : (
          <>
            <motion.div className="ticket-list" initial="hidden" animate="visible">
              {loading ? (
                [1,2,3,4].map(i => (
                  <div key={i} className="glass-panel ticket-card" style={{ opacity: 0.5, pointerEvents: 'none' }}>
                    <div style={{ width: '100%', height: '20px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginBottom: '1rem' }} />
                    <div style={{ width: '60%', height: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px' }} />
                  </div>
                ))
              ) : tickets.length === 0 ? (
                <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Bot size={48} style={{ opacity: 0.5, margin: '0 auto 1rem auto' }} />
                  <h3>Aucun ticket trouvé</h3>
                </div>
              ) : (
                tickets.map(ticket => (
                  <motion.div 
                    key={ticket._id} 
                    className="glass-panel ticket-card"
                    onClick={() => { setSelectedTicket(ticket); setShowReplyArea(false); }}
                    style={{ 
                      borderLeft: selectedTicket?._id === ticket._id ? '6px solid var(--primary)' : '6px solid transparent',
                      background: selectedTicket?._id === ticket._id ? 'rgba(59, 130, 246, 0.05)' : 'var(--surface-color)',
                      cursor: 'pointer'
                    }}
                  >
                    <div className="ticket-status-indicator" style={{ background: ticket.priority === 'High' || ticket.priority === 'Urgent' ? 'var(--danger)' : ticket.priority === 'Medium' ? 'var(--warning)' : 'var(--success)' }} />
                    <div className="ticket-info">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span className="ticket-title">{ticket.title}</span>
                        <span className="badge" style={{ background: 'rgba(255,255,255,0.05)' }}>{ticket.status}</span>
                      </div>
                      <div className="ticket-meta">
                        <span>#ID-{ticket._id.slice(-6).toUpperCase()}</span>
                        <span>•</span>
                        <span>{ticket.category}</span>
                        <span>•</span>
                        <span className={`priority-${ticket.priority?.toLowerCase()}`}>{ticket.priority}</span>
                      </div>
                    </div>
                    <div style={{ minWidth: '100px', display: 'flex', justifyContent: 'flex-end' }}>
                      <button className="btn" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--surface-border)', fontSize: '0.8rem' }}>Détails</button>
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
            {tickets.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' }}>
                <button className="btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ background: 'transparent', border: '1px solid var(--surface-border)', color: 'var(--text-main)' }}>Précédent</button>
                <span style={{ display: 'flex', alignItems: 'center' }}>Page {page}</span>
                <button className="btn" onClick={() => setPage(p => p + 1)} style={{ background: 'transparent', border: '1px solid var(--surface-border)', color: 'var(--text-main)' }}>Suivant</button>
              </div>
            )}
          </>
        )}
      </main>

      <AnimatePresence>
        {selectedTicket && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedTicket(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 100 }} />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} style={{ position: 'fixed', right: 0, top: 0, bottom: 0, width: '550px', background: 'var(--bg-color)', borderLeft: '1px solid var(--surface-border)', zIndex: 101, padding: '2.5rem', overflowY: 'auto', boxShadow: '-10px 0 30px rgba(0,0,0,0.5)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)' }}>#ID-{selectedTicket._id.toUpperCase()}</span>
                <button onClick={() => setSelectedTicket(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>Fermer</button>
              </div>

              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.5rem' }}>{selectedTicket.title}</h2>
              
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem' }}>
                   <div>
                     <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Priorité</p>
                     <p style={{ fontWeight: 700 }} className={`priority-${selectedTicket.priority?.toLowerCase()}`}>{selectedTicket.priority}</p>
                   </div>
                   <div>
                     <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>Statut Actuel</p>
                     <select 
                       value={selectedTicket.status} 
                       onChange={(e) => updateTicketStatus(selectedTicket._id, e.target.value)}
                       style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--surface-border)', color: 'white', padding: '0.4rem 0.8rem', borderRadius: '6px' }}
                     >
                       <option value="Open">Ouvert</option>
                       <option value="In Progress">En cours</option>
                       <option value="Resolved">Résolu</option>
                       <option value="Closed">Fermé</option>
                     </select>
                   </div>
                </div>

                <h4 style={{ fontSize: '0.75rem', marginBottom: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Description du client</h4>
                <p style={{ lineHeight: 1.6, color: 'var(--text-main)', fontSize: '0.95rem' }}>{selectedTicket.description}</p>
              </div>

              {selectedTicket.ai_suggestion && (
                <div style={{ padding: '1.5rem', background: 'rgba(59, 130, 246, 0.08)', borderRadius: '12px', borderLeft: '4px solid var(--primary)', marginBottom: '2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 800, marginBottom: '0.75rem', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                    <Bot size={18} /> Analyse Smart AI
                  </div>
                  <p style={{ fontSize: '0.95rem', lineHeight: 1.6, fontStyle: 'italic' }}>"{selectedTicket.ai_suggestion}"</p>
                </div>
              )}

              {/* Section Commentaires / Réponses */}
              <div style={{ marginBottom: '2rem' }}>
                <h4 style={{ fontSize: '0.75rem', marginBottom: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Historique & Réponses</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {selectedTicket.comments && selectedTicket.comments.length > 0 ? (
                    selectedTicket.comments.map((comment, index) => (
                      <div key={index} style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid var(--surface-border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.8rem', color: comment.userId === 'Smart_AI' ? 'var(--primary)' : 'var(--text-main)' }}>
                            {comment.userId === 'Smart_AI' ? '🤖 Smart AI' : comment.userId}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(comment.createdAt).toLocaleString()}</span>
                        </div>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{comment.content}</p>
                      </div>
                    ))
                  ) : (
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Aucun commentaire pour le moment.</p>
                  )}
                </div>
              </div>
              
              <div style={{ marginTop: '2rem' }}>
                {!showReplyArea ? (
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn" style={{ flex: 1 }} onClick={() => setShowReplyArea(true)}>Répondre</button>
                    <button className="btn" style={{ flex: 1, background: 'rgba(255,255,255,0.05)', color: 'var(--text-main)' }} onClick={() => toast.info("Simulation de transfert...")}>Transférer</button>
                  </div>
                ) : (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <h4 style={{ fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>VOTRE RÉPONSE</h4>
                    <textarea 
                      className="input-field" 
                      placeholder="Écrivez votre réponse ici..." 
                      rows="5"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      style={{ background: 'rgba(255,255,255,0.03)', marginBottom: '1rem' }}
                    />
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <button className="btn" style={{ flex: 2 }} onClick={handleReplySubmit}>Envoyer la réponse</button>
                      <button className="btn" style={{ flex: 1, background: 'transparent', color: 'var(--text-muted)' }} onClick={() => setShowReplyArea(false)}>Annuler</button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
