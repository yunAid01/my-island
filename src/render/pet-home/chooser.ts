import * as T from 'three'
import {most,type Companion,type sortPets} from '../../world/pet-home/stay.ts'
import {petNames,type WornLook} from '../../world/pets/pet-looks.ts'
import {previewStage} from '../draw/preview-stage.ts'
import {dragScroll} from '../hud/drag-scroll.ts'
import {studioLight} from '../pets/pet-pictures.ts'
import {companionModel} from '../travel/travel-pet-follow.ts'
import {style} from './chooser-style.ts'

type Places=ReturnType<typeof sortPets<Companion>>
/** Small pictures of the pets in what they wear now. */
function portraits(){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,14),models=new Map<Companion,ReturnType<typeof companionModel>>(),box=new T.Box3()
 studioLight(scene);let stage:ReturnType<typeof previewStage>|undefined
 return (id:Companion,look:WornLook)=>{
  let m=models.get(id)
  if(!m){m=companionModel(scene,id);m.root.rotation.y=-.22;models.set(id,m)}
  for(const o of models.values())o.root.visible=o===m
  m.dress(look);m.move(.5,0,.04);m.root.updateMatrixWorld(true)
  // Every friend fills its picture, whatever its size.
  box.setFromObject(m.root);const tall=box.max.y-box.min.y,half=Math.max(tall,box.max.x-box.min.x)*.54,y=(box.max.y+box.min.y)/2
  camera.left=-half;camera.right=half;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix()
  camera.position.set((box.max.x+box.min.x)/2,y+1,6);camera.lookAt(camera.position.x,y,0)
  stage??=previewStage(176,176);stage.render(scene,camera);return stage.snapshot(176)
 }
}
/** The window at the pet house: a tap sends a pet to the other side. */
export function petChooser(){
 const panel=document.createElement('dialog');panel.id='petStay';panel.setAttribute('aria-labelledby','petStayTitle')
 panel.innerHTML=`<style>${style}</style><div class="front"><h2 id="petStayTitle">누구랑 같이 다닐까?</h2><button data-close aria-label="닫기">×</button></div>
 <div class="sides"><section data-side="along"><h3>같이 다닐 펫 <b></b></h3><div class="pets"></div></section>
 <section data-side="home"><h3>펫 집에 있을 펫 <b></b></h3><div class="pets"></div></section></div>
 <p role="status"></p><div class="deal"><button data-all>모두 펫 집에</button><button data-done>이렇게 할래!</button></div>`
 document.body.append(panel)
 const get=<E extends HTMLElement>(s:string)=>panel.querySelector<E>(s)!,say=(text:string)=>{get('p').textContent=text}
 const side=(name:string)=>get(`[data-side=${name}] .pets`),hint='펫을 누르면 자리를 옮겨.'
 const draw=portraits(),tiles=new Map<Companion,HTMLButtonElement>()
 let home=new Set<Companion>(),school:readonly Companion[]=[],done:(stay:readonly Companion[])=>void=()=>{}
 const walking=()=>[...tiles.keys()].filter(id=>!home.has(id)&&!school.includes(id)&&id!=='siru').length
 function paint(){
  for(const [id,b] of tiles){
   const where=home.has(id)||school.includes(id)?'home':'along'
   if(b.parentElement!==side(where))side(where).append(b)
   b.setAttribute('aria-label',petNames[id]+(school.includes(id)?', 유치원에 있어':where==='home'?', 같이 다니기':', 펫 집에 두기'))
  }
  get('[data-side=along] b').textContent=walking()+'/'+most
  get('[data-side=home] b').textContent=String(home.size)
  get<HTMLButtonElement>('[data-all]').disabled=[...tiles.keys()].every(id=>home.has(id)||school.includes(id))
 }
 function move(id:Companion){
  if(school.includes(id)){say('유치원에 가 있어. 유치원에서 먼저 데려와 줘.');return}
  if(home.has(id)&&id!=='siru'&&walking()>=most){say('한 번에 '+most+'마리까지 같이 다닐 수 있어. 먼저 한 마리를 펫 집에 넣어 줘.');return}
  if(!home.delete(id))home.add(id)
  say(hint);paint();tiles.get(id)?.focus({preventScroll:true})
 }
 get('[data-close]').onclick=()=>panel.close()
 get('[data-all]').onclick=()=>{for(const id of tiles.keys())if(!school.includes(id))home.add(id);say(hint);paint();get('[data-done]').focus()}
 get('[data-done]').onclick=()=>{panel.close();done([...tiles.keys()].filter(id=>home.has(id)))}
 panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();panel.close()}})
 dragScroll(get('.sides'))
 return {open(now:Places,look:(id:Companion)=>WornLook,chosen:typeof done){
  if(panel.open)return
  home=new Set(now.home);school=now.school;done=chosen;tiles.clear()
  for(const s of ['along','home'])side(s).replaceChildren()
  for(const id of [...now.along,...now.home,...now.school]){
   const b=document.createElement('button'),name=document.createElement('span')
   b.dataset.pet=id;name.textContent=petNames[id];b.append(draw(id,look(id)),name)
   if(school.includes(id)){const tag=document.createElement('small');tag.textContent='유치원';b.append(tag);b.dataset.away=''}
   b.onclick=()=>move(id);tiles.set(id,b)
  }
  say(hint);paint();panel.showModal();get('.sides').scrollTop=0
  tiles.values().next().value?.focus({preventScroll:true})
 }}
}
