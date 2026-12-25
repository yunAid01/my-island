import * as T from 'three'

export const ink=0x211c22,cream=0xfff9e9,honey=0xffb630
export const cast=[
 {name:'chicken',skin:0xffe4bf,shirt:0x596165,hair:0x37343a,w:.60,h:.55,tilt:.12},
 {name:'toast',skin:0xffe7cd,shirt:0xffdc86,hair:0x191520,w:.565,h:.61,tilt:-.06},
 {name:'spoon',skin:0xffd4a1,shirt:0xff8624,hair:0x25232b,w:.626,h:.58,tilt:-.13},
 {name:'peace',skin:0xffe3c5,shirt:0x4999df,hair:0xff90e1,w:.574,h:.54,tilt:.08}
] as const

// Paint eyes, brows and mouths in one atlas. Each cheek has its own
// profile and projects onto its own quarter, with no mirrored face behind.
export function portraits(reply=false){
 if(typeof document==='undefined')return new T.MeshStandardMaterial({color:0xffe4be})
 const sheet=document.createElement('canvas')
 sheet.width=1536;sheet.height=384
 const c=sheet.getContext('2d')!
 c.lineCap=c.lineJoin='round'
 const black='#1e1421'
 function line(path:string,width=9,fill?:string){
  const shape=new Path2D(path)
  if(fill){c.fillStyle=fill;c.fill(shape)}
  c.strokeStyle=black;c.lineWidth=width;c.stroke(shape)
 }
 for(const [i,{skin}] of cast.entries()){
  c.save();c.translate(192+384*i,192)
  c.fillStyle='#'+skin.toString(16);c.fillRect(-192,-192,384,384)
  for(const x of [-117,117]){
   const blush=c.createRadialGradient(x,54,0,x,54,48)
   blush.addColorStop(0,'#ff7775');blush.addColorStop(1,'#fb826300')
   c.fillStyle=blush;c.fillRect(x-48,6,96,96)
  }
  if(i===0){
   line(reply?'M-118 3Q-87 -44 -55 4M51 4Q83 -44 113 4':'M-120 -15L-65 -5M49 1L83 -19M57 -43L96 -75',13)
   line('M-109 74L-88 51L-82 59L-62 42L-56 51L-37 37L-29 46L-8 34L2 41L22 30L32 40L43 32L60 45L68 38L94 58',13)
   line('M-77 85Q-67 67 2 63Q55 52 68 64C96 114 -103 158 -77 85Z',8,'#fffdfa')
   line('M-41 90Q-10 103 30 78M-18 82L-13 103M2 79L11 97',5)
  }else if(i===1){
   line(reply?'M-110 -64L-60 -55M39 -55L93 -63M-100 6Q-74 -21 -46 7M49 3Q74 -25 99 2':'M-108 -65L-57 -43M40 -56L89 -49M-95 4L-54 -14M51 -11L85 0',11)
   line('M-116 -45C-173 45 -44 79 -23 5Q-19 -15 -35 -35M-23 -13Q-7 -21 19 -13M35 -43C-21 45 112 66 128 0Q134 -26 109 -45',9)
   line('M-4 -5Q-38 61 6 40L19 49M-44 105Q12 124 68 72',8)
   for(let j=0;j<7;j++)line('M'+(-53+j*14)+' '+(74-j*2)+'l5 11',6)
  }else if(i===2){
   line('M-123 -64L-105 -78L-97 -62L-84 -72L-70 -57L-54 -65L-42 -52M32 -60L46 -45L52 -59L68 -44L76 -58L99 -45L108 -52L117 -46',14)
   line('M-125 -31C-173 57 -49 79 -24 14Q-19 -20 -47 -36M-19 0Q2 -23 21 0M42 -33C-21 36 106 88 127 11Q136 -16 112 -30',8)
   line('M-103 -11L-64 -1M51 -1L95 -11',10)
   if(!reply)line('M-79 -7L-73 1M65 -2L69 2',18)
   line('M-2 0Q-41 47 2 43L16 47M-62 92Q-45 61 -13 91Q8 68 37 91M53 65Q19 98 50 125M-57 115Q-2 146 37 109',8)
  }else{
   line('M-122 -67L-68 -46M66 -42L99 -74',13)
   line('M-145 -44L-23 -35L-25 41L-135 39ZM-21 -19H17M18 -37L142 -48L140 39L23 41Z',9)
   line(reply?'M-103 -18L-69 -1L-103 14M53 0Q79 -23 106 2':'M-97 -18L-69 7M63 4L94 -20',13)
   line('M-12 -13L-19 48L13 49L12 -12',7)
   line('M-99 91Q-113 47 -59 65Q0 87 58 67Q111 51 100 85Q92 143 0 140Q-81 141 -99 91Z',8,'#ea4535')
   line('M-49 70Q-120 172 0 176Q109 172 48 71L1 77L-3 142L1 77Z',7,'#ff958e')
  }
  c.restore()
 }
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.86})
}
