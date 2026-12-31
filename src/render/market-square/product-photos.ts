import * as T from 'three'
import {previewStage} from '../draw/preview-stage.ts'
import {productModel} from './product-model.ts'

function studio(size:number,drag?:{get:()=>number,set:(angle:number)=>void}){
 const stage=previewStage(size,size,drag),scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.01,80)
 const sun=new T.DirectionalLight(0xffead2,2.8),fill=new T.DirectionalLight(0xe1f7ff,.8)
 sun.position.set(-4,6,5);fill.position.set(4,3,-5)
 scene.add(sun,fill,new T.HemisphereLight(0xffffff,0xcbb397,1.6))
 function render(model:T.Object3D,angle:number){
  model.rotation.y=angle
  const box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3()),radius=box.getBoundingSphere(new T.Sphere()).radius
  if(!Number.isFinite(radius)||radius<=0)return
  camera.position.set(0,.5,1).normalize().multiplyScalar(radius/Math.sin(T.MathUtils.degToRad(14))*1.13).add(center)
  camera.lookAt(center);scene.add(model)
  try{stage.render(scene,camera)}finally{scene.remove(model)}
 }
 return {stage,render}
}
const photos=new Map<string,string>()
let still:ReturnType<typeof studio>|undefined
function photo(key:string){
 const known=photos.get(key)
 if(known)return known
 const product=productModel(key)
 if(!product)return
 try{
  still??=studio(176)
  still.render(product.model,-.52)
  const url=still.stage.canvas.toDataURL('image/webp',.9)
  photos.set(key,url);return url
 }finally{product.dispose()}
}
// Render one visible thumbnail per frame, only on demand. No animation per card;
// purchasing and reopening reuse the cached webp rather than creating geometry.
export function productPhotos(){
 const pending=new Map<HTMLImageElement,string>()
 let observer:IntersectionObserver|undefined,frame=0
 function paint(image:HTMLImageElement,key:string){
  try{const url=photo(key);if(url)image.src=url}catch{image.hidden=true}
 }
 function tick(){
  frame=0
  const item=pending.entries().next().value
  if(!item)return
  const [image,key]=item;pending.delete(image)
  observer?.unobserve(image)
  if(image.isConnected)paint(image,key)
  if(pending.size)frame=requestAnimationFrame(tick)
 }
 function attach(image:HTMLImageElement,key:string){
  const known=photos.get(key)
  if(known){image.src=known;return}
  image.dataset.product=key
  observer??=new IntersectionObserver(entries=>{
   for(const entry of entries){
    const target=entry.target as HTMLImageElement
    if(entry.isIntersecting)pending.set(target,target.dataset.product!)
    else pending.delete(target)
   }
   if(pending.size&&!frame)frame=requestAnimationFrame(tick)
  })
  observer.observe(image)
 }
 function reset(){observer?.disconnect();observer=undefined;pending.clear();if(frame)cancelAnimationFrame(frame);frame=0}
 return {attach,reset}
}
export function productInspector(){
 const dialog=document.createElement('dialog');dialog.id='marketInspect';dialog.dataset.arrows='own';dialog.dataset.keys='방향키 돌려 보기|Esc 닫기'
 dialog.setAttribute('aria-labelledby','marketInspectTitle')
 dialog.innerHTML='<header><h2 id="marketInspectTitle"></h2><button aria-label="3D 관찰 닫기">×</button></header><div class="marketInspectPlate" tabindex="0" role="group" aria-label="상품 3D 모형 · 방향키로 돌리기"></div><div class="marketRotate"><button aria-label="왼쪽으로 돌리기">‹</button><span>드래그해서 돌려 보기</span><button aria-label="오른쪽으로 돌리기">›</button></div>'
 document.body.append(dialog)
 const plate=dialog.querySelector<HTMLElement>('.marketInspectPlate')!
 let angle=-.52,product:ReturnType<typeof productModel>,viewer:ReturnType<typeof studio>|undefined
 const turn=(next:number)=>{angle=next;if(product&&viewer)viewer.render(product.model,angle)}
 const buttons=dialog.querySelectorAll('button')
 buttons[0]!.onclick=()=>dialog.close()
 buttons[1]!.onclick=()=>turn(angle-.6);buttons[2]!.onclick=()=>turn(angle+.6)
 dialog.onkeydown=e=>{e.stopPropagation();if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(angle+(e.key==='ArrowLeft'?-.32:.32))}}
 dialog.onclose=()=>{if(!dialog.open){product?.dispose();product=undefined}}
 function show(key:string,title:string,color:string){
  product?.dispose();product=productModel(key);angle=-.52
  dialog.querySelector('h2')!.textContent=title
  dialog.style.setProperty('--market',color)
  try{
   viewer??=studio(320,{get:()=>angle,set:turn})
   if(!product)throw new Error('No product')
   plate.replaceChildren();viewer.stage.mount(plate);turn(angle)
  }catch{plate.textContent='3D 모형을 표시할 수 없어요.'}
  if(!dialog.open)dialog.showModal()
 }
 return {show}
}
