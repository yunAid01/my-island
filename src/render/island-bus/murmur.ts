import * as T from 'three'
import {words} from '../../world/island-bus/lines/rest.ts'

// The words over the drivers' heads: one picture holds every balloon, and only
// whoever talks near the player shows his.
const wide=448,tall=112,columns=2,rows=Math.ceil(words.length/columns),w=2.1,h=w*tall/wide,hear=26
function sheet(){
 const c=document.createElement('canvas'),map=new T.CanvasTexture(c);c.width=wide*columns;c.height=tall*rows
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const draw=()=>{
  const p=c.getContext('2d')!;p.clearRect(0,0,c.width,c.height);p.textAlign='center';p.textBaseline='middle';p.lineJoin='round'
  words.forEach((text,i)=>{
   const x=i%columns*wide,y=Math.floor(i/columns)*tall
   p.beginPath();p.roundRect(x+10,y+8,wide-20,74,34);p.moveTo(x+wide/2-15,y+80);p.lineTo(x+wide/2,y+103);p.lineTo(x+wide/2+15,y+80)
   p.strokeStyle='#5b4033';p.lineWidth=7;p.stroke();p.fillStyle='#fff6e0';p.fill()
   p.fillStyle='#5b4033';p.font='42px Jua,sans-serif';p.fillText(text,x+wide/2,y+47,wide-60)
  });map.needsUpdate=true
 }
 draw();const all=words.join('');if(!document.fonts.check('42px Jua',all))void document.fonts.load('42px Jua',all).then(draw,()=>{})
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,fog:false})
}
let paper:T.MeshBasicMaterial|undefined
const cards=new Map<number,T.PlaneGeometry>()
function card(word:number){
 let g=cards.get(word)
 if(!g){
  g=new T.PlaneGeometry(w,h);const uv=g.getAttribute('uv'),col=word%columns,row=Math.floor(word/columns)
  for(let i=0;i<uv.count;i++)uv.setXY(i,(col+uv.getX(i))/columns,1-(row+1-uv.getY(i))/rows)
  cards.set(word,g)
 }
 return g
}
/** The balloon of one driver; `root` is where drivers stand. */
export function murmur(root:T.Object3D){
 let mesh:T.Mesh|undefined
 return {tick(at:{x:number,y:number,z:number},says:{word:number,u:number}|undefined,eye:{x:number,y:number,z:number}){
  const on=!!says&&says.u<.92&&Math.hypot(at.x-eye.x,at.z-eye.z)<hear
  if(!on){if(mesh)mesh.visible=false;return}
  if(!mesh){mesh=new T.Mesh(card(says!.word),paper??=sheet());mesh.name='driver-words';mesh.renderOrder=8;root.add(mesh)}
  mesh.visible=true;mesh.geometry=card(says!.word)
  const pop=Math.min(1,says!.u/.07,(.92-says!.u)/.05);// From afar it is drawn larger, or nobody could read it.
  const big=Math.max(1,Math.min(1.8,Math.hypot(at.x-eye.x,at.y-eye.y,at.z-eye.z)/8))
  mesh.scale.setScalar(Math.max(.01,pop*big));mesh.position.set(at.x,at.y+1.85+h*big/2,at.z);mesh.rotation.set(0,Math.atan2(eye.x-at.x,eye.z-at.z),0)
 }}
}
