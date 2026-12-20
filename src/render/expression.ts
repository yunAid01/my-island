import * as T from 'three'
import {shell} from './tailoring.ts'

// Paint directly onto the cheek surface, keeping both eyes in register as the head turns.
function paint(park:boolean,blink:boolean,smile:boolean){
 const mat=new T.MeshStandardMaterial({color:0xffdfb7,roughness:.89})
 if(typeof document==='undefined')return mat
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d')!
 ctx.scale(2,2)
 const ink='#251b22'
 ctx.fillStyle='#ffe4bd'
 ctx.fillRect(0,0,256,256)
 ctx.lineCap='round';ctx.lineJoin='round'
 function line(d:string,width:number,fill?:string){
  const path=new Path2D(d)
  if(fill){ctx.fillStyle=fill;ctx.fill(path)}
  ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke(path)
 }
 function spot(x:number,y:number,w:number,h:number,c:string){
  ctx.fillStyle=c;ctx.save();ctx.translate(x,y);ctx.scale(w,h)
  ctx.fill(new Path2D("M-.94 .28 Q-1 -.42 -.53 -.82 Q-.12 -1.18 .44 -.94 Q1 -.69 .97 .12 Q.92 .95 .19 .99 Q-.73 1.07 -.94 .28Z"))
  ctx.restore()
 }
 for(const s of [-1,1]){
  ctx.save()
  ctx.translate(128,0);ctx.scale(s,1)
  spot(70,148,park?12:11,park?8:5,park?'#f87c75':'#ffae8a')
  if(blink){
   line('M19 132 Q42 113 64 130',5)
  }else if(park){
   line('M18 122 Q35 112 63 115 L58 130 Q54 138 27 136 L19 132 Z',4,'#fffff8')
   line('M30 119 L44 117 Q47 132 35 132 L31 129 Z',2,ink)
   spot(36,122,3,2,'#ffffff')
  }else{
   line('M15 120 Q39 120 64 114 C63 148 20 151 15 120Z',3.7,ink)
   line('M14 120 L69 114',3.4)
   spot(s===1?49:30,125,7,2.1,'#fff8db')
  }
  line(park?'M13 113 L45 98':'M14 111 L52 95',3.5)
  ctx.restore()
 }
 if(park){
  line(smile?'M106 149 Q128 153 151 148 Q129 202 106 149Z':'M109 148 Q126 146 147 150 L146 173 Q130 176 108 172 Z',4,'#f57c86')
 }else{
  line('M127 132 L129 144',3)
  if(smile){
   line('M98 154 Q128 158 161 150 C164 179 101 188 98 154Z',4,'#fffefa')
   line('M136 157 L137 166 L153 164',2)
  }else line('M99 157 C110 167 141 167 156 151',3.8)
 }
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 mat.color.set(0xffffff);mat.map=texture
 return mat
}
export function face(head:T.Group,park:boolean){
 const moods=[paint(park,false,false),paint(park,true,false),paint(park,false,true)]
 const mesh=new T.Mesh(shell('cheeks'),moods[0]!)
 mesh.name='face';mesh.castShadow=true
 head.add(mesh)
 return (t:number,wave:boolean)=>{
  mesh.material=moods[wave?2:t%4.15<.124?1:0]!
 }
}
