// 학생식당 at 혜당관. Today's three trays change with the day.
export type Meal={id:string,name:string,miles:number,boost:number,seconds:number,note:string,colors:readonly [number,number,number]}
export const meals:readonly Meal[]=[
 {id:'cutlet',name:'왕돈가스 정식',miles:6,boost:1.22,seconds:120,note:'접시보다 큰 돈가스. 소스는 넉넉하게.',colors:[0xc9813c,0xf6e7c0,0x8fc15a]},
 {id:'jeyuk',name:'제육덮밥',miles:5,boost:1.18,seconds:140,note:'공강 두 시간을 버티게 하는 맛.',colors:[0xc9462f,0xfff6e4,0x6fa850]},
 {id:'ramyeon',name:'치즈 라면과 김밥',miles:4,boost:1.15,seconds:110,note:'시험 전날의 정석.',colors:[0xe88a34,0xffd95e,0x3d4a38]},
 {id:'bibim',name:'곰곰 비빔밥',miles:5,boost:1.18,seconds:130,note:'반숙 달걀이 곰 얼굴 모양.',colors:[0xe2583e,0xffd34f,0x7fb356]},
 {id:'curry',name:'교수님 카레',miles:5,boost:1.2,seconds:120,note:'박학다 교수님이 매주 고르는 메뉴.',colors:[0xd9982e,0xfff6e4,0xd9603a]},
 {id:'tteok',name:'분수광장 떡볶이',miles:4,boost:1.16,seconds:110,note:'둘이 먹다가 셋이 되는 떡볶이.',colors:[0xe04a30,0xf8e3c4,0xf2c24a]},
 {id:'naengmyeon',name:'한여름 냉면',miles:5,boost:1.18,seconds:130,note:'얼음이 사각사각. 겨울에도 인기.',colors:[0xb9a07c,0xe8f0f2,0xd9534a]}
]
export const menuOf=(day:number)=>[0,1,2].map(i=>meals[(day*3+i*2+(day%5))%meals.length]!)
