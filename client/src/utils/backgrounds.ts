export interface WesternBackground {
  id: string;
  num: string;
  name: string;
  subtitle: string;
  webp: string;
  jpg: string;
}

export type BgPreference = 'AUTO' | string;

const STORAGE_KEY = 'bang_bg_pref';

export const WESTERN_BACKGROUNDS: readonly WesternBackground[] = [
  {
    id: 'bg-01',
    num: '01',
    name: '러프 라이더스의 돌격',
    subtitle: '프레더릭 레밍턴 · 언덕 위의 격전',
    webp: '/backgrounds/bg-01.webp',
    jpg: '/backgrounds/bg-01.jpg',
  },
  {
    id: 'bg-02',
    num: '02',
    name: '모래 위의 작전 지도',
    subtitle: '프레더릭 레밍턴 · 황야의 추적자들',
    webp: '/backgrounds/bg-02.webp',
    jpg: '/backgrounds/bg-02.jpg',
  },
  {
    id: 'bg-03',
    num: '03',
    name: '그랜드 캐니언의 석양',
    subtitle: '토머스 모란 · 붉게 타오르는 대협곡',
    webp: '/backgrounds/bg-03.webp',
    jpg: '/backgrounds/bg-03.jpg',
  },
  {
    id: 'bg-04',
    num: '04',
    name: '질주하는 역마차',
    subtitle: '프레더릭 레밍턴 · 사막 가도의 역마차 추격전',
    webp: '/backgrounds/bg-04.webp',
    jpg: '/backgrounds/bg-04.jpg',
  },
  {
    id: 'bg-05',
    num: '05',
    name: '야영지의 소동',
    subtitle: '찰스 러셀 · 모닥불과 카우보이 캠프',
    webp: '/backgrounds/bg-05.webp',
    jpg: '/backgrounds/bg-05.jpg',
  },
  {
    id: 'bg-06',
    num: '06',
    name: '남부 대평원의 기병대',
    subtitle: '프레더릭 레밍턴 · 먼지 구름 속의 질주',
    webp: '/backgrounds/bg-06.webp',
    jpg: '/backgrounds/bg-06.jpg',
  },
  {
    id: 'bg-07',
    num: '07',
    name: '모뉴먼트 밸리의 붉은 메사',
    subtitle: '나바호 사막의 거대한 사암 기둥',
    webp: '/backgrounds/bg-07.webp',
    jpg: '/backgrounds/bg-07.jpg',
  },
  {
    id: 'bg-08',
    num: '08',
    name: '보디 보안관 거리',
    subtitle: '1880년대 서부 광산 마을 유적',
    webp: '/backgrounds/bg-08.webp',
    jpg: '/backgrounds/bg-08.jpg',
  },
  {
    id: 'bg-09',
    num: '09',
    name: '황금빛 협곡의 황혼',
    subtitle: '토머스 모란 · 골든 아워의 서부 계곡',
    webp: '/backgrounds/bg-09.webp',
    jpg: '/backgrounds/bg-09.jpg',
  },
  {
    id: 'bg-10',
    num: '10',
    name: '대평원의 들소 떼',
    subtitle: '앨버트 비어슈타트 · 끝없는 서부 초원',
    webp: '/backgrounds/bg-10.webp',
    jpg: '/backgrounds/bg-10.jpg',
  },
  {
    id: 'bg-11',
    num: '11',
    name: '비처스 아일랜드의 결전',
    subtitle: '프레더릭 레밍턴 · 강변 모래톱의 총격전',
    webp: '/backgrounds/bg-11.webp',
    jpg: '/backgrounds/bg-11.jpg',
  },
  {
    id: 'bg-12',
    num: '12',
    name: '애리조나 사막 협곡',
    subtitle: '모뉴먼트 밸리의 붉은 바위산',
    webp: '/backgrounds/bg-12.webp',
    jpg: '/backgrounds/bg-12.jpg',
  },
  {
    id: 'bg-13',
    num: '13',
    name: '콜로라도 강 붉은 절벽',
    subtitle: '토머스 모란 · 와이오밍 준주의 암벽',
    webp: '/backgrounds/bg-13.webp',
    jpg: '/backgrounds/bg-13.jpg',
  },
  {
    id: 'bg-14',
    num: '14',
    name: '가장 빠른 말의 질주',
    subtitle: '프레더릭 레밍턴 · 초원 위의 기수들',
    webp: '/backgrounds/bg-14.webp',
    jpg: '/backgrounds/bg-14.jpg',
  },
  {
    id: 'bg-15',
    num: '15',
    name: '서부 변경의 만남',
    subtitle: '찰스 러셀 · 개척기 통나무 요새',
    webp: '/backgrounds/bg-15.webp',
    jpg: '/backgrounds/bg-15.jpg',
  },
  {
    id: 'bg-16',
    num: '16',
    name: '사막 언덕의 총잡이들',
    subtitle: '찰스 러셀 · 절체절명의 대치',
    webp: '/backgrounds/bg-16.webp',
    jpg: '/backgrounds/bg-16.jpg',
  },
  {
    id: 'bg-17',
    num: '17',
    name: '로키 산맥의 폭풍우',
    subtitle: '앨버트 비어슈타트 · 산봉우리와 먹구름',
    webp: '/backgrounds/bg-17.webp',
    jpg: '/backgrounds/bg-17.jpg',
  },
  {
    id: 'bg-18',
    num: '18',
    name: '옐로스톤 대협곡',
    subtitle: '토머스 모란 · 황금빛 절벽과 폭포',
    webp: '/backgrounds/bg-18.webp',
    jpg: '/backgrounds/bg-18.jpg',
  },
  {
    id: 'bg-19',
    num: '19',
    name: '모뉴먼트 밸리 황야 길',
    subtitle: '끝없이 뻗은 붉은 사막의 지평선',
    webp: '/backgrounds/bg-19.webp',
    jpg: '/backgrounds/bg-19.jpg',
  },
  {
    id: 'bg-20',
    num: '20',
    name: '골드러시 개척 초원',
    subtitle: '보디 고원의 낡은 목조 가옥과 황금 들판',
    webp: '/backgrounds/bg-20.webp',
    jpg: '/backgrounds/bg-20.jpg',
  },
  {
    id: 'bg-21',
    num: '21',
    name: '실버턴 협곡 증기 열차',
    subtitle: '산악 철도를 달리는 검은 증기 기관차',
    webp: '/backgrounds/bg-21.webp',
    jpg: '/backgrounds/bg-21.jpg',
  },
];

export function getSavedBgPref(): BgPreference {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw || raw === 'AUTO') return 'AUTO';
    return WESTERN_BACKGROUNDS.some((bg) => bg.id === raw) ? raw : 'AUTO';
  } catch {
    return 'AUTO';
  }
}

export function saveBgPref(pref: BgPreference): void {
  try {
    localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    // ignore storage errors
  }
}

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function resolveBackground(
  pref: BgPreference,
  roomId?: string
): WesternBackground {
  if (pref !== 'AUTO') {
    const match = WESTERN_BACKGROUNDS.find((bg) => bg.id === pref);
    if (match) return match;
  }

  if (roomId && roomId.trim().length > 0) {
    const idx = hashString(roomId.trim().toUpperCase()) % WESTERN_BACKGROUNDS.length;
    return WESTERN_BACKGROUNDS[idx];
  }

  return WESTERN_BACKGROUNDS[0];
}

export function pickRandomBackground(currentId: string): WesternBackground {
  const pool = WESTERN_BACKGROUNDS.filter((bg) => bg.id !== currentId);
  if (pool.length === 0) return WESTERN_BACKGROUNDS[0];
  return pool[Math.floor(Math.random() * pool.length)];
}
