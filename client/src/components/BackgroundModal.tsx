import { useEffect, useId, useRef } from 'react';
import {
  WESTERN_BACKGROUNDS,
  type BgPreference,
  type WesternBackground,
} from '../utils/backgrounds';

interface BackgroundModalProps {
  activeBg: WesternBackground;
  bgPref: BgPreference;
  hasRoom: boolean;
  onSelectPref: (pref: BgPreference) => void;
  onRandom: () => void;
  onClose: () => void;
}

export function BackgroundModal({
  activeBg,
  bgPref,
  hasRoom,
  onSelectPref,
  onRandom,
  onClose,
}: BackgroundModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const handleBackdropClick = (event: MouseEvent) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isDialogContent) {
          dialog.close();
        }
      };

      dialog.addEventListener('click', handleBackdropClick);
      return () => dialog.removeEventListener('click', handleBackdropClick);
    }
  }, []);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, unknown>)}
      aria-labelledby={titleId}
      onClose={onClose}
      className="bang-dialog m-auto w-[min(94vw,58rem)] max-h-[86vh] rounded-2xl border border-amber-600/50 bg-stone-900 p-0 text-stone-100 shadow-2xl"
    >
      <div className="flex max-h-[86vh] flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 border-b border-stone-800 pb-3 mb-3">
          <div>
            <h2
              id={titleId}
              className="text-base sm:text-lg font-black text-amber-300"
            >
              🌵 서부시대 배경 테마 선택 (21종)
            </h2>
            <p className="mt-0.5 text-xs text-stone-400">
              현재 적용 중: <strong className="text-amber-200">#{activeBg.num} {activeBg.name}</strong>{' '}
              — {activeBg.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="shrink-0 rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-700 cursor-pointer"
          >
            닫기
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectPref('AUTO')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                bgPref === 'AUTO'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-stone-700 bg-stone-800/80 text-stone-300 hover:bg-stone-700'
              }`}
            >
              {bgPref === 'AUTO' ? '✓ ' : ''}방마다 자동 배정
            </button>
            <button
              type="button"
              onClick={onRandom}
              className="rounded-lg border border-amber-600/50 bg-amber-950/50 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-900/60 cursor-pointer"
            >
              🎲 무작위 배경
            </button>
          </div>
          <span className="text-[11px] text-stone-400">
            {bgPref === 'AUTO'
              ? hasRoom
                ? '이 방 코드에 맞춘 서부 배경이 자동 적용되었습니다.'
                : '방에 입장하면 방 코드마다 다른 서부 배경이 자동 적용됩니다.'
              : '선택한 배경이 이 기기에 고정 저장됩니다.'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto pr-1 scrollbar-thin">
          {WESTERN_BACKGROUNDS.map((bg) => {
            const isActive = activeBg.id === bg.id;
            const isPinned = bgPref === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => onSelectPref(bg.id)}
                className={`group relative overflow-hidden rounded-xl border text-left transition cursor-pointer ${
                  isActive
                    ? 'border-amber-400 ring-2 ring-amber-400/40 bg-amber-950/30'
                    : 'border-stone-700/80 bg-stone-950/70 hover:border-amber-600/60'
                }`}
              >
                <div className="relative aspect-video w-full overflow-hidden bg-stone-950">
                  <picture>
                    <source srcSet={bg.webp} type="image/webp" />
                    <img
                      src={bg.jpg}
                      alt={bg.name}
                      loading="lazy"
                      width={320}
                      height={180}
                      className="aspect-video w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </picture>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-stone-950/30" />
                  <span className="absolute top-2 left-2 rounded-md bg-stone-950/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300 border border-amber-500/30">
                    #{bg.num}
                  </span>
                  {isActive && (
                    <span className="absolute top-2 right-2 rounded-md bg-amber-500 px-1.5 py-0.5 text-[10px] font-black text-stone-950">
                      {isPinned ? '고정됨' : '적용 중'}
                    </span>
                  )}
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-bold text-stone-100 truncate">
                    {bg.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-stone-400 truncate">
                    {bg.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
