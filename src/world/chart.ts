import type {Region} from './terrain.ts'
type Point={x:number,y:number,rival?:Region,line:string}
export const chart:Record<Region,Point>={
 home:{x:50,y:50,line:'일곱 섬으로 떠나는 배와 탈것이 모두 남쪽 부두에 모여요.'},
 ice:{x:13,y:50,rival:'lava',line:'우리 빙하를 녹인 용암섬 녀석들, 빙산 한 조각도 못 받아 갈 줄 알아!'},
 lava:{x:87,y:50,rival:'ice',line:'얼음섬이 보낸 눈덩이가 분화구를 막았어. 다시는 우리 항구에 얼씬도 마!'},
 sky:{x:50,y:13,line:'구름길을 건너면 바람이 울리는 황금 종이 기다려요.'},
 amazon:{x:23,y:21,line:'반딧불이 빛을 따라 밀림 속 굽이치는 강으로.'},
 squirrel:{x:77,y:21,line:'여섯 갈래 뿌리 위로 도토리와 단풍이 쏟아져요.'},
 deep:{x:32,y:82,line:'잠수정을 타고 산호 궁전과 진주빛 해저 마을로.'},
 desert:{x:68,y:82,line:'모래바람이 지나가면 피라미드 사이로 오아시스가 보여요.'}
}
