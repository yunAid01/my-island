import * as T from 'three'
import {communityArtCatalog,buildCommunityArt,type CommunityArtId} from './index.ts'
const stage=document.getElementById('stage')!,labels=document.getElementById('labels')!,buttons=document.getElementById('catalog')!
const scene=new T.Scene();scene.background=new T.Color(0xe7efe2)
const camera=new T.OrthographicCamera(-10,10,10,-10,.1,150)
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.05;stage.prepend(renderer.domElement)
scene.add(new T.HemisphereLight(0xfff4d4,0x9aada8,2.1))
const sun=new T.DirectionalLight(0xffe1b4,2.5);sun.position.set(-16,30,12);sun.castShadow=true
sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-21,right:21,top:14,bottom:-14,far:80})
sun.shadow.normalBias=.028;scene.add(sun)
const plane=new T.Mesh(new T.PlaneGeometry(110,110),new T.MeshStandardMaterial({color:0xe4dbbf,roughness:.96}))
plane.rotation.x=-Math.PI/2;plane.position.y=-.025;plane.receiveShadow=true;scene.add(plane)
const items=communityArtCatalog.map(([id,name],i)=>{
 const m=buildCommunityArt(id);m.root.position.set(i>=23?(i-23.5)*7.0:i>=20?(i-21)*7.0:(i%5-2)*6.8,0,i>=20?0:(Math.floor((i%10)/5)-.5)*10.2);scene.add(m.root)
 const tag=document.createElement('span');tag.textContent=name;labels.append(tag)
 const btn=document.createElement('button');btn.textContent=name;btn.dataset.id=id;btn.onclick=()=>select(id);buttons.append(btn)
 return {id,name,page:i>=23?3:Math.floor(i/10),...m,tag,btn,home:m.root.position.clone()}
})
let active:CommunityArtId|undefined,cut=false,view='hero',page=0
const dirs:Record<string,[number,number,number]>={front:[0,0,1],back:[0,0,-1],left:[-1,0,0],right:[1,0,0],top:[0,1,0],bottom:[0,-1,0],hero:[.75,1,1.35],wide:[0,1.2,1.35]}
function redraw(){
 const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight)
 renderer.setSize(w,h,false)
 const size=active?Math.max(8.4,7.9*h/w):page>=2?Math.max(11.6,23*h/w):Math.max(19.0,35.6*h/w)
 camera.left=-size*w/h/2;camera.right=-camera.left;camera.top=size/2;camera.bottom=-camera.top;camera.updateProjectionMatrix()
 const direction=dirs[view]??dirs.hero!,d=new T.Vector3(...(active?direction:view==='hero'?dirs.wide!:direction))
 camera.up.set(0,Math.abs(d.y)===1&&d.x===0&&d.z===0?0:1,Math.abs(d.y)===1&&d.x===0&&d.z===0?-1:0)
 camera.position.copy(d.normalize().multiplyScalar(55));camera.lookAt(0,active?1.25:.2,0);camera.updateMatrixWorld(true)
 plane.visible=view!=='bottom'
 for(const item of items){
  item.root.visible=active?active===item.id:item.page===page;item.root.position.copy(active?new T.Vector3():item.home);item.cutaway(cut)
  item.tag.hidden=Boolean(active)||view==='bottom'||item.page!==page;item.btn.hidden=item.page!==page;item.btn.classList.toggle('selected',active===item.id)
  const p=item.root.position.clone().add(new T.Vector3(0,.25,3.03)).project(camera)
  item.tag.style.left=(p.x+1)*w/2+'px';item.tag.style.top=(1-p.y)*h/2+'px'
 }
 renderer.render(scene,camera)
}
function select(id?:CommunityArtId){active=id;view='hero';document.getElementById('title')!.textContent=id?items.find(i=>i.id===id)!.name:page===3?'기존 시설 리모델링 2종':page===2?'대형 랜드마크 3종':'공동 건설 시설 20종 · '+(page+1)+' / 2';redraw()}
document.getElementById('overview')!.onclick=()=>select();document.getElementById('nextPage')!.onclick=()=>{page=(page+1)%4;select()}
document.getElementById('cutaway')!.onclick=()=>{cut=!cut;document.getElementById('cutaway')!.textContent=cut?'지붕 보기':'내부 보기';redraw()}
for(const btn of document.querySelectorAll<HTMLButtonElement>('[data-view]'))btn.onclick=()=>{view=btn.dataset.view!;redraw()}
Object.assign(window,{communityInspect:(id:CommunityArtId|undefined,dir:string,open:boolean,p=0)=>{active=id;view=dir;cut=open;page=p;redraw()}})
new ResizeObserver(redraw).observe(stage);select()