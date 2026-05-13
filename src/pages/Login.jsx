import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, LogIn, UserPlus, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';

const loginSchema = z.object({
  email: z.string().email('Adresse email invalide'),
  password: z.string().min(6, 'Le mot de passe doit faire au moins 6 caractères')
});

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data) => {
    setLoading(true);
    const endpoint = isLogin ? '/login' : '/register';
    const url = `http://localhost:3000/api/auth${endpoint}`;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      const result = await res.json();
      
      if (!res.ok) throw new Error(result.error || 'Une erreur est survenue');

      if (isLogin) {
        localStorage.setItem('token', result.token);
        localStorage.setItem('role', result.role);
        localStorage.setItem('name', result.name);
        localStorage.setItem('createdAt', result.createdAt);
        localStorage.setItem('email', data.email);
        toast.success("Content de vous revoir !");
        navigate('/dashboard');
      } else {
        setIsLogin(true);
        reset();
        toast.success('Compte créé ! Connectez-vous maintenant.');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Background Decorative Elements */}
      <div style={{ 
        position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', 
        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)', 
        filter: 'blur(100px)', zIndex: 0 
      }} />
      <div style={{ 
        position: 'absolute', bottom: '-10%', right: '-10%', width: '40%', height: '40%', 
        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)', 
        filter: 'blur(100px)', zIndex: 0 
      }} />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, cubicBezier: [0.16, 1, 0.3, 1] }}
        className="glass-panel auth-card"
        style={{ zIndex: 1, position: 'relative', border: '1px solid rgba(255,255,255,0.08)', padding: '3rem' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <motion.div 
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            style={{ 
              display: 'inline-flex', padding: '1rem', background: 'var(--primary)', 
              borderRadius: '20px', marginBottom: '1.5rem', boxShadow: '0 0 30px rgba(59, 130, 246, 0.4)' 
            }}
          >
            <Sparkles color="white" size={40} />
          </motion.div>
          <h1 className="auth-title" style={{ fontSize: '2.25rem', marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>Smart Support</h1>
          <p className="auth-subtitle" style={{ fontSize: '1rem' }}>L'assistance intelligente réinventée.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Email Professionnel</label>
            <input 
              type="email" 
              className="input-field" 
              placeholder="votre@exemple.com"
              {...register('email')}
              style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem' }}
            />
            {errors.email && <p className="text-danger">{errors.email.message}</p>}
          </div>
          <div className="form-group">
            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Mot de passe</label>
            <input 
              type="password" 
              className="input-field" 
              placeholder="••••••••"
              {...register('password')}
              style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem' }}
            />
            {errors.password && <p className="text-danger">{errors.password.message}</p>}
          </div>

          <motion.button 
            whileHover={{ scale: 1.02, boxShadow: '0 10px 25px rgba(59, 130, 246, 0.3)' }}
            whileTap={{ scale: 0.98 }}
            type="submit" 
            className="btn" 
            style={{ width: '100%', marginTop: '1rem', padding: '1.1rem', fontSize: '1rem', borderRadius: '12px' }} 
            disabled={loading}
          >
            {loading ? 'Traitement...' : (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', justifyContent: 'center' }}>
                {isLogin ? <><LogIn size={20} /> Connexion</> : <><UserPlus size={20} /> Créer un compte</>}
                <ArrowRight size={18} />
              </span>
            )}
          </motion.button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <button 
            type="button"
            onClick={() => { setIsLogin(!isLogin); reset(); }}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}
          >
            {isLogin ? "S'inscrire sur la plateforme" : "Retourner à la connexion"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
