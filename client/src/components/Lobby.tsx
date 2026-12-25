import { useRef, useState, type ChangeEvent } from 'react';
import type { LobbyView } from '@bang/shared';
import { resizeProfileImage } from '../utils/image';
import { Avatar } from './Avatar';
import { IconExit, RoleEmblem } from './WesternIcons';

interface LobbyProps {
  lobby: LobbyView;
  myPlayerId: string;
  onUpdateAvatar: (avatar: string | null) => void;
  onError: (msg: string) => void;
  onStartGame: () => void;
  onLeaveRoom: () => void;
}

export function Lobby({
  lobby,
  myPlayerId,
  onUpdateAvatar,
  onError,
  onStartGame,
  onLeaveRoom,
}: LobbyProps) {
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isHost = lobby.hostId === myPlayerId;
  const canStart =
    lobby.players.length >= lobby.minPlayers &&
    lobby.players.length <= lobby.maxPlayers;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(lobby.roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const dataUrl = await resizeProfileImage(file);
      onUpdateAvatar(dataUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : '이미지를 처리할 수 없습니다.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg surface-wood rounded-xl p-6 sm:p-7 backdrop-blur-sm">
        <div className="flex items-start justify-between gap-4 border-b border-[#7c5c28]/35 pb-4 mb-5">
          <div>
            <p className="font-serif-kr text-[11px] font-bold tracking-[0.18em] text-[#b99d76]">
              살룬 대기실 · 테이블 코드
            </p>
            <div className="mt-1.5 flex items-center gap-3">
              <span className="font-western text-4xl tracking-[0.14em] text-[#e6c278] drop-shadow-[0_2px_0_rgba(0,0,0,0.85)]">
                {lobby.roomId}
              </span>
              <button
                type="button"
                onClick={copyCode}
                className="btn-leather rounded px-2.5 py-1 text-xs font-semibold cursor-pointer"
              >
                {copied ? '복사됨' : '코드 복사'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onLeaveRoom}
            className="btn-leather inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <IconExit className="h-3.5 w-3.5" />
            <span>나가기</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="mb-6">
          <div className="flex items-center justify-between text-xs text-[#bfa786] mb-2.5 font-serif-kr">
            <span className="font-bold">참석 총잡이 명단</span>
            <span>
              {lobby.players.length} / {lobby.maxPlayers}명 (최소 {lobby.minPlayers}명)
            </span>
          </div>
          <ul className="space-y-2">
            {lobby.players.map((p, idx) => {
              const isMe = p.id === myPlayerId;
              return (
                <li
                  key={p.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 sm:px-4 py-2.5 ${
                    isMe
                      ? 'surface-leather ring-1 ring-[#c89b4b]/60'
                      : 'border-[#6e563c]/40 bg-[#17110d]/75'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-xs text-[#9c8467]">
                      #{idx + 1}
                    </span>
                    <Avatar nickname={p.nickname} avatar={p.avatar} size="sm" />
                    <span className="truncate font-serif-kr font-bold text-sm text-[#f3e6cd]">
                      {p.nickname}
                    </span>
                    {isMe && (
                      <span className="shrink-0 rounded-sm border border-[#c89b4b]/50 bg-[#c89b4b]/20 px-1.5 py-px text-[10px] font-bold text-[#f0cf88]">
                        나
                      </span>
                    )}
                    {p.id === lobby.hostId && (
                      <span className="shrink-0 inline-flex items-center gap-1 rounded-sm border border-[#c89b4b]/40 bg-[#3a2a19] px-1.5 py-px text-[10px] font-bold text-[#e6c278]">
                        <RoleEmblem role="SHERIFF" className="h-3 w-3" />
                        <span>방장</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isMe && (
                      <>
                        <button
                          type="button"
                          disabled={uploading}
                          onClick={() => fileInputRef.current?.click()}
                          className="btn-leather rounded px-2 py-0.5 text-[11px] font-medium cursor-pointer"
                        >
                          {uploading ? '...' : '초상화'}
                        </button>
                        {p.avatar && (
                          <button
                            type="button"
                            onClick={() => onUpdateAvatar(null)}
                            className="rounded border border-[#6e563c]/50 px-1.5 py-0.5 text-[11px] text-[#baa282] hover:text-[#f0dfc2] cursor-pointer"
                          >
                            삭제
                          </button>
                        )}
                      </>
                    )}
                    <span
                      className={`text-[11px] font-semibold ${
                        p.connected ? 'text-[#7ab385]' : 'text-[#8c7a64]'
                      }`}
                    >
                      {p.connected ? '대기 중' : '연결 끊김'}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {isHost ? (
          <div className="space-y-2">
            <button
              type="button"
              disabled={!canStart}
              onClick={onStartGame}
              className="btn-brass w-full min-h-[44px] rounded px-4 py-3 font-serif-kr text-sm font-black tracking-wide disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              결투 시작
            </button>
            {!canStart && (
              <p className="text-center text-xs text-[#b59c7b]">
                4명 이상 모여야 게임을 시작할 수 있습니다.
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-[#7c5c28]/35 bg-[#150f0b]/75 py-3 text-center font-serif-kr text-sm text-[#c4ad8b]">
            방장이 결투를 시작하기를 기다리는 중...
          </div>
        )}
      </div>
    </div>
  );
}
