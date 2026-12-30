import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {furnishings} from '../../world/furniture/furniture.ts'
import {price} from '../../world/plaza/high-street.ts'

// Different surfaces share a few baked meshes rather than dozens of draw calls.
// The merchandise is visual, not an extra stock list or a new collision object.
type Finish='wood'|'ceramic'|'metal'|'cloth'
const finishes:Record<Finish,number>={wood:.79,ceramic:.43,metal:.37,cloth:.94}
const cube=new T.BoxGeometry()
const cyl=new T.CylinderGeometry(1,1,1,12)
const lathe=(points:number[][])=>new T.LatheGeometry(points.map(p=>new T.Vector2(p[0]!,p[1]!)),14)
const pot=lathe([[0,0],[.72,0],[.9,.12],[1,.82],[.87,1],[.70,.93],[.72,.24],[0,.24]])
const kettle=lathe([[0,0],[.68,0],[.92,.16],[1,.50],[.78,.86],[.36,1],[0,1]])
const ring=new T.TorusGeometry(.5,.1,5,12)
const oval=new T.SphereGeometry(1,12,7)
const leaf=new T.ConeGeometry(1,1,5)
const bark=0x81513a,birch=0xc88f56,linen=0xffe9b7,teal=0x499b92,red=0xc35b58,brass=0xd3a15e
export function retailMerchandise(kind:'cafe'|'furniture',width:number){
 const stage=new T.Group(),pieces=new Map<Finish,T.BufferGeometry[]>()
 function add(g:T.Group,geo:T.BufferGeometry,finish:Finish,color:number,x:number,y:number,z:number,w:number,h:number,d:number,tilt=0){
  const obj=new T.Object3D();g.add(obj);obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.z=tilt
  obj.updateWorldMatrix(true,false)
  const part=geo.index?geo.toNonIndexed():geo.clone();part.applyMatrix4(obj.matrixWorld);part.deleteAttribute('uv')
  const rgb=new Float32Array(part.getAttribute('position').count*3),paint=new T.Color(color)
  for(let i=0;i<rgb.length;i+=3)paint.toArray(rgb,i)
  part.setAttribute('color',new T.BufferAttribute(rgb,3))
  const list=pieces.get(finish)??[];list.push(part);pieces.set(finish,list)
 }
 function shelf(x:number,y:number,z=-1.02){
  const g=new T.Group();g.position.set(x,y,z);stage.add(g);return g
 }
 function block(g:T.Group,color:number,x:number,y:number,z:number,w:number,h:number,d:number,finish:Finish='wood'){
  add(g,cube,finish,color,x,y,z,w,h,d)
 }
 function mug(g:T.Group,color:number,x=0,y=0){
  add(g,pot,'ceramic',color,x,y,0,.104,.21,.104)
  add(g,ring,'ceramic',color,x+.104,y+.11,0,.16,.17,.12)
 }
 function teaTin(g:T.Group,color:number){
  add(g,cyl,'metal',color,0,.17,0,.152,.34,.15)
  add(g,cyl,'metal',brass,0,.355,0,.168,.045,.165)
  block(g,linen,0,.19,.151,.18,.105,.014,'cloth')
 }
 function bag(g:T.Group,color:number){
  block(g,color,0,.19,0,.28,.38,.26,'cloth')
  block(g,bark,0,.375,0,.29,.036,.263)
  block(g,linen,0,.19,.14,.21,.14,.012,'cloth')
  add(g,oval,'wood',bark,0,.19,.149,.039,.057,.012,.4)
 }
 for(const [row,y] of [.56,1.38,2.20].entries())for(const [column,x] of [-width*.56,0,width*.56].entries()){
  const g=shelf(x,y+.06)
  const slot=row*3+column
  if(kind==='cafe'){
   if(slot===0||slot===6){bag(g,slot===0?0xdbc18b:birch)}
   else if(slot===1||slot===5){teaTin(g,slot===1?teal:red)}
   else if(slot===2||slot===7){mug(g,slot===2?teal:red,-.135);mug(g,linen,.155)}
   else if(slot===3){
    add(g,kettle,'ceramic',linen,0,0,0,.19,.337,.18)
    add(g,oval,'ceramic',teal,0,.354,0,.083,.04,.084)
    add(g,leaf,'ceramic',linen,-.22,.215,0,.057,.23,.056,-.78)
    add(g,ring,'ceramic',teal,.147,.204,0,.26,.25,.14)
   }else if(slot===4){
    add(g,cyl,'ceramic',linen,0,.035,0,.224,.07,.222)
    for(let i=-1;i<=1;i++)add(g,cyl,'wood',0xc88d50,i*.103,.093+Math.abs(i)*.017,0,.094,.044,.092)
   }else{
    add(g,cyl,'metal',brass,0,.2,0,.153,.4,.154)
    block(g,bark,0,.365,.15,.17,.04,.05)
   }
  }else if(slot===0||slot===7){
   block(g,birch,0,.19,0,.43,.38,.31)
   for(const i of [-1,1]){
    block(g,linen,0,.19+i*.086,.159,.39,.145,.026)
    block(g,brass,0,.19+i*.086,.185,.105,.025,.039,'metal')
   }
   for(const i of [-1,1])block(g,bark,i*.16,.025,.12,.052,.05,.06)
  }else if(slot===1){
   add(g,cyl,'metal',brass,0,.027,0,.15,.054,.15)
   add(g,cyl,'metal',brass,0,.18,0,.037,.29,.037)
   add(g,pot,'cloth',linen,0,.245,0,.177,.17,.177)
  }else if(slot===2||slot===6){
   for(const [i,color] of [teal,linen,red].entries()){
    block(g,color,0,.046+i*.081,0,.42-i*.042,.078,.3,'cloth')
    block(g,bark,-.08,.046+i*.081,.156,.045,.045,.01)
   }
  }else if(slot===3){
   block(g,bark,0,.23,0,.365,.46,.08)
   block(g,linen,0,.232,.05,.31,.40,.025,'cloth')
   add(g,leaf,'wood',teal,0,.18,.066,.12,.18,.017,.1)
   add(g,oval,'wood',brass,.071,.323,.068,.033,.034,.012)
  }else if(slot===4||slot===8){
   add(g,pot,'ceramic',slot===4?teal:red,0,0,0,.125,.22,.125)
   for(let i=-1;i<=1;i++){
    add(g,leaf,'cloth',i===0?0x83b267:0x69954f,i*.062,.3,0,.07,.21,.06,i*-.46)
   }
  }else{
   block(g,bark,0,.026,0,.43,.052,.32)
   block(g,birch,0,.17,0,.42,.25,.31)
   block(g,bark,0,.313,0,.45,.066,.34)
   for(let i=-2;i<=2;i++)block(g,linen,i*.077,.171,.158,.019,.222,.012,'cloth')
   block(g,brass,0,.224,.185,.073,.07,.026,'metal')
  }
 }
 // Side wainscot and board trim give wood faces visible thickness and joints.
 for(const x of [-width,width]){
  const g=shelf(x,0,-.35)
  for(let i=-2;i<=2;i++){
   const z=i*.36
   block(g,birch,0,.75,z,.033,1.06,.31)
  }
  block(g,bark,0,1.31,0,.06,.085,2)
 }
 const root=new T.Group();root.name='retail-merchandise-'+kind
 for(const [finish,parts] of pieces){
  const geo=mergeGeometries(parts)
  parts.forEach(p=>p.dispose())
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:finishes[finish],metalness:finish==='metal'?.17:0}))
  mesh.castShadow=mesh.receiveShadow=true;mesh.name='retail-'+finish;root.add(mesh)
 }
 return root
}

export function retailPriceSign(kind:'cafe'|'furniture'){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96
 const c=canvas.getContext('2d')!
 c.fillStyle='#65412f';c.fillRect(0,0,512,96);c.fillStyle='#fff1cb';c.fillRect(7,7,498,82)
 c.fillStyle='#60432b';c.font='bold 36px Jua,sans-serif';c.textAlign='center';c.textBaseline='middle'
 if(kind==='cafe')c.fillText('차 '+price.tea+'  ·  쿠키 '+price.cookie+' 마일',256,48)
 else for(let i=0;i<3;i++)c.fillText(furnishings[i]!.price+' 마일',85+171*i,48)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return new T.Mesh(new T.PlaneGeometry(kind==='cafe'?1.67:4.5,kind==='cafe'?.315:.23),new T.MeshBasicMaterial({map}))
}
