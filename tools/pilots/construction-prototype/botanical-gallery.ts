import * as T from 'three'
import {botanicalPlant} from '../../../src/render/construction-prototype/botany.ts'
import {species,type Species,type Stage} from '../../../src/world/construction/garden.ts'
import {box,group} from '../../../src/render/pets/toys.ts'
const target=document.getElementById('stage')!
const r=new T.WebGLRenderer({antialias:true});r.setPixelRatio(1);r.toneMapping=T.ACESFilmicToneMapping;r.setSize(target.clientWidth,target.clientHeight,false);target.append(r.domElement)
const s=new T.Scene();s.background=new T.Color(0xdde9d8)
s.add(new T.HemisphereLight(0xfff6df,0x99b5bd,2.75));const sun=new T.DirectionalLight(0xffe1b7,2.25);sun.position.set(-6,10,6);s.add(sun)
const c=new T.OrthographicCamera(-1,1,1,-1,.1,100),root=group(s)
function badge(name:string,detail:string){const a=document.createElement('canvas');a.width=450;a.height=130;const p=a.getContext('2d')!;p.fillStyle='#fff7df';p.beginPath();p.roundRect(4,4,442,122,18);p.fill();p.strokeStyle='#aa9b75';p.lineWidth=4;p.stroke();p.fillStyle='#405b4b';p.textAlign='center';p.font='bold 39px sans-serif';p.fillText(name,225,52,410);p.font='31px sans-serif';p.fillText(detail,225,99,415);const t=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(a),transparent:true,depthTest:false}));t.scale.set(2.42,.7,1);return t}
const islands={lava:'용암섬',sky:'하늘섬',ice:'얼음섬',amazon:'아마존섬',deep:'심해섬',desert:'사막섬',squirrel:'다람쥐섬',moon:'달나라'}
function render(mode:'all'|'growth'){
 root.traverse(o=>{if(o instanceof T.Sprite){o.material.map?.dispose();o.material.dispose()}else if(o instanceof T.Mesh&&o.userData.ownGeometry)o.geometry.dispose()});root.clear()
 if(mode==='all'){
  box(root,0xb4c29d,0,-.2,0,12.3,.4,13.3)
  Object.entries(species).forEach(([id,sp],i)=>{
   const x=(i%4-1.5)*2.9,z=(Math.floor(i/4)-1.5)*3.1,g=group(root,x,0,z)
   botanicalPlant(g,id as Species,sp.shape==='bloom'||sp.shape==='vine'||sp.shape==='succulent'?'flower':'mature')
   const tag=badge(sp.name,islands[sp.island]);tag.position.set(0,.28,1.0);g.add(tag)
  })
  c.position.set(2,15.5,18);c.lookAt(0,.1,0)
 }else{
  box(root,0xb4c29d,0,-.20,0,12.2,.4,3.4)
  const phases:Stage[]=['seed','sprout','mature','flower'],names=['씨앗','새싹','성목','개화']
  phases.forEach((phase,i)=>{const g=group(root,(i-1.5)*2.9,0,0);botanicalPlant(g,'starbloom',phase);const tag=badge(names[i]!,'별자리 수국');tag.position.set(0,.3,1.0);g.add(tag)})
  c.position.set(1,7.5,13);c.lookAt(0,.8,0)
 }
 const aspect=target.clientWidth/target.clientHeight,half=mode==='all'?Math.max(7.5,6.7/aspect):Math.max(3.3,6.6/aspect)
 c.left=-half*aspect;c.right=half*aspect;c.top=half;c.bottom=-half;c.updateProjectionMatrix();r.render(s,c)
 document.getElementById('metrics')!.textContent='Draw calls '+r.info.render.calls+' · Triangles '+r.info.render.triangles
 document.getElementById('title')!.textContent=mode==='all'?'여덟 섬의 식물 16종':'별자리 수국 성장 과정'
}
document.getElementById('all')!.onclick=()=>render('all');document.getElementById('growth')!.onclick=()=>render('growth');render('all')
