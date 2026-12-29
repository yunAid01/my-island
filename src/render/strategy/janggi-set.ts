import * as T from 'three'
import {cha,gung,jol,ma,po,sa,sang} from '../../world/strategy/janggi.ts'
import {brush} from './brush.ts'

// Eight-sided birch tiles, bigger for the bigger ranks, painted green for 초
// and red for 한.
const radius=(type:number)=>type===gung?.47:type===cha||type===po||type===ma||type===sang?.41:.335
export const janggiTall=(type:number)=>type===gung?.3:type===jol||type===sa?.22:.26
const hanja:Record<number,[string,string]>={[cha]:['車','차'],[po]:['包','포'],[ma]:['馬','마'],[sang]:['象','상'],[sa]:['士','사']}
const letters=(v:number)=>Math.abs(v)===gung?v>0?['楚','초']:['漢','한']:Math.abs(v)===jol?v>0?['卒','졸']:['兵','병']:hanja[Math.abs(v)]!
const wood=new T.MeshStandardMaterial({color:0xf3cf93,roughness:.55})
const bodies=new Map<number,T.BufferGeometry>()
export function janggiBody(type:number){
 const r=radius(type),h=janggiTall(type);let g=bodies.get(r)
 if(!g){
  const bevel=.05,s=new T.Shape()
  for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,q=(r-bevel)/Math.cos(Math.PI/8);s[i?'lineTo':'moveTo'](q*Math.cos(a),q*Math.sin(a))}
  s.closePath()
  g=new T.ExtrudeGeometry(s,{depth:h-bevel*2,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3}).rotateX(-Math.PI/2).translate(0,bevel,0)
  bodies.set(r,g)
 }
 return {geo:g,mat:wood}
}
const order=[gung,cha,po,ma,sang,sa,jol].flatMap(v=>[v,-v]),cell=256
let sheet:{canvas:HTMLCanvasElement,map:T.CanvasTexture,mat:T.MeshStandardMaterial,hangul:boolean|undefined}|undefined
const faces=new Map<number,T.BufferGeometry>()
function paint(x:CanvasRenderingContext2D,v:number,i:number,hangul:boolean){
 const cx=(i%4+.5)*cell,cy=(Math.floor(i/4)+.5)*cell,color=v>0?'#1d7a4c':'#c8372f',[old,word]=letters(v)
 x.save();x.translate(cx,cy);x.strokeStyle=color;x.fillStyle=color
 // A thin painted border follows the eight sides.
 x.lineWidth=5;x.lineJoin='round';x.beginPath();for(let k=0;k<8;k++){const a=(k+.5)*Math.PI/4,q=106/Math.cos(Math.PI/8);x[k?'lineTo':'moveTo'](q*Math.cos(a),q*Math.sin(a))}x.closePath();x.globalAlpha=.5;x.stroke();x.globalAlpha=1
 if(hangul){x.font='150px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(word!,0,8)}
 else{
  const [d,l,t,r,b]=brush[old!]!,k=168/Math.max(r-l,b-t)
  x.scale(k,k);x.translate(-(l+r)/2,-(t+b)/2);const p=new Path2D(d);x.lineWidth=16;x.fill(p);x.stroke(p)
 }
 x.restore()
}
export function janggiFaces(hangul:boolean){
 if(!sheet){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=cell*4
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  sheet={canvas,map,hangul:undefined,mat:new T.MeshStandardMaterial({map,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2})}
 }
 if(sheet.hangul!==hangul){
  const x=sheet.canvas.getContext('2d')!;x.clearRect(0,0,cell*4,cell*4)
  order.forEach((v,i)=>paint(x,v,i,hangul));sheet.hangul=hangul;sheet.map.needsUpdate=true
 }
 return sheet.mat
}
export function janggiFace(v:number){
 let g=faces.get(v);if(g)return g
 const i=order.indexOf(v),r=radius(Math.abs(v))-.045,uv=[i%4/4,1-(Math.floor(i/4)+1)/4]
 g=new T.PlaneGeometry(r*2,r*2);const a=g.getAttribute('uv') as T.BufferAttribute
 for(let k=0;k<a.count;k++)a.setXY(k,uv[0]!+a.getX(k)/4,uv[1]!+a.getY(k)/4)
 g.rotateX(-Math.PI/2).translate(0,janggiTall(Math.abs(v))+.002,0);faces.set(v,g);return g
}
