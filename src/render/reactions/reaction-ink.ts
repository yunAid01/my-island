import type {Emotion} from '../../world/reactions/reaction.ts'
// Draw in the real cheek atlas. Native owners retain their own eye fill and
// mouth contour accents; hair, ears, nose, skin tone and meshes never change.
type FaceLayout={eyeX:number,eyeY:number,browY:number,cheekX:number,cheekY:number,mouthY:number,whiteEyes:boolean}
export const nativeLayout=(park:boolean):FaceLayout=>({eyeX:42,eyeY:126,browY:104,cheekX:70,cheekY:149,mouthY:162,whiteEyes:park})
export const neighborLayout:FaceLayout={eyeX:48,eyeY:135,browY:110,cheekX:65,cheekY:159,mouthY:169,whiteEyes:false}
export function reactionInk(c:CanvasRenderingContext2D,kind:Emotion,l:FaceLayout,skin:string){
 const ink='#251b22',rose='#ee746e',pale='#fffdf1'
 c.lineCap=c.lineJoin='round'
 function stroke(path:string,width=4,color=ink){c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path))}
 function shape(path:string,fill:string,width=4){c.fillStyle=fill;c.fill(new Path2D(path));stroke(path,width)}
 function dot(x:number,y:number,w:number,h:number,fill:string){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fill()}
 for(const side of [-1,1]){
  const x=128+side*l.eyeX
  c.fillStyle=skin;c.fillRect(x-30,l.browY-15,60,l.eyeY-l.browY+37)
  // Clean only the expressive features; the original centre nose remains.
  c.save();c.translate(x,l.eyeY);c.scale(side,1)
  if(kind==='excited'){stroke('M18 -11L-10 0L18 12',5);dot(29,25,14,8,rose)}
  if(kind==='angry'){
   stroke('M-19 -15L22 -29',5)
   shape('M-21 -5Q1 -1 21 -9Q14 17 -16 11Z',l.whiteEyes?pale:ink)
   if(!l.whiteEyes)dot(4,1,5,2,pale)
   dot(26,25,12,7,'#f68a73')
  }
  if(kind==='sad'){
   stroke('M-20 -21Q0 -31 19 -17',4)
   stroke('M-21 2Q-1 15 20 1',5)
   shape('M18 11Q9 25 18 32Q28 25 18 11Z','#b9e7fb',2)
  }
  if(kind==='shy'){
   stroke('M-21 2Q0 13 21 1',4.2)
   stroke('M-16 -20Q0 -26 15 -18',3)
   dot(27,25,13,8,'#f49690')
   for(let i=0;i<3;i++)stroke('M'+(18+i*6)+' 20l-3 8',1.7,'#cf5d62')
  }
  if(kind==='surprised'){
   shape('M-21 0C-21 -18 21 -18 21 0C21 18 -21 18 -21 0Z',l.whiteEyes?pale:ink)
   if(!l.whiteEyes)dot(-6,-6,6,4,pale)
   stroke('M-16 -25Q0 -31 16 -25',3)
  }
  if(kind==='scared'){
   stroke('M-21 -18L11 -25',3.8)
   stroke('M-18 -9L8 0L-18 10',5)
   dot(24,24,10,6,'#c5b2b5')
  }
  c.restore()
 }
 if(kind==='angry'||kind==='scared'){
  const gradient=c.createLinearGradient(0,94,0,128)
  gradient.addColorStop(0,kind==='angry'?'#eb6e6690':'#68768bb0')
  gradient.addColorStop(1,'#ffffff00');c.fillStyle=gradient
  c.fillRect(72,94,112,34)
 }
 c.fillStyle=skin;c.fillRect(92,l.mouthY-17,72,54)
 c.save();c.translate(128,l.mouthY)
 if(kind==='excited')shape('M-27 -9Q0 1 27 -9Q22 30 0 30Q-23 29 -27 -9Z',l.whiteEyes?'#f98a91':'#fff9ec')
 else if(kind==='angry')stroke('M-25 9Q0 -15 25 9',5)
 else if(kind==='sad')stroke('M-20 7Q0 -13 20 7',4)
 else if(kind==='shy')stroke('M-10 0Q0 10 10 0',3.5)
 else if(kind==='surprised')shape('M-15 -13Q0 -16 15 -13L15 18Q0 22 -15 18Z','#f68c91')
 else stroke('M-21 3Q-15 -8 -7 2T7 2T21 4',4.4)
 c.restore()
}
