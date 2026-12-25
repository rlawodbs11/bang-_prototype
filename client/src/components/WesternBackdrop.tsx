import type { WesternBackground } from '../utils/backgrounds';

interface WesternBackdropProps {
  background: WesternBackground;
  variant: 'menu' | 'game';
}

export function WesternBackdrop({ background, variant }: WesternBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-stone-950"
    >
      <picture>
        <source srcSet={background.webp} type="image/webp" />
        <img
          key={background.id}
          src={background.jpg}
          alt=""
          fetchPriority="high"
          className="h-full w-full object-cover object-center scale-[1.01] transition-opacity duration-500"
        />
      </picture>

      {variant === 'menu' ? (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-stone-950/65 via-stone-950/45 to-amber-950/75" />
          <div className="absolute inset-0 bg-radial from-transparent via-stone-950/20 to-stone-950/75" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-stone-950/75 via-stone-950/35 to-stone-950/82" />
          <div className="absolute inset-0 bg-radial from-amber-900/10 via-transparent to-stone-950/75" />
        </>
      )}
    </div>
  );
}
