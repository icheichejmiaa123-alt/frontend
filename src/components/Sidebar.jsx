import React from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  BarChart3, 
  Settings, 
  LogOut, 
  Sparkles,
  ShieldAlert,
  HelpCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const SidebarItem = ({ icon: Icon, label, active, onClick, color, disabled }) => (
  <motion.div
    whileHover={{ x: disabled ? 0 : 4 }}
    whileTap={{ scale: disabled ? 1 : 0.98 }}
    onClick={disabled ? null : onClick}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      padding: '0.85rem 1.25rem',
      borderRadius: '12px',
      cursor: disabled ? 'not-allowed' : 'pointer',
      background: active ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
      color: active ? 'var(--primary)' : (color || 'var(--text-muted)'),
      opacity: disabled ? 0.4 : 1,
      transition: 'all 0.2s ease',
      fontWeight: active ? 600 : 500,
    }}
  >
    <Icon size={20} />
    <span style={{ fontSize: '0.95rem' }}>{label}</span>
    {active && (
      <motion.div 
        layoutId="activeIndicator"
        style={{ marginLeft: 'auto', width: '4px', height: '18px', borderRadius: '4px', background: 'var(--primary)' }} 
      />
    )}
  </motion.div>
);

export default function Sidebar({ activeTab, setActiveTab, onLogout }) {
  const role = localStorage.getItem('role');
  const navigate = useNavigate();

  return (
    <div style={{ 
      width: '280px', 
      background: 'rgba(10, 10, 12, 0.95)', 
      borderRight: '1px solid var(--surface-border)',
      display: 'flex',
      flexDirection: 'column',
      padding: '2rem 1.5rem',
      backdropFilter: 'blur(20px)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem', paddingLeft: '0.5rem' }}>
        <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '10px' }}>
          <Sparkles color="white" size={24} />
        </div>
        <span style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
          Smart Support
        </span>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.2)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem', paddingLeft: '0.5rem' }}>
          Menu Principal
        </p>
        <SidebarItem 
          icon={LayoutDashboard} 
          label="Dashboard" 
          active={activeTab === 'tickets'} 
          onClick={() => { setActiveTab('tickets'); navigate('/dashboard'); }} 
        />
        <SidebarItem 
          icon={PlusCircle} 
          label="Nouveau Ticket" 
          onClick={() => navigate('/tickets/new')} 
          active={window.location.pathname === '/tickets/new'}
          color="var(--success)"
        />
        <SidebarItem 
          icon={BarChart3} 
          label="Statistiques" 
          active={activeTab === 'analytics'} 
          onClick={() => setActiveTab('analytics')} 
        />

        {role === 'admin' && (
          <div style={{ marginTop: '2rem' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.2)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem', paddingLeft: '0.5rem' }}>
              Administration
            </p>
            <SidebarItem 
              icon={ShieldAlert} 
              label="Espace Admin" 
              active={activeTab === 'admin'} 
              onClick={() => window.location.href = '/admin'} 
              color="#ef4444" 
            />
          </div>
        )}
      </div>
      
      <div style={{ borderTop: '1px solid var(--surface-border)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '1rem', 
          padding: '1rem', 
          background: 'rgba(255,255,255,0.03)', 
          borderRadius: '12px',
          marginBottom: '1rem',
          border: '1px solid rgba(255,255,255,0.05)'
        }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            borderRadius: '10px', 
            background: 'linear-gradient(135deg, var(--primary), #8b5cf6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '1.2rem',
            color: 'white',
            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
          }}>
            {(localStorage.getItem('name') || localStorage.getItem('email') || 'U')[0].toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              {localStorage.getItem('name') || 'Utilisateur'}
            </p>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '2px' }}>
              {localStorage.getItem('email')}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span className="badge" style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)' }}>
                {localStorage.getItem('role') || 'Membre'}
              </span>
              {localStorage.getItem('createdAt') && (
                <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.2)' }}>
                  Dès {new Date(localStorage.getItem('createdAt')).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
                </span>
              )}
            </div>
          </div>
        </div>
        <SidebarItem icon={HelpCircle} label="Aide & Support" disabled />
        <SidebarItem icon={Settings} label="Paramètres" disabled />
        <SidebarItem icon={LogOut} label="Déconnexion" onClick={onLogout} color="#94a3b8" />
      </div>
    </div>
  );
}
