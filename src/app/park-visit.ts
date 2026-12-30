import type {themePark} from '../render/theme-park/theme-park.ts'
import {laterRoom} from './later-room.ts'

type Park=ReturnType<typeof themePark>
// The platform opens only when the park, its controls and chat are ready.
export function parkVisit(options:Parameters<typeof themePark>[0],toggle:HTMLElement,notice:(s:string)=>void):Park&{ready:()=>boolean,lost:()=>boolean}{
 const park=laterRoom(async()=>{
  const {themePark}=await import('../render/theme-park/theme-park.ts')
  const visit=themePark(options)
  document.querySelector('#funfair .bar .return')!.before(toggle)
  return visit
 },notice)
 return {
  ready:()=>!!park.ready(),lost:park.lost,
  open:()=>park.ready()?.open()??false,
  enter:()=>park.use(p=>p.enter()),
  frame:(...args)=>park.ready()?.frame(...args),
  walking:()=>park.ready()?.walking()??false,
  speaker:role=>park.ready()?.speaker(role),
  chatView:()=>park.ready()?.chatView(),
  packet:()=>park.ready()?.packet(),
  snack:()=>park.ready()?.snack(),
  point:()=>park.ready()!.point()
 }
}
