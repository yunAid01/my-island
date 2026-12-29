import type {Album} from '../world/photo-album.ts'
export type PrivateAlbum={initial:Album,world:string,seat:number,save:(album:Album)=>Promise<boolean>}
type Purchase={op:'buy-bench',revision:number,estateRevision:number}
import type {LifeRequest} from './private-life-panel.ts'
export type PrivateRequest=(channel:'photos'|'profile',body:LifeRequest|Purchase|{op:'load-existing'|'load'}|{op:'save',revision:number,album:Album})=>Promise<unknown>
type Snapshot={revision:number,estateRevision:number,state:{home:{miles:number,decor?:[string][]}}}
// Caller must provide an immutable, authenticated session-scoped transport.
// Kept out of public builds until storage and session policy are approved.
export async function privateContent(request:PrivateRequest,world:string,seat:number,hud:HTMLElement,life=false){
 const snapshot=await request('photos',{op:'load'}) as {revision:number,album:Album}
 if(!Number.isSafeInteger(snapshot?.revision)||snapshot.revision<0||!Array.isArray(snapshot.album?.photos))throw Error('Invalid album')
 let revision=snapshot.revision
 const photos:PrivateAlbum={initial:snapshot.album,world,seat,async save(album){
  const result=await request('photos',{op:'save',revision,album}) as {revision:number}
  if(result.revision!==revision+1)return false
  revision=result.revision
  return true
 }}
 if(life){
  const {lifePanel}=await import('./private-life-panel.ts')
  await lifePanel(hud,body=>request('profile',body))
  return photos
 }
 const read=async()=>await request('profile',{op:'load-existing'}) as Snapshot
 let profile=await read()
 const buy=document.createElement('button')
 buy.style.cssText='position:absolute;bottom:12%;left:10px;z-index:4'
 const draw=()=>{
  const h=profile.state.home
  buy.textContent='벤치 구매 · 25마일 (보유 '+(h.decor??[]).filter(([kind])=>kind==='bench').length+'개 · 잔액 '+h.miles+')'
 }
 buy.onclick=async()=>{
  if(buy.disabled)return
  buy.disabled=true
  try{
   const {revision,estateRevision}=profile
   await request('profile',{op:'buy-bench',revision,estateRevision})
   profile=await read()
   draw();buy.disabled=false
  }catch{buy.textContent='구매 내역을 다시 확인하려면 재접속하세요.'}
 }
 draw();hud.append(buy)
 return photos
}
