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

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) {
        setMessage(error.message);
        setBusy(false);
      }
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : 'Error al iniciar con Google.'
      );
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

      <button
        type="button"
        disabled={busy}
        onClick={() => void handleGoogleSignIn()}
        style={{
          width: '100%',
          minHeight: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          background: '#ffffff',
          color: 'var(--ink)',
          border: '1px solid var(--border)',
          borderRadius: 8,
          fontFamily: 'inherit',
          fontSize: 14,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
          />
        </svg>
        <span>Continuar con Google</span>
      </button>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          color: 'var(--muted)',
          fontSize: 12,
        }}
      >
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        <span>o con correo</span>
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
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
