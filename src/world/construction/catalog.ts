// Issue #64 local prototype. Prices and community construction durations are provisional.
export type Material = 'wood' | 'iron' | 'stone' | 'miles'
export type Cost=Readonly<Record<Material,number>>
export const cost=(wood=0,iron=0,stone=0,miles=0):Cost=>({wood,iron,stone,miles})
export const materials:readonly Material[]=['wood','iron','stone','miles']
export const projects={
 cafe:{name:'해변 카페',cost:cost(36,10,18,200),duration:3600_000},
 deck:{name:'공동 낚시 데크',cost:cost(44,6,10,160),duration:1800_000},
 camp:{name:'캠핑 빌리지',cost:cost(30,5,20,180),duration:3600_000},
 aquarium:{name:'공동 아쿠아리움',cost:cost(38,30,25,300),duration:7200_000},
 conservatory:{name:'공동 식물원·곤충원',cost:cost(30,20,20,240),duration:7200_000},
 reclaim:{name:'해안 간척지',cost:cost(26,18,60,300),duration:7200_000},
 tower:{name:'공동 전망 망루',cost:cost(36,20,25,280),duration:3600_000},
 park:{name:'공원·러닝 코스',cost:cost(26,8,28,180),duration:3600_000},
 cinema:{name:'야외 영화관',cost:cost(38,12,20,240),duration:3600_000},
 spa:{name:'노천온천',cost:cost(26,16,42,260),duration:7200_000},
 kitchen:{name:'공동 요리공방',cost:cost(36,14,18,220),duration:3600_000},
 theater:{name:'야외 공연장',cost:cost(44,14,24,250),duration:3600_000},
 library:{name:'작은 도서관',cost:cost(48,8,20,220),duration:3600_000},
 observatory:{name:'별빛 천문대',cost:cost(30,34,20,300),duration:7200_000},
 boardgame:{name:'보드게임 회관',cost:cost(40,10,20,240),duration:3600_000},
 cycle:{name:'자전거 대여 쉼터',cost:cost(28,18,12,180),duration:1800_000},
 photo:{name:'사진 갤러리',cost:cost(34,10,24,240),duration:3600_000},
 makers:{name:'공동 제작공방',cost:cost(36,26,18,260),duration:3600_000},
 club:{name:'동아리 회관',cost:cost(48,20,26,300),duration:7200_000},
 gym:{name:'스포츠 체육관',cost:cost(42,28,28,300),duration:7200_000},
 market:{name:'작은 시장',cost:cost(36,14,16,220),duration:3600_000},
 music:{name:'음악 연습실',cost:cost(36,18,22,240),duration:3600_000},
 picnic:{name:'피크닉 정자',cost:cost(26,6,12,140),duration:1800_000},
 'sky-tower':{name:'스카이 월드타워',cost:cost(58,48,50,480),duration:86400_000},
 'paris-tower':{name:'파리 전망탑',cost:cost(36,44,40,420),duration:7200_000},
 insect:{name:'곤충원 전시 별관',cost:cost(28,18,24,220),duration:3600_000}
} as const
export type ProjectKind=keyof typeof projects
export const items={
 bench:{name:'정원 벤치',w:1.6,d:.65,height:.9,surface:'land'},
 tree:{name:'작은 나무',w:1.6,d:1.6,height:3.4,surface:'land'},
 flowers:{name:'화단',w:1.1,d:1.1,height:.5,surface:'land'},
 log:{name:'통나무 의자',w:1.5,d:.7,height:.6,surface:'land'},
 fence:{name:'나무 울타리',w:1,d:.15,height:1,surface:'land'},
 lantern:{name:'정원 등',w:.65,d:.65,height:2.1,surface:'land'},
 tank:{name:'미니 수족관',w:2.1,d:1,height:1.35,surface:'land'},
 path:{name:'돌길',w:1,d:1,height:.08,surface:'land'},
 dock:{name:'낚시 부두',w:2,d:4,height:.5,surface:'shore'}
} as const
export type ItemKind=keyof typeof items
export const houseDuration=[0,30*60_000,2*3600_000,24*3600_000] as const
export const housePrice=[0,100,240,480] as const
export const paintPalette=[0xffe6c3,0xc3ded7,0xf0c6c8,0xe4d5ef,0xf1e3a8] as const
