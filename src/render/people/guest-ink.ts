// Coordinates share the players' 256-unit cheek atlas. Positive x points out
// towards the ear, so the two lashes follow the lid on either side.
export function guestInk(c:CanvasRenderingContext2D,role:2|3,blink:boolean,wave:boolean){
 const ink='#181318',paper='#fffdf7',coral='#ff8779'
 const fill=(d:string,color:string)=>{
  c.fillStyle=color
  c.fill(new Path2D(d))
 }
 const line=(d:string,w:number)=>{
  c.strokeStyle=ink;c.lineWidth=w
  c.stroke(new Path2D(d))
 }
 for(const side of [-1,1]){
  c.save()
  c.translate(128,0);c.scale(side,1)
  if(role===2){
   fill('M49 150 C51 143 80 140 81 147 C82 155 49 158 49 150Z','#ff986f')
   line('M20 102 Q37 99 57 91',3.8)
   if(blink)line('M22 127 Q42 139 62 126 M53 130 L58 136 M59 128 L66 132',3.5)
   else{
    line('M18 117 Q33 105 64 109 M17 123 Q32 111 67 116 M46 114 L48 105 M56 114 L59 104',3.1)
    fill('M22 126 C23 116 35 113 48 115 C61 117 65 128 58 135 C49 144 18 141 22 126Z',ink)
    fill('M33 125 C34 120 48 119 49 124 C50 130 35 132 33 125Z',paper)
   }
  }else{
   fill('M55 149 C56 138 79 138 79 149 C77 159 54 159 55 149Z','#ffad83')
   if(blink)line('M26 128 Q39 114 54 128',4.5)
   else{
    fill('M26 127 C26 103 52 103 53 125 C54 149 25 149 26 127Z',ink)
    fill('M32 120 Q33 110 42 115 L35 121Z',paper)
    line('M48 115 Q53 116 53 111',2.4)
   }
  }
  c.restore()
 }
 if(role===2){
  line('M126 134 Q124 138 128 140',2.2)
  const v=wave?'M114 150 L142 150 Q135 182 127 170Z':'M115 151 L128 167 L141 151'
  if(wave)fill(v,coral)
  line(v,3.8)
 }else{
  const triangle=wave?'M105 146 Q129 149 151 146 Q132 211 105 146Z':'M111 148 Q128 145 145 148 Q130 198 111 148Z'
  fill(triangle,coral);line(triangle,3.5)
 }
}
