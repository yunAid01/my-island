import {filters,frames,inks,penWidths,type Decor} from '../../world/photos/album.js'
import {stickerPicture} from './sticker-art.ts'

// Puts a finished picture together on a canvas: the photo, its colour, the
// frame, then pen, stickers and words. The studio wall, the album and the file
// people keep all come from here, so they always look the same.
type Pen=CanvasRenderingContext2D
// Paper around the photo, as a share of its short side: left, top, right, bottom.
const edges:Record<string,readonly [number,number,number,number]>={none:[0,0,0,0],polaroid:[.05,.05,.05,.19],film:[.03,.12,.03,.12],blossom:[.06,.06,.06,.06],lace:[.075,.075,.075,.075],wood:[.07,.07,.07,.07],sea:[.055,.055,.055,.11],night:[.06,.06,.06,.06]}
export const frameNames:Record<string,string>={none:'없음',polaroid:'즉석 사진',film:'필름',blossom:'벚꽃',lace:'레이스',wood:'나무',sea:'바다',night:'밤하늘'}
export const filterNames:Record<string,string>={none:'그대로',warm:'따뜻하게',cool:'시원하게',old:'옛날 사진',grey:'흑백',blossom:'벚꽃빛',sunset:'노을빛'}
/** Size of the finished picture and where the photo sits in it. */
export function layout(width:number,height:number,frame:number){
 const [l,t,r,b]=edges[frames[frame]!]!,s=Math.min(width,height)
 const x=Math.round(l*s),y=Math.round(t*s)
 return {x,y,w:width+x+Math.round(r*s),h:height+y+Math.round(b*s)}
}
function tint(g:Pen,name:string,x:number,y:number,w:number,h:number){
 const wash=(mode:GlobalCompositeOperation,color:string|CanvasGradient,strength:number)=>{g.globalCompositeOperation=mode;g.globalAlpha=strength;g.fillStyle=color;g.fillRect(x,y,w,h)}
 g.save()
 if(name==='warm'){wash('soft-light','#ffb35c',.55);wash('multiply','#fff1d6',.8)}
 if(name==='cool'){wash('soft-light','#5cb8ff',.5);wash('screen','#0e2c4a',.55)}
 if(name==='old'){wash('color','#a9793f',.72);wash('screen','#4a3418',.5);wash('multiply','#fbe8c4',.9)}
 if(name==='grey'){wash('saturation','#808080',1);wash('soft-light','#e8e8e8',.25)}
 if(name==='blossom'){wash('soft-light','#ff9fc4',.6);wash('screen','#5a2038',.4)}
 if(name==='sunset'){const sky=g.createLinearGradient(0,y,0,y+h);sky.addColorStop(0,'#7a4bb8');sky.addColorStop(.5,'#ff8a5c');sky.addColorStop(1,'#ffd27a');wash('soft-light',sky,.85)}
 g.restore()
}
const blossomAt=(g:Pen,x:number,y:number,r:number,turn:number,c='#ffb7cd')=>{
 g.save();g.translate(x,y);g.rotate(turn)
 for(let i=0;i<5;i++){g.rotate(Math.PI*.4);g.fillStyle=c;g.beginPath();g.ellipse(0,-r*.56,r*.36,r*.5,0,0,7);g.fill()}
 g.fillStyle='#ffe27a';g.beginPath();g.arc(0,0,r*.2,0,7);g.fill();g.restore()
}
const starAt=(g:Pen,x:number,y:number,r:number,c:string)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y-r);for(const [a,b] of [[r,0],[0,r],[-r,0],[0,-r]] as const)g.quadraticCurveTo(x,y,x+a,y+b);g.fill()}
// The paper goes down first and leaves the photo's place for later.
function paper(g:Pen,name:string,w:number,h:number,s:number){
 const fill=(c:string|CanvasGradient)=>{g.fillStyle=c;g.fillRect(0,0,w,h)}
 if(name==='polaroid')fill('#fffdf6')
 if(name==='film'){
  fill('#2b2623');g.fillStyle='#fff8e6';const step=s*.075
  for(let i=.5;i*step<w;i++)for(const y of [s*.035,h-s*.085]){g.beginPath();g.roundRect(i*step-step*.27,y,step*.54,s*.05,s*.01);g.fill()}
 }
 if(name==='blossom')fill('#fff0f4')
 if(name==='lace'){
  // Scallops go all the way round; their count divides each side evenly.
  g.fillStyle='#ffd3df';g.fillRect(s*.035,s*.035,w-s*.07,h-s*.07)
  const row=(ax:number,ay:number,bx:number,by:number)=>{const n=Math.round(Math.hypot(bx-ax,by-ay)/(s*.062));for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;g.fillStyle='#ffd3df';g.beginPath();g.arc(x,y,s*.036,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,s*.012,0,7);g.fill()}}
  const e=s*.037;row(e,e,w-e,e);row(w-e,e,w-e,h-e);row(w-e,h-e,e,h-e);row(e,h-e,e,e)
 }
 if(name==='wood'){
  fill('#b77f4c');const e=s*.07
  g.fillStyle='#a56d3d';for(const [x,y] of [[0,0],[w,0],[w,h],[0,h]] as const){g.beginPath();g.moveTo(x,y);g.lineTo(x+(x?-e:e),y+(y?-e:e));g.lineTo(x+(x?-e:e),y);g.fill()}
  g.strokeStyle='#8f5a30';g.lineWidth=s*.004
  for(const f of [.25,.5,.75])g.strokeRect(e*f,e*f,w-2*e*f,h-2*e*f)
 }
 if(name==='sea')fill('#dff3f6')
 if(name==='night'){const sky=g.createLinearGradient(0,0,w,h);sky.addColorStop(0,'#26356e');sky.addColorStop(1,'#4d3a80');fill(sky)}
}
// What lies over the photo's edge once the photo is in place.
function trimmings(g:Pen,name:string,w:number,h:number,s:number,box:{x:number,y:number},pw:number,ph:number){
 if(name!=='none'&&name!=='polaroid'&&name!=='film'){g.strokeStyle=name==='wood'?'#f0d29a':name==='night'?'#ffe9a8':'#fff';g.lineWidth=s*.009;g.strokeRect(box.x,box.y,pw,ph)}
 if(name==='blossom')for(const [cx,cy,a] of [[0,0,1],[w,h,-1]] as const){
  g.strokeStyle='#a9744f';g.lineWidth=s*.011;g.lineCap='round';g.beginPath();g.moveTo(cx,cy+a*s*.34);g.quadraticCurveTo(cx+a*s*.05,cy+a*s*.05,cx+a*s*.4,cy+a*s*.045);g.stroke()
  for(const [x,y,r,t] of [[.06,.07,.075,0],[.19,.06,.055,.5],[.31,.045,.06,1],[.055,.2,.058,.3],[.05,.31,.045,.8],[.13,.14,.04,1.2]] as const)blossomAt(g,cx+a*x*s,cy+a*y*s,r*s,t,t>.4?'#ffcbdb':'#ffa9c4')
 }
 if(name==='sea'){
  for(const [lift,c,shift] of [[.12,'#9bdbe4',0],[.085,'#5fbfd2',1.4],[.045,'#3a9fc4',2.6]] as const){
   const n=Math.max(3,Math.round(w/(s*.17)));g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let i=0;i<=n*12;i++)g.lineTo(i/(n*12)*w,h-lift*s-s*.013*Math.sin(i/12*Math.PI*2+shift));g.lineTo(w,h);g.fill()
  }
  const shell=(x:number,y:number,r:number,c:string)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y+r*.75);for(let i=0;i<=6;i++){const a=Math.PI*(1.08+.84*i/6);g.lineTo(x+r*Math.cos(a)*1.02,y+r*.35+r*Math.sin(a))}g.fill();g.strokeStyle='#fff';g.lineWidth=r*.08;for(let i=1;i<6;i++){const a=Math.PI*(1.08+.84*i/6);g.beginPath();g.moveTo(x,y+r*.7);g.lineTo(x+r*.8*Math.cos(a),y+r*.35+r*.8*Math.sin(a));g.stroke()}}
  shell(w-s*.12,h-s*.075,s*.055,'#ffb9a8');shell(w-s*.22,h-s*.05,s*.036,'#ffe0a3');shell(s*.1,h-s*.06,s*.045,'#f7c6dc')
 }
 if(name==='night'){
  for(let i=0;i<26;i++){const a=i*2.399,t=(i*.618)%1,side=i%4,x=side<2?t*w:side===2?s*.03:w-s*.03,y=side<2?(side?h-s*.03:s*.03):t*h;starAt(g,x,y,s*(.012+.012*Math.abs(Math.sin(a))),i%3?'#fff':'#ffe27a')}
  g.fillStyle='#ffe27a';g.beginPath();g.arc(w-s*.115,s*.115,s*.075,0,7);g.fill();g.fillStyle='#3a3878';g.beginPath();g.arc(w-s*.085,s*.098,s*.064,0,7);g.fill()
 }
}
export const wordFont=(size:number)=>'bold '+size+'px Jua,sans-serif'
/** Half the width and height of a sticker or a word, in canvas pixels. */
export function reach(g:Pen,item:readonly [number,...unknown[]]|readonly [string,...unknown[]],size:number,s:number){
 const px=size/1000*s
 if(typeof item[0]==='number')return {x:px/2,y:px/2}
 g.font=wordFont(px*.5);return {x:g.measureText(item[0]).width/2+px*.1,y:px*.36}
}
/** Draws into `g`, whose canvas is as large as `layout` says. */
export async function compose(g:Pen,photo:CanvasImageSource,width:number,height:number,decor:Decor,current=()=>true){
 // Everything that takes time comes first, so a quick hand never sees half a picture.
 const art=await Promise.all(decor.marks.map(m=>stickerPicture(m[0])));await document.fonts?.load(wordFont(40),'가').catch(()=>{})
 if(!current())return false
 const name=frames[decor.frame]!,s=Math.min(width,height),box=layout(width,height,decor.frame),{w,h}=box
 g.save();g.clearRect(0,0,w,h);paper(g,name,w,h,s);g.drawImage(photo,box.x,box.y,width,height)
 tint(g,filters[decor.filter]!,box.x,box.y,width,height);trimmings(g,name,w,h,s,box,width,height)
 const X=(n:number)=>n/1000*w,Y=(n:number)=>n/1000*h
 g.lineCap=g.lineJoin='round'
 for(const [ink,pen,p] of decor.lines){
  g.strokeStyle=g.fillStyle=inks[ink]!;g.lineWidth=penWidths[pen]!/1000*s;g.beginPath()
  if(p.length<4){g.arc(X(p[0]!),Y(p[1]!),g.lineWidth/2,0,7);g.fill();continue}
  g.moveTo(X(p[0]!),Y(p[1]!))
  for(let i=2;i<p.length-2;i+=2)g.quadraticCurveTo(X(p[i]!),Y(p[i+1]!),X((p[i]!+p[i+2]!)/2),Y((p[i+1]!+p[i+3]!)/2))
  g.lineTo(X(p.at(-2)!),Y(p.at(-1)!));g.stroke()
 }
 decor.marks.forEach(([,x,y,size,turn],i)=>{const r=size/1000*s;g.save();g.translate(X(x),Y(y));g.rotate(turn*Math.PI/180);g.drawImage(art[i]!,-r/2,-r/2,r,r);g.restore()})
 for(const [text,ink,x,y,size,turn] of decor.words){
  const px=size/1000*s*.5
  g.save();g.translate(X(x),Y(y));g.rotate(turn*Math.PI/180);g.font=wordFont(px);g.textAlign='center';g.textBaseline='middle'
  g.lineWidth=px*.24;g.strokeStyle=ink===0?'#5a3f30':'#fff';g.strokeText(text,0,0);g.fillStyle=inks[ink]!;g.fillText(text,0,0);g.restore()
 }
 g.restore();return true
}
export async function loadPhoto(image:string){
 const picture=new Image();picture.src='data:image/jpeg;base64,'+image;await picture.decode();return picture
}
/** The finished picture on a canvas of its own, at most `most` pixels long. */
export async function finished(image:string,decor:Decor,most=960){
 const photo=await loadPhoto(image),k=Math.min(1,most/Math.max(photo.naturalWidth,photo.naturalHeight))
 const w=Math.round(photo.naturalWidth*k),h=Math.round(photo.naturalHeight*k),size=layout(w,h,decor.frame),canvas=document.createElement('canvas')
 canvas.width=size.w;canvas.height=size.h
 await compose(canvas.getContext('2d')!,photo,w,h,decor);return canvas
}
/** Base64 without its prefix, in the best quality that still fits. */
export function jpeg(canvas:HTMLCanvasElement,most:number,from=.86){
 for(let quality=from;quality>.2;quality-=.12){
  const text=canvas.toDataURL('image/jpeg',quality).split(',')[1]!
  if(text.length<=most)return text
 }
 throw Error('사진이 너무 커요.')
}
