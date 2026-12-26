import type {Neighbor} from '../../../world/residents/roster/neighbors.ts'

// Draw in face UV space. Mirror the silhouette, but keep the glint on the lit side.
export function drawPortrait(p:CanvasRenderingContext2D,s:Neighbor,blink:boolean,speaking:boolean){
 const ink='#211a22',light='#fffefa'
 const subin=s.id==='park-pup',min=s.id==='min',kyung=s.id==='kang',hyo=s.id==='hyoseon',sis=s.id==='sister'
 function stroke(path:string,w:number,c=ink){
  p.strokeStyle=c;p.lineWidth=w;p.stroke(new Path2D(path))
 }
 function fill(path:string,c=ink){
  p.fillStyle=c;p.fill(new Path2D(path))
 }
 function dot(x:number,y:number,w:number,h:number,c:string,r=0){
  p.fillStyle=c;p.beginPath();p.ellipse(x,y,w,h,r,0,Math.PI*2);p.fill()
 }
 p.lineCap='round';p.lineJoin='round'
 for(const side of [-1,1]){
  p.save()
  p.scale(side,1)
  p.translate(kyung?85:subin?93:96,15)
  if(sis)stroke('M14 48Q30 40 46 41',8,'#f59a86')
  else if(s.id==='hyerin')stroke('M9 41q7 -7 13 -2t12 -2t11 -2',10,'#f38079')
  else dot(34,hyo?48:43,hyo?32:26,kyung?12:17,subin?'#eea2a1':min?'#f8b697':'#f59d88',-.09)
  p.save()
  if(speaking)p.translate(0,side===1?-7:-3)
  if(sis)stroke(speaking?'M-38 -30Q0 -46 44 -60':'M-34 -40Q2 -55 42 -51',7)
  else if(kyung)stroke('M-33 -40Q-4 -51 37 -37',7)
  else if(subin)fill('M-43 -48Q-53 -57 -31 -63Q4 -71 42 -54Q51 -45 40 -43Q-7 -50 -43 -48Z')
  else if(min)fill('M-37 -37Q-26 -62 31 -64Q56 -58 43 -47Q20 -42 -37 -37Z')
  else if(hyo)stroke('M-42 -49Q-3 -80 43 -61',7)
  else stroke('M-30 -43Q-14 -39 29 -65',8)
  p.restore()
  if(blink||s.face==='wink'&&side>0){
   stroke(subin?'M-36 -1Q5 15 39 -4':'M-32 1Q0 -18 34 0',7)
  }else if(sis){
   // A double lid with two outer lashes over a calm half-closed eye.
   stroke('M-38 -17Q0 -31 46 -22M-36 -7Q0 -20 45 -12L58 -22M38 -14L50 -30',4.5)
   fill('M-31 0Q-27 -16 6 -15Q35 -14 35 0Q32 20 0 20Q-29 19 -31 0Z')
   dot(-3*side,-1,14,7,light,-.12*side)
  }else if(subin){
   // Heavy upper lash line, a low lid and a long reflection.
   stroke('M-46 -16Q-2 -31 43 -20 M-9 -21l0 -8M4 -22l2 -9M18 -23l3 -8',4)
   fill('M-44 -6Q-38 -21 5 -18Q33 -15 44 1Q39 21 -1 19Q-39 18 -44 -6Z')
   stroke('M-46 -6Q-4 -20 45 -4 M-19 16Q14 25 49 10',5)
   stroke('M-3 29Q14 34 28 27',4)
   dot(-6*side,-2,16,6.8,light,.09*side)
  }else if(kyung){
   // Narrow leaves with rising outer corners.
   fill('M-38 5Q-15 -18 49 -20Q36 -13 33 -5C24 16 -17 24 -38 5Z')
   stroke('M-39 4Q-19 -15 50 -19',5)
   dot(0,-2,14,5,light,-.31)
  }else if(min){
   // Arched brow, distinct split lashes and a small round pupil.
   stroke('M-37 -12Q-7 -26 28 -25 M5 -22l0 -9 M19 -23l3 -9',4)
   fill('M-35 1Q-3 -22 35 -16Q47 -16 52 -25Q51 -11 31 -9Q39 16 -3 18Q-31 17 -28 0Z')
   stroke('M-20 12Q12 24 39 6',4)
   dot(-5*side,-2,9,5.5,light,-.25)
  }else if(hyo){
   // Long double eyelid and two curling lashes.
   stroke('M-41 -20Q-6 -38 32 -29 M-43 -11Q-11 -24 39 -20 Q50 -22 54 -32M24 -20Q36 -33 32 -41',5)
   fill('M-38 6C-35 -28 27 -34 40 -4C56 34 -45 44 -38 6Z')
   dot(-6*side,0,16,8,light,-.14*side)
  }else{
   // Tall glossy eyes, short outer loop, no lower lid.
   fill('M-27 0C-24 -41 23 -39 28 -2C34 46 -31 46 -27 0Z')
   stroke('M20 -15Q37 -14 37 -29',4)
   dot(-7*side,-14,6,5.5,light,-.45)
  }
  p.restore()
 }
 stroke(sis?'M1 16Q9 30 -1 38':'M1 31Q-7 39 0 42',4)
 if(sis&&speaking){
  const open='M-27 60Q4 66 33 57Q22 101 -5 108Q-24 90 -27 60Z'
  fill(open,'#ff9fb4');stroke(open,8)
 }else if(sis){
  // One corner up: she knows.
  stroke('M-42 72Q2 90 46 60M46 60q6 -2 8 -8',6)
 }else if(speaking&&blink){
  const smile='M-45 66Q0 79 45 66C37 124 -37 124 -45 66Z'
  fill(smile,'#ef7b74');stroke(smile,6)
  stroke('M-23 86Q0 101 23 86',7,light)
 }else if(speaking){
  const w=min||s.id==='hyerin'?44:kyung?18:27
  dot(0,81,w,20,ink);dot(0,87,w*.7,9,'#ff9697')
 }else if(subin){
  stroke('M-46 68Q-6 97 48 66M46 60q-4 10 7 16M-5 92l16 0',5)
 }else if(kyung){
  stroke('M-35 70Q-16 86 0 69Q14 83 34 67M-4 88l12 -1',5)
 }else if(hyo){
  dot(-4,80,25,11,'#fa84a5')
  stroke('M-38 68Q-18 84 -9 77Q6 71 24 79M-21 88Q-5 97 19 88M33 65Q13 84 34 99',5)
 }else{
  const mouth=min?'M-55 66C-29 54 -26 67 0 67C25 67 60 51 60 76C55 119 -71 117 -55 66Z':
   s.prop==='peach'?'M-30 65L30 65Q7 142 -30 65Z':'M-58 60Q-3 82 56 56C49 103 -37 126 -58 60Z'
  fill(mouth,'#f69580');stroke(mouth,6)
  if(min)stroke('M-16 115Q0 122 17 115',4)
 }
}
