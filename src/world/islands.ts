type Habitat = {
  landmark: string
  ride: string
  sites: readonly [string, string, string, string]
  fish: readonly [string, string, string]
  ground: number
  roughness: number
}

export const islands = {
  moon: {
    landmark:'고요의 분화구', ride:'별빛 야간열차',
    sites:['유성 관측대','월석 능선','달그늘 기지','별모래 웅덩이'],
    fish:['월광유영어','은하꼬리','초승비늘'],ground:0x9892b7,roughness:.96
  },
  lava: {
    landmark: '흑요석 분화구', ride: '용암 드래곤',
    sites: ['용암 폭포', '현무암 계단', '유황 온천', '잿빛 폐광'],
    fish: ['불씨망둑', '흑요장어', '마그마가오리'], ground: 0x684942, roughness: 0.72
  },
  sky: {
    landmark: '바람의 종탑', ride: '비행 범선',
    sites: ['구름다리', '공중 정원', '빗물 연못', '상승 기류'],
    fish: ['구름날치', '노을송사리', '번개꼬리'], ground: 0xb4dba8, roughness: 0.95
  },
  ice: {
    landmark: '오로라 빙궁', ride: '얼음 피닉스',
    sites: ['빙판 호수', '얼음 동굴', '눈꽃 능선', '빙하 틈'],
    fish: ['눈꽃빙어', '서리연어', '유리넙치'], ground: 0xb6e5f5, roughness: 0.25
  },
  amazon: {
    landmark: '폭포 뒤 신전', ride: '뗏목',
    sites: ['이끼 계단', '수련 늪', '덩굴길', '급류'],
    fish: ['수련베타', '황금피라냐', '덩굴메기'], ground: 0x68954d, roughness: 0.83
  },
  deep: {
    landmark: '빛나는 난파선', ride: '잠수정',
    sites: ['산호 미로', '열수구', '해초 숲', '진주 동굴'],
    fish: ['별빛아귀', '산호해마', '등불곰치'], ground: 0x396480, roughness: 0.64
  },
  desert: {
    landmark: '모래시계 탑', ride: '비행 양탄자',
    sites: ['오아시스', '유리 사구', '붉은 협곡', '지하 수로'],
    fish: ['달빛잉어', '모래복어', '선인장붕어'], ground: 0xedbb71, roughness: 0.97
  },
  squirrel: {
    landmark: '도토리 거목', ride: '날다람쥐',
    sites: ['나무집', '솔방울 다리', '밤송이 언덕', '개암 개울'],
    fish: ['도토리피라미', '밤톨볼락', '솔잎미꾸리'], ground: 0xb08a56, roughness: 0.89
  }
} as const satisfies Record<string, Habitat>

export type IslandId = keyof typeof islands
