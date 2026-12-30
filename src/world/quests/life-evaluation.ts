import type {Settlement} from '../land/settlement.ts'
import {decode} from '../build/pieces.ts'
import {kindOf} from '../build/kinds.ts'
import type {Journal} from '../fishing/catalog/fishing.ts'
import {recipes,type Yard} from '../homes/yard.ts'
import type {RoomDecor} from '../homes/room-decor.ts'
import type {RoomPiece} from '../furniture/furniture.ts'

export type Criterion={label:string,value:number,target:number,met:boolean,tip:string}
const criterion=(label:string,value:number,target:number,tip:string):Criterion=>({label,value,target,met:value>=target,tip})

// Personal contribution, not an authoritative assessment of another player's island.
// Ratings can describe current decorations without deducting resources or blocking progression.
export function islandEvaluation(home:Settlement,yard:Yard,journal:Journal,build=home.build){
 const placedKinds=new Set([
  ...yard.flatMap((p,i)=>Array.isArray(p)&&recipes[i]?[recipes[i]!.kind]:[]),
  ...home.decor?.flatMap(p=>p.length===4?[p[0]]:[])??[],
  ...decode(0,build).flatMap(p=>kindOf(p.code)?.prop??[])
 ])
 const donated=Object.values(journal).filter(f=>f.donated===true).length+(home.insects?.donated.length??0)
 const islands=new Set(home.badges.filter(id=>id!=='home')).size
 const criteria=[
  criterion('마을 소품 종류',placedKinds.size,3,'마당 또는 마을에 서로 다른 소품을 세 종류 놓아 봐.'),
  criterion('텃밭 수확 기록',home.harvested,4,'텃밭에서 작물을 키우고 총 네 번 수확해 봐.'),
  criterion('수집품 기증 종류',donated,2,'물고기와 곤충을 기증해 수집 공간을 채워 봐.'),
  criterion('원정 배지 종류',islands,2,'다른 섬에서 원정 배지를 두 종류 모아 봐.')
 ]
 return {stars:1+criteria.filter(c=>c.met).length,criteria}
}

export function homeEvaluation(decor:RoomDecor,defaults:RoomDecor,pieces:RoomPiece[]){
 const personal=(['wall','floor','quilt','rug'] as const).filter(key=>decor[key]!==defaults[key]).length
 const keepsakes=(['bedside','cabinet'] as const).filter(key=>decor[key]!==0&&decor[key]!==defaults[key]).length
 const variety=new Set(pieces.map(p=>p.index)).size
 const criteria=[
  criterion('내가 고른 벽지·바닥·천',personal,2,'벽지, 바닥, 이불, 러그를 취향대로 두 군데 이상 골라 봐.'),
  criterion('선반의 작은 소품',keepsakes,1,'침대 또는 서랍장 선반에 나만의 소품 하나를 놓아 봐.'),
  criterion('배치한 가구 종류',variety,3,'안방에 서로 다른 가구를 세 종류 배치해 봐. 보관함 속 가구는 세지 않아.')
 ]
 const level=criteria.filter(c=>c.met).length
 return {grade:['새싹방','포근방','살림방','정성방'][level]!,level,criteria}
}
