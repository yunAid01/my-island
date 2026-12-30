import type {Region} from '../../world/land/terrain.ts'

const inks={
 home:'#713944',lava:'#712841',sky:'#315489',ice:'#204872',amazon:'#164c49',
 deep:'#443779',desert:'#874528',squirrel:'#683425',moon:'#4a3d83'
}

/** Small embroidered-looking mascots. Coordinates are relative to the face. */
export function drawCrest(c:CanvasRenderingContext2D,id:Region){
 c.save()
 c.translate(300,292)
 c.lineJoin=c.lineCap='round'
 const ink=inks[id],milk='#fff9de',gold='#ffbc37',peach='#ff8584',mint='#56d9ad'
 function paint(path:Path2D,fill:string,line=9){
  if(fill){c.fillStyle=fill;c.fill(path)}
  if(line){c.strokeStyle=ink;c.lineWidth=line;c.stroke(path)}
 }
 function cut(d:string,fill:string,line=9){paint(new Path2D(d),fill,line)}
 function dot(x:number,y:number,w:number,h:number,fill:string,line=0,tilt=0){
  const p=new Path2D()
  p.ellipse(x,y,w,h,tilt,0,2*Math.PI)
  paint(p,fill,line)
 }
 function pair(draw:()=>void){
  c.save();draw();c.scale(-1,1);draw();c.restore()
 }
 function star(x:number,y:number,r:number,fill=gold){
  c.save();c.translate(x,y);c.scale(r/40,r/40)
  cut('M0-43 Q6-6 37 0 Q6 6 0 43 Q-6 6-37 0 Q-6-6 0-43Z',fill,6)
  c.restore()
 }
 function smile(y:number){
  cut(`M-23 ${y} q23 25 46 0`,'',8)
 }
 function eyes(x:number,y:number){
  pair(()=>{
   dot(x+26,y+24,21,11,peach)
   dot(x,y,14,20,ink)
   dot(x-4,y-7,5,6,'#fff')
  })
 }
 const head='M0-109 C97-109 135-54 138 21 Q145 136 0 137 Q-145 136-138 21 C-135-54-97-109 0-109Z'
 switch(id){
  case 'home':
   pair(()=>{
    cut('M45-70 Q118-174 144-110 Q160-51 109-8Z','#ffa89e')
    cut('M80-71 Q144-144 120-58Z',peach,0)
   })
   cut(head,'#ffb6ac')
   cut('M0-97 Q0-190 92-172 Q91-113 0-97Z',mint)
   cut('M0-97 Q-20-167-78-145 Q-69-92 0-97Z','#a2db61')
   eyes(67,3)
   dot(0,49,55,34,'#ff8787',8)
   pair(()=>dot(19,48,7,13,ink))
   smile(96)
   break
  case 'lava':
   cut('M-103 57 Q-198-13-117-128 L-96-84 Q-26-159-63-217 Q43-203 73-100 L110-144 Q182-32 105 58Z','#ff6438')
   cut('M-65-43 Q17-123-10-154 Q61-123 68-41Z',gold,0)
   pair(()=>cut('M69-30 Q152-35 172-91 Q183 11 98 27Z',milk))
   cut('M-143 71 Q-114-59-70-56 Q0-31 70-56 Q114-59 143 71 Q174 144 0 144 Q-174 144-143 71Z','#a04a52')
   cut('M-78-49 L-66 7 L-32-17 L0 7 L41-25 L68 0 L77-49 Q0-26-78-49Z',gold,0)
   eyes(59,61);smile(87)
   break
  case 'sky':
   pair(()=>cut('M74 0 Q142 2 205-76 Q233-18 172 17 Q218 13 175 57 Q140 101 80 75Z','#81d9fa'))
   cut('M-97-31 C-88-146 81-152 95-40 C190-36 179 100 99 101 Q0 132-99 101 C-188 89-177-28-97-31Z','#d6f6ff')
   cut('M-66-40 Q-48-98 20-91 Q-17-47-66-40Z','#fff',0)
   dot(0,-160,92,24,gold,8)
   dot(0,-160,60,10,milk)
   eyes(57,21);smile(54)
   break
  case 'ice':
   pair(()=>dot(115,55,37,85,'#397fc3',9,-.64))
   cut(head,'#458ccd')
   cut('M0-23 C-113-130-183 119 0 118 C183 119 113-130 0-23Z',milk,0)
   cut('M-64-99 L-92-164 L-38-145 L0-212 L38-145 L92-164 L64-99Z','#90edfd')
   star(0,-144,24)
   eyes(53,19)
   cut('M-27 48 Q0 21 27 48 Q0 91-27 48Z',gold,7)
   break
  case 'amazon':
   pair(()=>{
    cut('M76 109 Q117-99 211-110 Q209-41 171-22 L203-29 Q191 79 76 109Z',mint)
    cut('M106 70 Q127 19 169-52','',6)
   })
   cut('M-93-44 Q-159-150-85-119 Q-61-192-14-123 Q83-199 61-66Z','#61bc54')
   cut(head,'#268774')
   dot(0,31,114,89,'#fff4bd')
   eyes(65,14)
   cut('M-44 38 Q-37-5 22 11 Q73 31 37 91 Q22 59-18 62 Q-49 62-44 38Z',gold,7)
   cut('M-35 44 Q5 31 38 69 Q0 58-18 59Z',peach,0)
   break
  case 'deep':
   for(let i=-2;i<=2;i++){
    c.save();c.translate(i*49,62);c.rotate(-i*.16)
    cut('M-20 0 C-4 30-60 57-22 89 Q11 117 19 80 Q-7 78 16 47 Q33 21 20 0Z','#79ddeb',7)
    c.restore()
   }
   cut('M-150 33 C-147-201 147-201 150 33 Q131 94 88 66 Q43 103 0 70 Q-43 103-88 66 Q-131 94-150 33Z','#ba9eee')
   dot(-48,-92,36,15,milk,0,-.44)
   eyes(65,0);smile(30)
   dot(133,-125,25,25,'#88edf3',7)
   dot(126,-133,6,6,'#fff')
   break
  case 'desert':
   pair(()=>{
    cut('M22-65 Q198-279 182-135 Q172-24 98 12Z','#ffc365')
    cut('M73-69 Q193-221 107-33Z','#ed805c',0)
   })
   cut(head,'#ffc365')
   pair(()=>cut('M0 53 Q63 67 131 15 Q123 122 0 129Z',milk,0))
   eyes(59,15)
   cut('M-18 44 Q0 37 18 44 Q0 78-18 44Z',ink,5)
   smile(75)
   break
  case 'squirrel':
   pair(()=>dot(102,-79,45,54,'#e7773b',9,.25))
   cut(head,'#e98946')
   pair(()=>dot(53,60,66,52,milk))
   cut('M-104-71 Q-117-131-41-150 L-26-191 L7-184 L4-153 Q92-151 104-71 Q27-46-104-71Z','#9a5938')
   cut('M-67-94 L-40-111 M-19-92 L7-109 M31-92 L56-108','',6)
   eyes(59,12)
   cut('M-16 45 H16 Q0 74-16 45Z',ink,4);smile(71)
   break
  case 'moon':
   dot(-23,-39,155,155,gold,9)
   dot(-57,-134,19,15,'#eb922f')
   pair(()=>{
    dot(63,-87,34,121,milk,9,.28)
    dot(63,-92,14,85,'#e89bd2',0,.28)
   })
   cut(head,'#eee4ff')
   eyes(57,17);smile(55)
   star(0,-70,23)
   break
 }
 if(id!=='desert')star(-165,-154,22)
 star(167,119,21,mint)
 c.restore()
}
