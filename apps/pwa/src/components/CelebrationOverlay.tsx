import React, { useEffect } from 'react';

interface CelebrationOverlayProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

const CONFETTI_PIECES = [
  { left: '12%', color: '#A8D8FF', delay: '0s', rot: '-25deg' },
  { left: '22%', color: '#0ECB81', delay: '0.06s', rot: '35deg' },
  { left: '32%', color: '#FCD535', delay: '0.12s', rot: '-40deg' },
  { left: '42%', color: '#60A5FA', delay: '0.04s', rot: '20deg' },
  { left: '52%', color: '#F472B6', delay: '0.1s', rot: '-15deg' },
  { left: '62%', color: '#A8D8FF', delay: '0.02s', rot: '45deg' },
  { left: '72%', color: '#0ECB81', delay: '0.08s', rot: '-30deg' },
  { left: '82%', color: '#FCD535', delay: '0.14s', rot: '25deg' },
  { left: '18%', color: '#60A5FA', delay: '0.18s', rot: '50deg' },
  { left: '48%', color: '#0ECB81', delay: '0.16s', rot: '-50deg' },
  { left: '68%', color: '#F472B6', delay: '0.2s', rot: '15deg' },
  { left: '88%', color: '#A8D8FF', delay: '0.05s', rot: '-20deg' },
];

function playAchievementChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 -> E5 -> G5 -> C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.08;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  } catch {
    // Ignore if audio is blocked by browser autoplay policy
  }
}

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({
  visible,
  title,
  subtitle,
  onClose,
}) => {
  useEffect(() => {
    if (!visible) return;
    playAchievementChime();
    const timer = setTimeout(onClose, 2400);
    return () => clearTimeout(timer);
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div className="celebration-backdrop" onClick={onClose}>
      <div className="confetti-layer" aria-hidden="true">
        {CONFETTI_PIECES.map((p, idx) => (
          <span
            key={idx}
            className="confetti-piece"
            style={{
              left: p.left,
              backgroundColor: p.color,
              animationDelay: p.delay,
              transform: `rotate(${p.rot})`,
            }}
          />
        ))}
      </div>

      <div className="celebration-card" onClick={(e) => e.stopPropagation()}>
        <div className="celebration-glow">
          <img
            src="/bebe_feliz.png"
            alt="Amelia celebrando"
            className="celebration-avatar"
          />
        </div>
        <h3 className="celebration-title">{title}</h3>
        {subtitle && <p className="celebration-sub">{subtitle}</p>}
        <button className="btn-primary" style={{ width: '100%' }} onClick={onClose}>
          ¡Genial!
        </button>
      </div>
    </div>
  );
};
