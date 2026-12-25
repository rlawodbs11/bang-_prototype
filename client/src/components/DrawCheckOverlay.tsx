import type { CheckResult } from '@bang/shared';
import { CHECK_REASON_LABELS } from '../utils/gameHelpers';
import { WesternCard } from './WesternCard';

interface DrawCheckOverlayProps {
  check: CheckResult;
  checkerName: string;
}

function getOutcomeLabel(check: CheckResult): string {
  if (check.reason === 'BARREL') {
    return check.success ? '빗나감 · 회피 성공' : '판정 실패';
  }
  if (check.reason === 'JAIL') {
    return check.success ? '탈출 성공' : '수감 · 턴 스킵';
  }
  return check.success ? '불발 · 생존' : '폭발! -3 HP';
}

export function DrawCheckOverlay({
  check,
  checkerName,
}: DrawCheckOverlayProps) {
  const outcomeLabel = getOutcomeLabel(check);

  return (
    <div
      key={check.seq}
      className="pointer-events-none fixed inset-x-0 top-16 sm:top-20 z-40 flex flex-col items-center px-4 animate-bang-card-pop"
    >
      <div className="surface-leather rounded-xl px-5 py-3.5 flex flex-col items-center gap-2.5 max-w-xs w-full">
        <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] uppercase text-[#e3be76]">
          <span>{CHECK_REASON_LABELS[check.reason]} 판정</span>
          <span className="text-[#8e7453]">·</span>
          <span className="font-serif-kr text-[#f1e4c9] normal-case tracking-normal">
            {checkerName}
          </span>
        </div>

        {/* 3D Flipping Authentic 2:3 Playing Card */}
        <div className="perspective-1000 w-[122px] h-[178px]">
          <div className="relative w-full h-full preserve-3d animate-bang-flip">
            {/* Back face */}
            <div className="absolute inset-0 backface-hidden rotate-y-180 card-back-western rounded-[9px] flex flex-col items-center justify-center">
              <span className="font-western text-lg text-[#e3be76] tracking-wider">
                BANG!
              </span>
            </div>

            {/* Front face */}
            <div className="absolute inset-0 backface-hidden">
              {check.card ? (
                <WesternCard card={check.card} size="md" />
              ) : (
                <div className="w-full h-full surface-parchment rounded-[9px] flex items-center justify-center text-xs font-bold text-[#5a4636]">
                  카드 없음
                </div>
              )}
            </div>
          </div>
        </div>

        <div
          className={`rounded border px-3 py-1 text-xs font-black tracking-wide animate-bang-stamp ${
            check.success
              ? 'border-[#73a27d] bg-[#2a4a33]/90 text-[#dff1e2]'
              : 'border-[#c85b52] bg-[#6e1c18]/95 text-[#fbe3df]'
          }`}
        >
          {outcomeLabel}
        </div>
      </div>
    </div>
  );
}
