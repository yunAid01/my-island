import * as T from 'three'
import {photoTripod,photoFrame} from '../render/icons/photo-props.ts'
import {addPhoto,editPhoto,emptyAlbum,loadAlbum,PHOTO_LIMIT,PHOTO_MAX_BYTES,removePhoto,scopeKey,setHomeFrame,countdown,photoSite,photoWallSite,type Album} from '../world/photo-album.ts'
type Scope={world:string,seat:number,zone:string}
type Options={privateAlbum?:import('./private-content.ts').PrivateAlbum,scene:T.Scene,room:T.Scene,renderer:T.WebGLRenderer,drawWorld:(view:T.Camera)=>void,player:()=>T.Object3D,scope:()=>Scope,ground:(x:number,z:number)=>number|null,canShoot:()=>boolean,ownRoom:()=>boolean,frameWall:()=>{width:number,depth:number}|undefined,hud:HTMLElement}
const button=(label:string,run:()=>void)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=run;return b}
// Capture synchronously after a rendered frame. WebGL's drawing buffer may be cleared after the callback.
function capture(canvas:HTMLCanvasElement){
 const copy=document.createElement('canvas'),ratio=Math.min(1,640/Math.max(canvas.width,canvas.height))
 copy.width=Math.max(1,Math.round(canvas.width*ratio));copy.height=Math.max(1,Math.round(canvas.height*ratio))
 const context=copy.getContext('2d');if(!context)throw Error('사진을 만들 수 없어요.')
 context.drawImage(canvas,0,0,copy.width,copy.height)
 for(const quality of [.78,.6,.42,.28]){
  const image=copy.toDataURL('image/jpeg',quality);if(image.length<=PHOTO_MAX_BYTES)return image
 }
 throw Error('사진 용량이 너무 커요.')
}
export async function openStudio(request:import('./private-content.ts').PrivateRequest|undefined,o:Options){
 if(!request)return photoStudio(o)
 const {world,seat}=o.scope()
 const {privateContent}=await import('./private-content.ts')
 const privateAlbum=await privateContent(request,world,seat,o.hud,true)
 return photoStudio({...o,privateAlbum})
}
export function photoStudio(o:Options){
 const remote=o.privateAlbum
 let busy=false,blocked=false
 const tripod=photoTripod(),framed=photoFrame('wall');o.scene.add(tripod);o.room.add(framed.root)
 let scope='',album:Album=emptyAlbum(),selected='',deadline=0,placed=false
 const target=new T.Vector3(),lens=new T.PerspectiveCamera(46,1,.1,90)
 const hud=document.createElement('div');hud.className='photoPilotHud'
 const label=document.createElement('output');label.textContent='';label.setAttribute('aria-live','polite')
 const shot=button('카메라 설치',shoot),gallery=button('사진관',open)
 hud.append(shot,gallery,label);o.hud.append(hud)
 const dialog=document.createElement('dialog');dialog.className='photoPilotDialog'
 const heading=document.createElement('h2');heading.textContent='꾸익 사진관'
 const info=document.createElement('p');info.textContent=remote?'이 계정의 이 월드에서만 보여요. 전시해도 다른 사람에게 공개되지 않아요.':'이 기기·월드·계정의 로컬 사진만 보여요. 공동 서버에는 보내지 않아요.'
 const message=document.createElement('output')
 const grid=document.createElement('div');grid.className='photoPilotGrid'
 const edit=document.createElement('div');edit.className='photoPilotEdit'
 const close=button('닫기',()=>dialog.close())
 dialog.append(heading,info,message,grid,edit,close);o.hud.append(dialog)
 const css=document.createElement('style');css.textContent=`
 #game .photoPilotHud{position:absolute;right:12px;top:118px;z-index:3;display:grid;gap:5px;justify-items:end;pointer-events:none}
 body[data-local-main="1"] #game:not(.indoors) .photoPilotHud{right:124px}
 #game.indoors .photoPilotHud{top:auto;bottom:94px;right:12px}
 #game.indoors .photoPilotHud output{display:none}
 .photoPilotHud button{pointer-events:auto}
 .photoPilotHud button,.photoPilotDialog button{background:#fff5d7;color:#59432d;border:0;border-radius:11px;padding:8px 13px;min-height:40px;font-weight:700;box-shadow:0 2px 6px #3b2e2044}
 .photoPilotHud output{pointer-events:none;background:#fff7e5;border-radius:10px;max-width:180px;font-size:13px;color:#664b31;padding:6px}
 .photoPilotHud output:empty{display:none}
 .photoPilotDialog{box-sizing:border-box;width:min(710px,94vw);max-width:94vw;max-height:85dvh;overflow:auto;padding:20px;background:#fff8e8;border:3px solid #bc9267;border-radius:18px;color:#583c2a}
 .photoPilotDialog::backdrop{background:#392b245e}
 .photoPilotDialog h2{margin:0;font-size:22px}
 .photoPilotDialog p{font-size:13px}
 .photoPilotGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;margin:12px 0}
 .photoPilotGrid button{display:grid;gap:6px;padding:6px;text-align:left;font-size:12px}
 .photoPilotGrid img{width:100%;aspect-ratio:4/3;object-fit:contain;background:#e3d8bf;border-radius:4px}
 .photoPilotEdit{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}
 .photoPilotEdit>img{width:100%;max-height:260px;object-fit:contain}
 .photoPilotEdit>input{width:100%;padding:9px;border:1px solid #bc9267;border-radius:8px}
 @media(max-width:600px){#game .photoPilotHud{top:auto;bottom:126px;right:8px}.photoPilotHud button{font-size:12px;padding:6px 9px}}
 `
 document.head.append(css)
 function refresh(){
  const s=o.scope(),key=scopeKey(s.world,s.seat)
  if(remote&&(s.world!==remote.world||s.seat!==remote.seat)){
   blocked=true;dialog.close();album=emptyAlbum();grid.replaceChildren();edit.replaceChildren();return
  }
  if(key===scope)return
  scope=key;selected='';placed=false;deadline=0;tripod.visible=false
  if(remote)album=remote.initial
  else try{album=loadAlbum(JSON.parse(localStorage.getItem(key)??'null'))}catch{album=emptyAlbum()}
  shot.textContent='카메라 설치';label.textContent=''
 }
 async function save(next:Album){
  if(busy||blocked)return false
  if(remote){
   busy=true
   try{
    if(!await remote.save(next)||blocked)throw Error()
    album=next;return true
   }catch{
    blocked=true
    message.textContent=label.textContent='저장 여부를 확인하려면 다시 접속하세요.'
    return false
   }finally{busy=false}
  }
  try{localStorage.setItem(scope,JSON.stringify(next));album=next;return true}
  catch{label.textContent='저장 공간이 부족해요.';message.textContent=label.textContent;return false}
 }
 function shoot(){
  refresh()
  if(busy||blocked||!o.canShoot()||dialog.open)return
  if(album.photos.length>=PHOTO_LIMIT){label.textContent='앨범이 가득 찼어요.';return}
  if(deadline){deadline=0;shot.textContent='3초 촬영';label.textContent='촬영 취소';return}
  if(placed){deadline=performance.now()+3000;shot.textContent='취소';label.textContent='3';return}
  const p=o.player()
  target.copy(p.position);target.y+=.9
  const site=photoSite(p.position.x,p.position.z,p.rotation.y,o.ground)
  if(!site){label.textContent='평평하고 탁 트인 곳에서 설치해요.';return}
  tripod.position.set(site.x,site.y,site.z)
  tripod.rotation.y=Math.atan2(target.x-tripod.position.x,target.z-tripod.position.z)
  lens.position.copy(tripod.position).add(new T.Vector3(0,1.64,0));lens.lookAt(target)
  tripod.visible=true;placed=true;shot.textContent='3초 촬영';label.textContent='카메라 앞에서 포즈를 취해요!'
 }
 function open(){refresh();if(busy||blocked||deadline||!o.canShoot()&&!o.ownRoom())return;gridDraw();dialog.showModal()}
 function gridDraw(){
  grid.replaceChildren();edit.replaceChildren();message.textContent=album.photos.length+' / '+PHOTO_LIMIT+' · 전시 '+album.photos.filter(p=>p.exhibited).length
  for(const p of album.photos){
   const b=button(p.exhibited?'전시 중':'개인 사진',()=>{selected=p.id;gridDraw()})
   const image=document.createElement('img');image.src=p.image;image.alt='게임 화면 사진';b.prepend(image);grid.append(b)
  }
  const p=album.photos.find(x=>x.id===selected)
  if(!p)return
  const image=document.createElement('img');image.alt='선택한 사진';image.src=p.image
  const when=document.createElement('span');when.textContent=new Date(p.takenAt).toLocaleString('ko-KR')
  const note=document.createElement('input');note.maxLength=160;note.placeholder='오늘의 추억 기록';note.value=p.note
  edit.append(image,when,note,
   button('기록 저장',async()=>{if(await save(editPhoto(album,p.id,note.value,p.exhibited)))gridDraw()}),
   button(p.exhibited?'전시 내리기':'사진관에 전시',async()=>{if(await save(editPhoto(album,p.id,note.value,!p.exhibited)))gridDraw()}),
   button(album.homeFrame===p.id?'집 액자 내리기':'집 액자 선택',async()=>{if(await save(setHomeFrame(album,album.homeFrame===p.id?null:p.id)))gridDraw()}),
   button('이 사진 삭제',async()=>{if(window.confirm('이 사진을 삭제할까요?')){if(await save(removePhoto(album,p.id))){selected='';gridDraw()}}}))
 }
 function afterFrame(){
  refresh();const available=!busy&&!blocked&&o.canShoot()&&!dialog.open
  shot.hidden=!available;gallery.hidden=!available&&!o.ownRoom()
  if(!available&&placed){placed=false;deadline=0;tripod.visible=false;shot.textContent='카메라 설치';label.textContent=''}
  const homeImage=album.photos.find(p=>p.id===album.homeFrame)?.image??''
  const wall=o.ownRoom()?o.frameWall():undefined
  framed.show(homeImage);framed.root.visible=!!homeImage&&!!wall
  if(wall){const p=photoWallSite(wall.width,wall.depth);framed.root.position.set(p.x,p.y,p.z);framed.root.rotation.y=p.yaw}
  if(!deadline)return
  const n=countdown(deadline,performance.now())
  label.textContent=String(n||'찰칵!')
  if(n)return
  deadline=0;tripod.visible=false;placed=false;shot.textContent='카메라 설치'
  try{
   lens.aspect=o.renderer.domElement.width/o.renderer.domElement.height;lens.updateProjectionMatrix()
   o.drawWorld(lens)
   const s=o.scope(),next=addPhoto(album,{id:crypto.randomUUID(),zone:s.zone,takenAt:Date.now(),image:capture(o.renderer.domElement),note:'',exhibited:false})
   if(next)void save(next).then(ok=>{if(ok)label.textContent='사진을 앨범에 저장했어요!'})
  }catch{label.textContent='촬영하지 못했어요. 다시 시도해요.'}
 }
 return {afterFrame}
}
