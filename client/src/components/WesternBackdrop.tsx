import type { WesternBackground } from '../utils/backgrounds';

interface WesternBackdropProps {
  background: WesternBackground;
  variant: 'menu' | 'game';
}

export function WesternBackdrop({ background, variant }: WesternBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#140f0c]"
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
          <div className="absolute inset-0 bg-gradient-to-b from-[#120c08]/62 via-[#120c08]/38 to-[#1c1009]/78" />
          <div className="absolute inset-0 bg-radial from-transparent via-[#140e0a]/18 to-[#100a07]/76" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-[#120c08]/60 via-[#120c08]/18 to-[#0e0906]/82" />
          <div className="absolute inset-0 bg-radial from-transparent via-[#140d08]/22 to-[#0d0805]/80" />
        </>
      )}
    </div>
  );
}
