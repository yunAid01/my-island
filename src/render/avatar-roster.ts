import {avatars} from '../world/avatar.ts'
import {mainLook,mainRole} from '../world/neighbors.ts'

const looks={
 hyoseon:{hint:'크림색 드레스',tint:'#ffdbea'},hyerin:{hint:'브라운 재킷',tint:'#e2f6bc'},kyungmin:{hint:'크림색 셔츠',tint:'#d9e4fb'}
} as const
export function avatarRoster(role:number){
 const choices=avatars.map(id=>({
  id,key:mainRole(id)===role?'default':id,name:mainLook(id).name,
  ...looks[id]
 }))
 return role>=2?choices:[{id:'default',key:'default',name:'기본',hint:'기본 캐릭터',tint:'#cfefe8'},...choices]
}
