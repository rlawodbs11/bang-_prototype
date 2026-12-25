import type { CSSProperties } from 'react';

const AMBIENT_KEY = 'bang_ambient_enabled';

export function isAmbientEnabled(): boolean {
  try {
    return localStorage.getItem(AMBIENT_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function setAmbientEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(AMBIENT_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

interface MoteSpec {
  top: string;
  size: number;
  dur: string;
  delay: string;
  opacity: number;
  driftY: string;
  warm: boolean;
}

const MOTES: readonly MoteSpec[] = [
  { top: '12%', size: 3, dur: '19s', delay: '-2s', opacity: 0.36, driftY: '-42px', warm: false },
  { top: '22%', size: 2, dur: '24s', delay: '-8s', opacity: 0.28, driftY: '-28px', warm: true },
  { top: '31%', size: 4, dur: '21s', delay: '-14s', opacity: 0.24, driftY: '-60px', warm: false },
  { top: '42%', size: 2.5, dur: '17s', delay: '-5s', opacity: 0.38, driftY: '-34px', warm: true },
  { top: '51%', size: 3, dur: '26s', delay: '-11s', opacity: 0.22, driftY: '-52px', warm: false },
  { top: '59%', size: 2, dur: '16s', delay: '-3s', opacity: 0.42, driftY: '-45px', warm: true },
  { top: '67%', size: 3.5, dur: '23s', delay: '-16s', opacity: 0.26, driftY: '-66px', warm: false },
  { top: '76%', size: 2.5, dur: '18s', delay: '-7s', opacity: 0.35, driftY: '-50px', warm: true },
  { top: '83%', size: 3, dur: '22s', delay: '-13s', opacity: 0.3, driftY: '-74px', warm: false },
  { top: '89%', size: 2, dur: '15s', delay: '-4s', opacity: 0.44, driftY: '-58px', warm: true },
  { top: '18%', size: 2, dur: '28s', delay: '-20s', opacity: 0.2, driftY: '-30px', warm: false },
  { top: '37%', size: 3, dur: '20s', delay: '-17s', opacity: 0.28, driftY: '-40px', warm: false },
  { top: '48%', size: 2, dur: '25s', delay: '-1s', opacity: 0.32, driftY: '-48px', warm: true },
  { top: '63%', size: 3, dur: '19s', delay: '-10s', opacity: 0.25, driftY: '-62px', warm: false },
  { top: '72%', size: 2, dur: '27s', delay: '-22s', opacity: 0.3, driftY: '-44px', warm: true },
  { top: '92%', size: 3.5, dur: '21s', delay: '-9s', opacity: 0.34, driftY: '-82px', warm: true },
];

export function WesternAtmosphere({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
    >
      {MOTES.map((m, idx) => {
        const style: CSSProperties & Record<string, string | number> = {
          top: m.top,
          left: 0,
          width: `${m.size}px`,
          height: `${m.size}px`,
          '--mote-dur': m.dur,
          '--mote-delay': m.delay,
          '--mote-opacity': m.opacity,
          '--mote-y': m.driftY,
        };
        return (
          <span
            key={idx}
            style={style}
            className={`absolute rounded-full animate-bang-dust ${
              m.warm ? 'bg-[#e9a452]' : 'bg-[#e5d2ab]'
            }`}
          />
        );
      })}
    </div>
  );
}
