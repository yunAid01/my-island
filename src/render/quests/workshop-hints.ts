import { type ToolNotes } from '../hud/tool-menu.ts'
import { prices,settlement,stage } from '../../world/land/settlement.ts'
import type { Host } from '../workshop/contracts.ts'
export function workshopHints(ctx:Host,s:ReturnType<typeof settlement>,farmTime:()=>number,nearest:()=>unknown,atPort:()=>boolean,atShop:()=>boolean){
 // One short line under each tool: what it can do for you right now.
 function toolNotes():ToolNotes{
  const home=ctx.onHome(),now=farmTime(),stages=s.plots.filter(p=>p.crop>=0).map(p=>stage(p,now)),ripe=stages.filter(n=>n===3).length
  return {
   fish:s.worms?'지렁이 '+s.worms+'마리':'미끼 없이도 가능',
   tab1:!s.axe?prices.axe+'마일에 구입':home&&!nearest()?'나무가 자라는 중':'나무 베기',
   tab2:!home?'꾸익 섬에서':'집 넓히고 꾸미기',
   tab0:!home?'꾸익 섬에서':ripe?ripe+'칸 수확 가능':stages.length?stages.length+'칸 자라는 중':'씨앗 심기',
   tab3:atPort()?'항구 상점':atShop()?'사고팔기':'걸어서 가기',
   satchel:'가진 물건 보기'
  }
 }
 return toolNotes
}
