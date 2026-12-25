import type { CharacterId } from '@bang/shared';
import { CharacterPortrait } from './CharacterPortrait';

interface AvatarProps {
  nickname: string;
  avatar?: string | null;
  character?: CharacterId;
  size?: 'sm' | 'md' | 'lg';
}

export function Avatar({ nickname, avatar, character, size = 'sm' }: AvatarProps) {
  return (
    <CharacterPortrait
      nickname={nickname}
      avatar={avatar}
      character={character}
      size={size}
      className="ring-1 ring-[#c89b4b]/55"
    />
  );
}
