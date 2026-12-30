import {friendAvatars,type Avatar} from '../../world/wardrobe/avatar.ts'
import {mainLook,mainRole} from '../../world/residents/roster/neighbors.ts'
import {characterSeat} from '../../world/homes/house-lots.ts'
import {folkFor} from './folk-spec.ts'
import type {Region} from '../../world/land/terrain.ts'

export type AvatarChoice={id:Avatar|'default',key:string,name:string,hint:string,tint:string,group:string}
const looks={
 hyoseon:{hint:'크림색 드레스',tint:'#ffdbea'},hyerin:{hint:'브라운 재킷',tint:'#e2f6bc'},kyungmin:{hint:'크림색 셔츠',tint:'#d9e4fb'},
 seoyoung:{hint:'초록 체크',tint:'#d7f1d6'},subin:{hint:'청록 바지',tint:'#d3eff0'}
} as const
const family:readonly [Avatar,string,string,string][]=[['jinju','진주','능청스러운 언니','#ffe6d2'],
 ['park','박사장','농산물 시장','#e4efc6'],['seo','서여사','과수원 시장','#ffdcd6'],['jjun','쭌사장','수산시장','#d5e6f5'],
 ['taeyoung','태영','DKRC 부회장','#e6dcc8'],['beomjin','범진','DKRC 회장','#d3e6d9'],['seoyeon','서연','DKRC 긴 웨이브','#d3e0ff']]
const isles:readonly [Extract<Region,'lava'|'ice'|'desert'|'amazon'>,string,string][]=[
 ['lava','용암섬','#ffdccf'],['ice','얼음섬','#d9ecfb'],['desert','사막섬','#fbe7bd'],['amazon','아마존섬','#d9f0cd']]
export function avatarRoster(role:number):AvatarChoice[]{
 const friends=friendAvatars.map(id=>({id,key:(mainRole(id)??-2)===characterSeat(role)?'default':id,name:mainLook(id).name,...looks[id],group:'친구들'}))
 return [
  ...role>=2?[]:[{id:'default' as const,key:'default',name:'기본',hint:'기본 캐릭터',tint:'#cfefe8',group:'친구들'}],...friends,
  ...family.map(([id,name,hint,tint])=>({id,key:id,name,hint,tint,group:'꾸익섬 식구'})),
  ...isles.flatMap(([isle,group,tint])=>([0,1,2,3] as const).map(n=>{const id=`${isle}-${n}` as const;return {id,key:id,name:folkFor(isle,n)!.name,hint:group+' 주민',tint,group}}))
 ]
}
