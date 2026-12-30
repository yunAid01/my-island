import * as T from 'three'
import {islandNow} from '../../island-time.ts'
import {callText,shipClock} from '../../world/cruise/ports.ts'
import {hillPort} from '../../world/shops/port-names.ts'

// The departures over the counter, painted again only when a word changes.
export function sailingBoard(root:T.Object3D,x:number,y:number,z:number){
 const w=4.5,h=1.5
 if(typeof document==='undefined')return ()=>{}
 const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w)
 const g=c.getContext('2d')!,map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));m.position.set(x,y,z);root.add(m)
 let shown=''
 return ()=>{
  const t=shipClock(),lap=t===undefined?'오늘은 쉬어요':callText('hill',t).split(' · ').at(-1)!,at=new Date(islandNow()+9*36e5).toISOString().slice(11,16)
  if(shown===lap+at)return
  shown=lap+at
  g.fillStyle='#24384c';g.fillRect(0,0,c.width,c.height);g.fillStyle='#33506a';g.fillRect(0,0,c.width,92)
  g.textBaseline='middle';g.textAlign='left';g.font='bold 48px Jua,sans-serif';g.fillStyle='#ffdf93';g.fillText(hillPort+' 배편',36,49)
  g.textAlign='right';g.fillStyle='#fff8e6';g.fillText(at,988,49)
  for(const [i,[name,when,dot]] of ([['꾸버랜드','언제든 바로 출발','#c79be0'],['우리 섬 한 바퀴',lap,'#7cc8e8']] as const).entries()){
   const row=154+i*110;if(i){g.fillStyle='#2c445b';g.fillRect(20,row-52,984,104)}
   g.fillStyle=dot;g.beginPath();g.arc(58,row,16,0,7);g.fill()
   g.textAlign='left';g.fillStyle='#fff8e6';g.font='bold 56px Jua,sans-serif';g.fillText(name,96,row+3)
   g.textAlign='right';g.fillStyle='#ffdf93';g.font='bold 48px Jua,sans-serif';g.fillText(when,988,row+3)
  }
  map.needsUpdate=true
 }
}
