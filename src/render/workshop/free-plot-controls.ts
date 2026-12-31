import {worldIn} from '../../world/homestead/isle-frame.ts'
import {canTill,findFree,regionPlots,tendFree,fieldDirections,freeExpansionPlan,expandFree,type FieldDirection,type Point} from '../../world/farming/free-farm.ts'
import {produceName,stage} from '../../world/land/settlement.ts'
import {before} from '../../world/farming/till-aim.ts'
import {haveSeed,type Task} from '../../world/farming/meadow.ts'
import {farmContact} from '../../world/farming/farm-motion.ts'
import type {Host,WorkshopState} from './contracts.ts'
import type {sowing} from './sowing.ts'
import {freePage} from './panel-content.ts'

type ControlsInput={
 ctx:Pick<Host,'active'|'variant'|'region'|'freeBlocked'|'people'|'player'|'notice'|'freeVisible'|'garden'|'profile'>,
 s:WorkshopState,panel:HTMLDialogElement,
 working:()=>boolean,farmTime:()=>number,seed:()=>number,choose:(crop:number)=>void,ask:ReturnType<typeof sowing>['ask'],
 save:()=>void,show:(page:number)=>void,select:(spot:Point)=>void,
 approachWork:(x:number,z:number,reach:number,arrive:()=>void)=>void,
 begin:(previous:WorkshopState['freePlots'],action:Task,crop:number|undefined,note:string|undefined)=>void
}
export function freePlotControls(input:ControlsInput){
 const {ctx,s,panel,working,farmTime,seed,choose,ask,save,show,select,approachWork,begin}=input
 function freeLocked(){return !!ctx.profile?.locked()||!!(ctx.garden&&!ctx.profile?.ready())}
 function freeObstacle(x:number,z:number){
  return ctx.freeBlocked(x,z)||ctx.people().some(p=>p!==ctx.player().position&&Math.hypot(x-p.x,z-p.z)<.8)
 }
 const here=(p:Point)=>worldIn(ctx.region(),p)
 // Of the beds in reach, the one the player faces.
 function closeFree(){
  const p=ctx.player().position,front=before({x:p.x,z:p.z,yaw:ctx.player().rotation.y},1),far=(q:Point)=>Math.hypot(here(q).x-front.x,here(q).z-front.z)
  return regionPlots(s,ctx.region(),ctx.variant()).filter(q=>{const at=here(q);return Math.hypot(at.x-p.x,at.z-p.z)<2.65})
   .sort((a,b)=>far(a)-far(b))[0]
 }
 // What the nearest bed is waiting for is one press away. Widening is on its
 // page, reached from the tools.
 function chore(p:NonNullable<ReturnType<typeof closeFree>>){
  const n=stage(p,farmTime()),use=(label:string,type:Task)=>({label,run:()=>careFree(type,p)})
  if(n===3)return use(produceName(p.crop)+' 수확','harvest')
  if(n===0&&s.can)return use('내 밭 물 주기','water')
  if(n<0)return ask('own',crop=>{choose(crop);careFree('plant',p)})
  return {label:'내 밭 돌보기',run:()=>openFree(p)}
 }
 function openFree(spot:Point){select({x:spot.x,z:spot.z});show(freePage)}
 function careFreeExpansion(dir:FieldDirection,spot:Point){
  if(working()||!ctx.freeVisible()||freeLocked())return
  const region=ctx.region(),variant=ctx.variant(),seat=ctx.active()
  const expected=freeExpansionPlan(s,region,variant,spot,dir,freeObstacle)
  if(!expected){ctx.notice('확장할 자리와 마일을 확인해 줘.');show(freePage);return}
  panel.close()
  approachWork(here(spot).x,here(spot).z,1.34,()=>{
   if(working()||freeLocked()||!ctx.freeVisible()||region!==ctx.region()||variant!==ctx.variant()||seat!==ctx.active())return
   const previous=structuredClone(s.freePlots)
   if(!expandFree(s,region,variant,spot,dir,freeObstacle,expected)){
    ctx.notice('밭의 상태가 바뀌었어. 다시 확인해 줘.');return
   }
   save()
   begin(previous,'dig',undefined,fieldDirections[dir].label+' 텃밭 '+expected.cells.length+'칸 확장 완료! · '+expected.cost+'마일 사용')
  })
 }
 function careFree(type:Task,spot:Point){
  if(working()||!ctx.freeVisible()||freeLocked())return
  const region=ctx.region(),variant=ctx.variant(),seat=ctx.active(),crop=seed()
  const before=findFree(s,region,variant,spot)
  if(type==='dig'&&!canTill(s,region,variant,spot,freeObstacle))return
  panel.close()
  approachWork(here(spot).x,here(spot).z,1.34,()=>{
   if(working()||freeLocked()||!ctx.freeVisible()||region!==ctx.region()||variant!==ctx.variant()||seat!==ctx.active())return
   const previous=structuredClone(s.freePlots)
   const oldCrop=before?.crop
   if(type==='plant'&&!haveSeed(s,crop)){ctx.notice('씨앗을 살 마일이 모자라.');return}
   if(!tendFree(s,region,variant,spot,type,crop,farmTime()+(type==='water'?farmContact*1000:0),freeObstacle)){
    ctx.notice('밭의 상태를 확인하고 다시 해 주세요.');return
   }
   save()
   begin(previous,type==='restore'?'dig':type,type==='harvest'?oldCrop:undefined,type==='restore'?'잔디 복원 완료!':type==='dig'?'밭을 일궜어요! 이어서 옆 칸도 갈 수 있고, 밭 앞에서 바로 씨앗을 심어도 돼요.':undefined)
  })
 }

 /** Only an empty bed somebody tilled goes back to lawn; the farm's own beds stay. */
 function clearing(){
  const p=!working()&&!panel.open&&ctx.freeVisible()&&!freeLocked()?closeFree():undefined
  return p&&p.crop<0?{at:here(p),run:()=>careFree('restore',p)}:undefined
 }
 return {clearing,freeObstacle,closeFree,chore,at:here,openFree,careFreeExpansion,careFree}
}
