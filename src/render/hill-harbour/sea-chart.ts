import * as T from 'three'
import {legLength,pointAt} from '../../world/cruise/route.ts'
import {frontPort,hillPort} from '../../world/shops/port-names.ts'
import {joiner} from '../parts/house-kit.ts'

// The round trip on a framed chart, drawn from the route the ships really take.
export function seaChart(root:T.Object3D,x:number,y:number,z:number){
 const w=2.5,h=1.9,k=joiner(937)
 k.box(0x7b4a33,x-.02,y,z,.09,h+.2,w+.2);root.add(k.bake('sea-chart-frame'))
 if(typeof document==='undefined')return
 const c=document.createElement('canvas');c.width=640;c.height=486
 const g=c.getContext('2d')!,at=(a:number,b:number):[number,number]=>[320+a*.82,243+b*.82]
 g.fillStyle='#bfe6ea';g.fillRect(0,0,640,486);g.strokeStyle='#ffffff88';g.lineWidth=2
 for(let i=1;i<8;i++){g.beginPath();g.moveTo(i*80,0);g.lineTo(i*80,486);g.moveTo(0,i*80);g.lineTo(640,i*80);g.stroke()}
 g.fillStyle='#97c455';g.strokeStyle='#f0dcb4';g.lineWidth=9
 const land=(a:number,b:number,r:number,q:number)=>{g.beginPath();g.ellipse(...at(a,b),r,q,0,0,7);g.stroke();g.fill()}
 land(0,10,84,74);land(-5,-98,50,42);for(const [a,b] of [[-185,-60],[-190,75],[185,-60],[190,75]] as const)land(a,b,27,24)
 g.setLineDash([14,10]);g.lineWidth=6
 for(const leg of [0,1] as const){g.strokeStyle=leg?'#d2503f':'#2a6f9a';g.beginPath();for(let d=0;d<=legLength(leg);d+=8){const p=pointAt(leg,d);g[d?'lineTo':'moveTo'](...at(p.x,p.z))}g.stroke()}
 g.setLineDash([]);g.font='bold 32px Jua,sans-serif';g.textAlign='center'
 for(const [name,a,b,dy] of [[hillPort,-83,-160,-22],[frontPort,0,147,48]] as const){const [u,v]=at(a,b);g.fillStyle='#33475c';g.beginPath();g.arc(u,v,10,0,7);g.fill();g.lineWidth=8;g.strokeStyle='#fffaea';g.strokeText(name,u,v+dy);g.fillText(name,u,v+dy)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));m.position.set(x-.075,y,z);m.rotation.y=-Math.PI/2;root.add(m)
}
