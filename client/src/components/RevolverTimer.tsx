interface RevolverTimerProps {
  remainingSeconds: number;
  totalSeconds?: number;
}

export function RevolverTimer({
  remainingSeconds,
  totalSeconds = 20,
}: RevolverTimerProps) {
  const clamped = Math.max(0, Math.min(totalSeconds, remainingSeconds));
  const ratio = totalSeconds > 0 ? clamped / totalSeconds : 0;
  const urgent = clamped <= 5;
  const r = 19;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - ratio);
  const rotation = (totalSeconds - clamped) * 30;

  return (
    <div
      className={`relative flex h-12 w-12 shrink-0 items-center justify-center ${
        urgent ? 'text-[#e1554c]' : 'text-[#e3be76]'
      }`}
      aria-label={`남은 응답 시간 ${clamped}초`}
    >
      <svg viewBox="0 0 48 48" className="h-12 w-12">
        {/* Progress ring */}
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="#1b120e"
          stroke="rgba(200,155,75,0.22)"
          strokeWidth="3.2"
        />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke={urgent ? '#c83b32' : '#c89b4b'}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 24 24)"
          style={{ transition: 'stroke-dashoffset 0.25s linear' }}
        />

        {/* Revolving 6-chamber cylinder motif */}
        <g
          transform={`rotate(${rotation} 24 24)`}
          style={{ transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}
          opacity="0.32"
        >
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 24 + Math.cos(rad) * 10.5;
            const cy = 24 + Math.sin(rad) * 10.5;
            return (
              <circle
                key={deg}
                cx={cx}
                cy={cy}
                r="2.6"
                fill="currentColor"
              />
            );
          })}
        </g>
      </svg>

      <span className="absolute font-western text-sm leading-none tracking-tight">
        {clamped}
      </span>
    </div>
  );
}
