import * as T from 'three'
type Entry={id:string,name:string}
type Asset={root:T.Group}
type Config={title:string,choices:readonly Entry[],build:(id:string)=>Asset,select?:(id:string)=>void,actionLabel?:string|((id:string)=>string),detail?:(id:string)=>string,canSelect?:(id:string)=>boolean}
// A single on-demand local canvas, not a second animated game scene. It renders
// only on selection/orbit/resize, and releases its WebGL context at close.
export function nativeArtShowcase(config:Config){
 if(document.getElementById('nativeArtShowcase'))return
 const panel=document.createElement('dialog');panel.id='nativeArtShowcase'
 panel.innerHTML='<style>#nativeArtShowcase{width:min(690px,94vw);max-height:92dvh;padding:16px;border:none;border-radius:20px;background:#fff8e5;color:#294b43}#nativeArtShowcase .top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#nativeArtShowcase h2{flex:1;margin:0;font-size:20px}#nativeArtShowcase select{max-width:100%;padding:9px;background:#e4efe8;border-radius:10px;color:#34554c;font:inherit}#nativeArtShowcase .stage{height:min(350px,46dvh);min-height:200px;background:#e1ede3;border-radius:13px;overflow:hidden;margin:12px 0}#nativeArtShowcase canvas{width:100%;height:100%;display:block}#nativeArtShowcase button{min-height:44px;border-radius:12px}#nativeArtShowcase p{font-size:13px;line-height:1.5}#nativeArtShowcase nav{display:flex;gap:8px;flex-wrap:wrap}</style><div class="top"><h2></h2><button data-close>닫기</button></div><p>3D 디자인 둘러보기 · 기존 구매 및 보유 기록은 그대로 유지됩니다.</p><select aria-label="전시 모델"></select><div class="stage"></div><nav><button data-turn="-1">왼쪽 회전</button><button data-turn="1">오른쪽 회전</button><button data-use>전시장에 전시</button></nav>'
 panel.querySelector('h2')!.textContent=config.title
 const input=panel.querySelector('select')!,stage=panel.querySelector<HTMLElement>('.stage')!,use=panel.querySelector<HTMLButtonElement>('[data-use]')!
 for(const e of config.choices){const opt=document.createElement('option');opt.value=e.id;opt.textContent=e.name;input.append(opt)}
 use.hidden=!config.select;use.textContent=typeof config.actionLabel==='string'?config.actionLabel:'전시장에 전시'
 document.body.append(panel);panel.showModal()
 let renderer:T.WebGLRenderer
 try{renderer=new T.WebGLRenderer({antialias:true})}catch{
  stage.textContent='이 기기에서는 3D 보기를 열 수 없어요.';use.disabled=true;panel.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>panel.close()
  panel.addEventListener('close',()=>panel.remove(),{once:true});return
 }
 renderer.setPixelRatio(Math.min(1.25,window.devicePixelRatio));renderer.outputColorSpace=T.SRGBColorSpace;renderer.setClearColor(0xe1ede3)
 stage.append(renderer.domElement)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,150)
 scene.add(new T.HemisphereLight(0xfff8d9,0x97b7ad,2.1))
 const light=new T.DirectionalLight(0xffefd3,2.5);light.position.set(4,7,3);scene.add(light)
 const shade=new T.Mesh(new T.CircleGeometry(1,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xd2c09e}));shade.position.y=-.02;scene.add(shade)
 let current:T.Group|undefined,target=new T.Vector3(),dist=4,yaw=.65
 function draw(){
  if(!panel.open)return
  const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight)
  renderer.setSize(w,h,false);camera.aspect=w/h
  const r=dist*Math.max(1,.85/camera.aspect)
  camera.position.set(target.x+Math.sin(yaw)*r,target.y+.43*r,target.z+Math.cos(yaw)*r)
  camera.lookAt(target);camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 function model(){
  use.disabled=config.canSelect?!config.canSelect(input.value):false
  if(typeof config.actionLabel==='function')use.textContent=config.actionLabel(input.value)
  if(config.detail)panel.querySelector('p')!.textContent=config.detail(input.value)
  current?.removeFromParent()
  current=config.build(input.value).root;scene.add(current);current.updateMatrixWorld(true)
  const box=new T.Box3().setFromObject(current),size=box.getSize(new T.Vector3());target=box.getCenter(new T.Vector3())
  shade.position.set(target.x,box.min.y-.03,target.z);shade.scale.setScalar(Math.max(size.x,size.z)*.65)
  dist=Math.max(size.x,size.y,size.z)*2.0;draw()
 }
 input.onchange=model
 panel.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>panel.close()
 for(const btn of panel.querySelectorAll<HTMLButtonElement>('[data-turn]'))btn.onclick=()=>{yaw+=Number(btn.dataset.turn)*.70;draw()}
 // The native selection may leave a shop or start a ride. Exit guards reject
 // open modals, so release the showcase before dispatching the actual action.
 use.onclick=()=>{if(use.disabled)return;const id=input.value;panel.close();config.select?.(id)}
 panel.addEventListener('keydown',e=>e.stopPropagation())
 const observer=new ResizeObserver(draw);observer.observe(stage)
 panel.addEventListener('close',()=>{observer.disconnect();shade.geometry.dispose();(shade.material as T.Material).dispose();renderer.dispose();renderer.forceContextLoss();panel.remove()},{once:true})
 model()
}