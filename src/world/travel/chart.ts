import type {Region} from '../land/terrain.ts'
import {connections} from '../quests/island-stories.ts'
type Point={x:number,y:number,rival?:Region,related?:Region,line:string}
export const chart:Record<Region,Point>={
 home:{x:50,y:50,line:'우리 집과 식물원, 등불 축제의 마을. 남쪽 부두에서 여덟 섬을 오가요.'},
 ice:{x:13,y:50,rival:'lava',line:'빙하 속에 용암섬과 함께 축제를 열던 날의 기억이 얼어붙어 있어요.'},
 lava:{x:87,y:50,rival:'ice',line:'대륙이 갈라진 그날, 대장장이들은 왜 얼음섬 친구들에게 등을 돌렸을까요?'},
 sky:{x:50,y:13,rival:'moon',line:'바람이 약해져 구름밭이 자꾸만 낮아져요. 달나라섬에 무슨 일이 생긴 걸까요?'},
 moon:{x:50,y:87,rival:'sky',line:'별이 하나씩 사라지는 영원한 밤. 저중력 점프로 분화구를 탐험해요.'},
 amazon:{x:23,y:21,line:'생명의 나무가 시들고 있어요. 한때 이 숲은 사막섬까지 이어졌대요.'},
 squirrel:{x:77,y:21,line:'다람쥐섬 사람들이 도토리 껍질에 적은 악보를 찾고 있어요.'},
 deep:{x:22,y:79,line:'잠수정을 타고 산호 궁전과 진주빛 해저 마을로.'},
 desert:{x:78,y:79,line:'모래 아래에 잠든 옛 왕국. 푸른 숲을 적시던 물은 어디로 사라졌을까요?'}
}
for(const [a,b] of connections){
 chart[a].related=b
 chart[b].related=a
}
