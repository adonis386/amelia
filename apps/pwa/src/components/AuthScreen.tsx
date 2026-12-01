import React, { useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

interface AuthScreenProps {
  supabase: SupabaseClient;
  onContinueLocal: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  supabase,
  onContinueLocal,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 6) {
      setMessage('Ingresa un correo válido y una contraseña de al menos 6 caracteres.');
      return;
    }

    setBusy(true);
    setMessage(null);
    try {
      const res =
        mode === 'login'
          ? await supabase.auth.signInWithPassword({
              email: email.trim(),
              password,
            })
          : await supabase.auth.signUp({
              email: email.trim(),
              password,
              options: {
                emailRedirectTo: window.location.origin,
              },
            });

      if (res.error) {
        setMessage(res.error.message);
      } else if (mode === 'signup' && !res.data.session) {
        setMessage(
          '¡Cuenta creada! Revisa tu correo para confirmar y luego inicia sesión.'
        );
        setMode('login');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="app-shell"
      style={{
        justifyContent: 'center',
        padding: 24,
        gap: 20,
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <img
          src="/bebe_feliz.png"
          alt="Amelia"
          style={{ width: 84, height: 84, objectFit: 'contain' }}
        />
        <h1 style={{ fontSize: 24, margin: '8px 0 4px', letterSpacing: -0.5 }}>
          Amelia
        </h1>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
          Finanzas multimoneda, POS e IA en la nube
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 6,
          background: 'var(--surface-subtle)',
          padding: 4,
          borderRadius: 8,
          border: '1px solid var(--border)',
        }}
      >
        <button
          type="button"
          className="btn-secondary"
          style={{
            background: mode === 'signup' ? '#ffffff' : 'transparent',
            borderColor: mode === 'signup' ? 'var(--primary)' : 'transparent',
          }}
          onClick={() => {
            setMode('signup');
            setMessage(null);
          }}
        >
          Crear cuenta
        </button>
        <button
          type="button"
          className="btn-secondary"
          style={{
            background: mode === 'login' ? '#ffffff' : 'transparent',
            borderColor: mode === 'login' ? 'var(--primary)' : 'transparent',
          }}
          onClick={() => {
            setMode('login');
            setMessage(null);
          }}
        >
          Iniciar sesión
        </button>
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
      >
        <input
          className="input"
          type="email"
          placeholder="Correo electrónico"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="input"
          type="password"
          placeholder="Contraseña (mín. 6 caracteres)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {message && (
          <div
            style={{
              fontSize: 12,
              padding: 10,
              borderRadius: 8,
              background: 'var(--primary-soft)',
              color: 'var(--on-primary)',
            }}
          >
            {message}
          </div>
        )}

        <button
          type="submit"
          className="btn-primary"
          disabled={busy}
          style={{ minHeight: 44, fontSize: 14 }}
        >
          {busy
            ? 'Procesando...'
            : mode === 'signup'
              ? 'Crear mi cuenta gratis'
              : 'Entrar a mi cuenta'}
        </button>
      </form>

      <button
        type="button"
        className="btn-secondary"
        onClick={onContinueLocal}
        style={{ width: '100%' }}
      >
        Continuar sin cuenta (solo local)
      </button>
    </div>
  );
};
