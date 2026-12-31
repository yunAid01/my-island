import * as T from 'three'
import {fieldRig,braceMonster} from '../monsters/monster.ts'
import {islandPages as rows} from './pages.ts'
import {bookSize} from '../../world/monsters/monster-book.ts'
import {layout} from './layout.ts'
import {studio} from './studio.ts'

const palette=[
 ['ffbc7a','985b45','422d36','bf8772'],['a2eaff','5a9db8','233751','a7cbd3'],['aeeff2','6ca2b4','28445a','a5d4e0'],
 ['c6e681','4a8b66','193c37','a9bd77'],['81ead4','367582','172d4b','78adb0'],['ffda8b','bb8055','553b3a','dca467'],
 ['ffd081','976f39','452f2b','c8996d'],['d3c5ff','756496','29243f','a395c7']] as const

type Actor=typeof rows[number]['data'][number]&{known:boolean,thumb:HTMLCanvasElement,root:T.Group,tick:ReturnType<typeof fieldRig>,size:T.Vector3}

export function openBestiary(unlocked:readonly number[]){
 if(document.getElementById('monsterBook'))return
 const modal=document.createElement('dialog')
 modal.id='monsterBook'
 modal.setAttribute('aria-label','꾸익섬 몬스터 도감')
 modal.style.cssText='width:100vw;height:100dvh;max-height:none;max-width:none;border:0;padding:0;margin:0;background:#fffaea;overflow:auto;overscroll-behavior:contain'
 const host=document.createElement('div'),shadow=host.attachShadow({mode:'open'})
 shadow.innerHTML=layout
 modal.append(host)
 const $=(s:string)=>shadow.querySelector<HTMLElement>(s)!
 const nav=$('nav'),list=$('aside'),canvas=$('#view') as HTMLCanvasElement
 const veil=$('#veil'),outline=$('#veil canvas') as HTMLCanvasElement
 $('#total').textContent=unlocked.length+' / '+bookSize+'종'
 const {gl,gallery,view,pedestal,top,side,inlay,shade,dispose}=studio(canvas)
 let island=0,index=0,actors:Actor[]=[],current:Actor,spin=false,playing=true
 let yaw=.59,elevation=.279,zoom=1,t=.35,prev=0,loop=0
 let drag:[number,number,number,number]|null=null
 function select(i:number){
  index=(i+actors.length)%actors.length
  if(current)gallery.remove(current.root)
  current=actors[index]!;gallery.add(current.root,pedestal)
  list.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(index===j)))
  const {known,rank,name,key,thumb}=current,title=rows[island]!.title
  $('h2').textContent=known?name:'미발견'
  $('#number').textContent=title+'  ·  No. '+String(key+1).padStart(2,'0')
  $('#hp').textContent=known?'♥ '+rank.hp:actors.filter(a=>a.known).length+' / '+actors.length+'종'
  canvas.hidden=$('.tools').hidden=$('footer').hidden=!known
  veil.hidden=known
  if(!known){
   const g=outline.getContext('2d')!
   g.clearRect(0,0,300,211);g.drawImage(thumb,0,0)
   $('#veil strong').textContent=title+'에서 찾아보세요'
  }
  yaw=.59;zoom=1;elevation=.279
  resize()
 }
 function open(i:number){
  island=(i+8)%8
  const row=rows[island]!,pal=palette[island]!
  nav.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===island)))
  nav.children[island]!.scrollIntoView({block:'nearest',inline:'nearest'})
  for(const [i,key] of ['tint','sky','deep'].entries())host.style.setProperty('--'+key,'#'+pal[i])
  top.material.color.set('#'+pal[3]);side.material.color.set('#'+pal[1]);inlay.material.color.set('#'+pal[0])
  if(current)gallery.remove(current.root)
  gallery.remove(pedestal)
  gl.setSize(300,211,false)
  list.replaceChildren()
  actors=row.data.map(({name,rank,key},j)=>{
   const root=new T.Group(),tick=fieldRig(root,row.id,rank)
   gallery.add(root);root.position.y=tick(.25,.35)
   const box=new T.Box3().setFromObject(root,true),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
   const w=Math.max(size.x*1.16,1.5*size.y+.26*size.z,size.z*1.2)
   view(center,w,w*211/300,.57,.232)
   const thumb=document.createElement('canvas');thumb.width=300;thumb.height=211
   const known=unlocked.includes(key),button=document.createElement('button')
   const g=thumb.getContext('2d')!
   g.drawImage(canvas,0,0)
   if(!known){
    g.globalCompositeOperation='source-in'
    g.fillStyle='#132337'
    g.fillRect(0,0,300,211)
    button.className='unknown'
   }
   button.append(thumb,document.createTextNode(known?name:'No. '+String(key+1).padStart(2,'0')))
   button.onclick=()=>select(j)
   list.append(button);gallery.remove(root)
   return {root,name,rank,key,tick,size,thumb,known}
  })
  select(Math.max(0,actors.findIndex(a=>a.known)))
 }
 for(let j=0;j<rows.length;j++){
  const b=document.createElement('button');b.textContent=rows[j]!.title;b.onclick=()=>open(j);nav.append(b)
 }
 function resize(){
  if(canvas.hidden)return
  const scale=Math.min(devicePixelRatio,2)
  gl.setSize(Math.round(canvas.clientWidth*scale),Math.round(canvas.clientHeight*scale),false)
 }
 function frame(now:number){
  if(!modal.open)return
  if(canvas.hidden){loop=requestAnimationFrame(frame);return}
  const dt=Math.min(.04,(now-prev)*.001);prev=now
  if(playing)t+=dt
  if(spin&&!drag)yaw+=dt*.568
  const {root,rank,tick,size}=current
  const air=rank.variant===1
  root.position.y=tick(t,.35+t*.55)-(air?.246:0)
  shade.material.opacity=air?.52:1
  const ratio=canvas.width/canvas.height
  const h=Math.max(air?3.17:size.y+.976,3.411/ratio)/zoom
  view(new T.Vector3(0,air?.965:size.y*.39,0),ratio*h,h,yaw,elevation)
  loop=requestAnimationFrame(frame)
 }
 $('#turn').onclick=()=>{spin=!spin;$('#turn').textContent=spin?'회전 멈추기':'돌려 보기';$('#turn').setAttribute('aria-pressed',String(spin))}
 $('#pause').onclick=()=>{playing=!playing;$('#pause').textContent=playing?'멈추기':'움직이기'}
 $('#hit').onclick=()=>{if(!playing)$('#pause').click();braceMonster(current.root)}
 $('#front').onclick=()=>{if(spin)$('#turn').click();yaw=0;elevation=.15;zoom=1}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,elevation]}
 canvas.onpointermove=e=>{if(drag){yaw=drag[2]-(e.clientX-drag[0])*.012;elevation=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.007,.039,1.12)}}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom-e.deltaY*.001,.7,1.56)}
 modal.dataset.arrows='own';modal.dataset.keys='← → 몬스터|↑ ↓ 섬|Esc 닫기'
 modal.onkeydown=e=>{
  e.stopPropagation()
  const i=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key)
  if(i<0)return
  e.preventDefault()
  if(i<2)select(index+i*2-1);else open(island+i*2-5)
 }
 const observer=new ResizeObserver(resize)
 modal.onclose=()=>{
  cancelAnimationFrame(loop)
  observer.disconnect()
  dispose()
  modal.remove()
 }
 $('#close').onclick=()=>modal.close()
 document.body.append(modal)
 modal.showModal()
 try{
  open(Math.max(0,rows.findIndex(row=>row.data.some(a=>unlocked.includes(a.key)))))
  observer.observe(canvas)
  loop=requestAnimationFrame(frame)
 }catch(error){
  modal.close()
  throw error
 }
}
