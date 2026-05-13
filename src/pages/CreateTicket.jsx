import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Send, 
  ArrowLeft, 
  Sparkles, 
  Layout, 
  AlertCircle,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import Sidebar from '../components/Sidebar';

export default function CreateTicket() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Uncategorized');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3000/api/tickets', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, description, category })
      });
      
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Erreur de création');

      toast.success("Ticket créé et envoyé à l'IA !");
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activeTab="none" onLogout={() => { localStorage.clear(); navigate('/'); }} />
      
      <main className="main-content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.05) 0%, transparent 50%)' }}>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ width: '100%', maxWidth: '800px' }}
        >
          <button 
            onClick={() => navigate('/dashboard')}
            style={{ 
              background: 'none', border: 'none', color: 'var(--text-muted)', 
              display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer',
              marginBottom: '2rem', fontWeight: 600
            }}
          >
            <ArrowLeft size={18} /> Retour au Dashboard
          </button>

          <div className="glass-panel" style={{ padding: '3rem', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
              <div>
                <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Ouvrir un nouveau ticket</h1>
                <p style={{ color: 'var(--text-muted)' }}>Décrivez votre problème et notre IA l'analysera instantanément.</p>
              </div>
              <div style={{ background: 'var(--primary)', padding: '0.75rem', borderRadius: '12px', boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)' }}>
                <Sparkles color="white" size={28} />
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="form-group">
                <label style={{ color: 'var(--text-main)', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Layout size={16} color="var(--primary)" /> Sujet de l'incident
                </label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Ex: Problème de facturation sur mon compte"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="form-group">
                  <label style={{ color: 'var(--text-main)', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <HelpCircle size={16} color="var(--primary)" /> Catégorie
                  </label>
                  <select 
                    className="input-field" 
                    value={category} 
                    onChange={(e) => setCategory(e.target.value)}
                    style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem' }}
                  >
                    <option value="Uncategorized">Non catégorisé</option>
                    <option value="Billing">Facturation</option>
                    <option value="Technical">Support Technique</option>
                    <option value="Account">Gestion du Compte</option>
                    <option value="Security">Sécurité</option>
                  </select>
                </div>
                <div className="form-group">
                  <label style={{ color: 'var(--text-main)', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ShieldCheck size={16} color="var(--primary)" /> Priorité Initiale
                  </label>
                  <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', fontSize: '0.9rem', color: 'var(--text-muted)', border: '1px solid var(--surface-border)' }}>
                    Auto-déterminée par l'IA
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label style={{ color: 'var(--text-main)', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertCircle size={16} color="var(--primary)" /> Description détaillée
                </label>
                <textarea 
                  className="input-field" 
                  placeholder="Veuillez expliquer votre problème en détail pour une meilleure analyse..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="6"
                  required
                  style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', resize: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit" 
                  className="btn" 
                  style={{ padding: '1.25rem 2.5rem', fontSize: '1.1rem', borderRadius: '12px', flex: 1 }}
                  disabled={loading}
                >
                  {loading ? 'Traitement...' : (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <Send size={20} /> Envoyer la requête
                    </span>
                  )}
                </motion.button>
              </div>
            </form>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
