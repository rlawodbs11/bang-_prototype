import { useEffect, useId, useRef } from 'react';
import {
  WESTERN_BACKGROUNDS,
  type BgPreference,
  type WesternBackground,
} from '../utils/backgrounds';
import { closeTopLayer } from '../utils/topLayer';
import { IconCheck, IconClose, IconImage, IconShuffle } from './WesternIcons';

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

    const handleCancel = (event: Event) => {
      event.preventDefault();
      void closeTopLayer(dialog);
    };
    dialog.addEventListener('cancel', handleCancel);

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!isDialogContent) {
        void closeTopLayer(dialog);
      }
    };

    const needsLightDismissFallback = !('closedBy' in HTMLDialogElement.prototype);
    if (needsLightDismissFallback) {
      dialog.addEventListener('click', handleBackdropClick);
    }

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      if (needsLightDismissFallback) {
        dialog.removeEventListener('click', handleBackdropClick);
      }
    };
  }, []);

  const handleCloseClick = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      void closeTopLayer(dialog);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, unknown>)}
      aria-labelledby={titleId}
      onClose={onClose}
      className="bang-dialog m-auto w-[min(94vw,58rem)] max-h-[86vh] rounded-xl surface-wood p-0 text-[#ede0c8]"
    >
      <div className="flex max-h-[86vh] flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 border-b border-[#7c5c28]/35 pb-3 mb-3">
          <div>
            <h2
              id={titleId}
              className="inline-flex items-center gap-2 font-serif-kr text-base sm:text-lg font-black text-[#e6c278]"
            >
              <IconImage className="h-4 w-4 text-[#c89b4b]" />
              <span>서부시대 배경 화집 (21종)</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#baa282]">
              현재 적용: <strong className="text-[#f0cf88]">#{activeBg.num} {activeBg.name}</strong>{' '}
              — {activeBg.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCloseClick}
            className="btn-leather shrink-0 inline-flex items-center gap-1 rounded px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <IconClose className="h-3.5 w-3.5" />
            <span>닫기</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectPref('AUTO')}
              className={`inline-flex items-center gap-1 rounded px-3 py-1.5 font-serif-kr text-xs font-bold cursor-pointer ${
                bgPref === 'AUTO' ? 'btn-brass' : 'btn-leather'
              }`}
            >
              {bgPref === 'AUTO' && <IconCheck className="h-3.5 w-3.5" />}
              <span>방마다 자동 배정</span>
            </button>
            <button
              type="button"
              onClick={onRandom}
              className="btn-leather inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-serif-kr text-xs font-semibold cursor-pointer"
            >
              <IconShuffle className="h-3.5 w-3.5 text-[#e3be76]" />
              <span>무작위 배경</span>
            </button>
          </div>
          <span className="text-[11px] text-[#a99071]">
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
                className={`group relative overflow-hidden rounded-lg border text-left transition cursor-pointer ${
                  isActive
                    ? 'border-[#e3be76] ring-2 ring-[#e3be76]/45 bg-[#2a1e14]'
                    : 'border-[#6e563c]/50 bg-[#150f0b]/85 hover:border-[#c89b4b]/80'
                }`}
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#140f0c]">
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
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140f0c]/85 via-transparent to-[#140f0c]/30" />
                  <span className="absolute top-2 left-2 rounded-sm border border-[#c89b4b]/50 bg-[#140f0c]/85 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#e6c278]">
                    #{bg.num}
                  </span>
                  {isActive && (
                    <span className="absolute top-2 right-2 rounded-sm bg-[#c89b4b] px-1.5 py-0.5 text-[10px] font-black text-[#1c130d]">
                      {isPinned ? '고정됨' : '적용 중'}
                    </span>
                  )}
                </div>
                <div className="p-2.5">
                  <p className="font-serif-kr text-xs font-bold text-[#f2e5cb] truncate">
                    {bg.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#a99071] truncate">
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
