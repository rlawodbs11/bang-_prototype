import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { resizeProfileImage } from '../utils/image';
import { Avatar } from './Avatar';
import { RoleEmblem } from './WesternIcons';

interface HomeProps {
  connected: boolean;
  defaultNickname: string;
  avatar: string | null;
  onAvatarChange: (avatar: string | null) => void;
  onError: (msg: string) => void;
  onCreateRoom: (nickname: string) => void;
  onJoinRoom: (roomId: string, nickname: string) => void;
}

export function Home({
  connected,
  defaultNickname,
  avatar,
  onAvatarChange,
  onError,
  onCreateRoom,
  onJoinRoom,
}: HomeProps) {
  const [nickname, setNickname] = useState(defaultNickname);
  const [roomCode, setRoomCode] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const dataUrl = await resizeProfileImage(file);
      onAvatarChange(dataUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : '이미지를 처리할 수 없습니다.');
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = () => {
    onCreateRoom(nickname);
  };

  const handleJoin = (e: FormEvent) => {
    e.preventDefault();
    onJoinRoom(roomCode.trim().toUpperCase(), nickname);
  };

  return (
    <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md surface-wood rounded-xl p-6 sm:p-8 backdrop-blur-sm">
        {/* Inner engraved frame */}
        <div className="border border-[#c89b4b]/25 rounded-lg p-5 sm:p-6 bg-[#17110d]/45">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 rounded-sm border border-[#c89b4b]/35 bg-[#1f1611] px-3 py-1 text-[11px] font-semibold text-[#d7be8f] mb-4">
              <span
                className={`h-2 w-2 rounded-full ${
                  connected ? 'bg-[#6da378]' : 'bg-[#d8a14a] animate-pulse'
                }`}
              />
              {connected ? '살룬 서버 연결됨' : '살룬 연결 중...'}
            </div>

            <div className="flex items-center justify-center gap-3 text-[#c89b4b] mb-1">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#c89b4b]/70" />
              <RoleEmblem role="SHERIFF" className="h-5 w-5" />
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#c89b4b]/70" />
            </div>

            <h1 className="font-western text-5xl tracking-[0.08em] text-[#e6c278] drop-shadow-[0_3px_0_rgba(40,22,10,0.9)]">
              BANG!
            </h1>
            <p className="mt-2 font-serif-kr text-xs tracking-[0.16em] text-[#b9a07d]">
              서부 개척시대 온라인 총격 카드 게임
            </p>
          </div>

          <div className="space-y-4">
            {/* Profile Avatar Upload */}
            <div className="flex items-center gap-3.5 surface-leather rounded-lg p-3">
              <Avatar nickname={nickname || '?'} avatar={avatar} size="lg" />
              <div className="flex-1 min-w-0">
                <p className="font-serif-kr text-xs font-bold text-[#e5cfa3] mb-1.5">
                  현상수배 초상화 (선택)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-leather rounded px-3 py-1.5 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {uploading ? '처리 중...' : '초상화 선택'}
                  </button>
                  {avatar && (
                    <button
                      type="button"
                      onClick={() => onAvatarChange(null)}
                      className="rounded border border-[#6e563c]/50 px-2.5 py-1.5 text-xs text-[#bfa786] hover:text-[#f0dfc2] cursor-pointer"
                    >
                      삭제
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="nickname"
                className="block font-serif-kr text-xs font-bold tracking-wider text-[#cfb486] mb-1.5"
              >
                총잡이 이름
              </label>
              <input
                id="nickname"
                type="text"
                maxLength={16}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="닉네임을 입력하세요"
                className="w-full rounded border border-[#7c5c28]/60 bg-[#140e0a] px-4 py-2.5 text-sm text-[#f3e6cd] placeholder-[#7c664e] focus:border-[#e3be76] focus:outline-none shadow-inner"
              />
            </div>

            <button
              type="button"
              disabled={!connected || !nickname.trim()}
              onClick={handleCreate}
              className="btn-brass w-full min-h-[44px] rounded px-4 py-2.5 font-serif-kr text-sm font-black tracking-wide disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              새 테이블 열기
            </button>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-[#7c5c28]/35" />
              <span className="mx-3 flex-shrink font-serif-kr text-[11px] text-[#9e8669]">
                또는 방 코드로 합류
              </span>
              <div className="flex-grow border-t border-[#7c5c28]/35" />
            </div>

            <form onSubmit={handleJoin} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="코드 (예: AB23)"
                className="flex-1 rounded border border-[#7c5c28]/60 bg-[#140e0a] px-3.5 py-2.5 font-mono text-sm uppercase tracking-[0.2em] text-[#f3e6cd] placeholder-[#7c664e] focus:border-[#e3be76] focus:outline-none shadow-inner"
              />
              <button
                type="submit"
                disabled={!connected || !nickname.trim() || !roomCode.trim()}
                className="btn-leather min-h-[44px] rounded px-5 py-2.5 font-serif-kr text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                합류
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
