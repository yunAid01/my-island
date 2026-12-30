import {T,bake} from './parts.ts'
import {cozyBuilding,observatory} from './buildings.ts'
import {fishingDeck,runningPark,cinema,spa,camp,theater} from './outdoors.ts'
import {greenhouse,insectExhibit,aquariumAnnex,picnicPavilion} from './extension-gardens.ts'
import {communityRoom,marketSquare} from './extension-rooms.ts'
import {skyTower,latticeTower} from './landmarks.ts'
import {boardgameHall,cycleShelter} from './alternatives.ts'
export const communityArtCatalog=[
 ['cafe','해변 카페'],['fishing','공동 낚시 데크'],['running','러닝 파크'],['cinema','야외 영화관'],
 ['spa','노천온천'],['camp','캠핑 마을'],['kitchen','공동 요리공방'],['theater','야외 공연장'],
 ['library','작은 도서관'],['observatory','별빛 천문대'],
 ['boardgame','보드게임 회관'],['cycle','자전거 대여 쉼터'],['aquarium','아쿠아리움 별관'],['photo','사진 갤러리'],['makers','공동 제작공방'],
 ['club','동아리 회관'],['gym','스포츠 체육관'],['market','작은 시장'],['music','음악 연습실'],['picnic','피크닉 정자'],
 ['sky-tower','스카이 월드타워'],['paris-tower','파리 전망탑'],['tokyo-tower','도쿄 전망탑'],
 ['greenhouse','기존 식물원 확장안'],['insect','기존 곤충원 전시 리모델링']
] as const
export type CommunityArtId=typeof communityArtCatalog[number][0]
export const communityArtCategory=(id:CommunityArtId):'construction'|'landmark'|'remodel'=>id==='greenhouse'||id==='insect'?'remodel':(['sky-tower','paris-tower','tokyo-tower'] as string[]).includes(id)?'landmark':'construction'
export function buildCommunityArt(id:CommunityArtId){
 const base=new T.Group(),shell=new T.Group()
 switch(id){
  case 'cafe':case 'kitchen':case 'library':cozyBuilding(base,shell,id);break
  case 'observatory':observatory(base,shell);break
  case 'fishing':fishingDeck(base,shell);break
  case 'running':runningPark(base,shell);break
  case 'cinema':cinema(base,shell);break
  case 'spa':spa(base,shell);break
  case 'camp':camp(base,shell);break
  case 'theater':theater(base,shell);break
  case 'greenhouse':greenhouse(base,shell);break
  case 'insect':insectExhibit(base,shell);break
  case 'aquarium':aquariumAnnex(base,shell);break
  case 'picnic':picnicPavilion(base,shell);break
  case 'market':marketSquare(base,shell);break
  case 'boardgame':boardgameHall(base,shell);break
  case 'cycle':cycleShelter(base,shell);break
  case 'sky-tower':skyTower(base,shell);break
  case 'paris-tower':latticeTower(base,shell,'paris');break
  case 'tokyo-tower':latticeTower(base,shell,'tokyo');break
  case 'photo':case 'makers':case 'club':case 'gym':case 'music':communityRoom(base,shell,id);break
 }
 const root=new T.Group();root.name=id
 const body=bake(base);body.name='foundation-interior';root.add(body)
 let canopy:T.Mesh|undefined
 if(shell.children.length){canopy=bake(shell);canopy.name='removable-roof';root.add(canopy)}
 return {root,cutaway:(v:boolean)=>{if(canopy)canopy.visible=!v}}
}