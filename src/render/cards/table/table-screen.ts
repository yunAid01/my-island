import * as T from 'three'
import {tablePace} from './table-pace.ts'

// The picture of a game table goes straight to the page. Copying it over from
// the small previews' renderer held up every frame. One renderer serves
// all tables, so the second round starts with everything already prepared.
let shared:T.WebGLRenderer|undefined
const pace=tablePace(),patience=1500
export function tableScreen(box:HTMLElement,scene:T.Scene,camera:T.PerspectiveCamera,lamp:T.DirectionalLight){
 const renderer=shared??=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'}),canvas=renderer.domElement
 canvas.setAttribute('aria-hidden','true');box.prepend(canvas)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;lamp.shadow.autoUpdate=false
 let state:'new'|'wait'|'ready'='new',turn=0,stopped=false
 return {
  canvas,
  // The first picture waits for the paint and the shaders, a moment at most,
  // so that the deal is not the thing that stutters.
  ready(paint:()=>Promise<unknown>=()=>Promise.resolve()){
   if(state==='new'){
    state='wait';const go=()=>{state='ready'};setTimeout(go,patience)
    void paint().then(()=>{if(!stopped)return renderer.compileAsync(scene,camera)}).then(go,go)
   }
   return state==='ready'
  },
  size(width:number,height:number,finest:number){
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,finest)*pace.now().sharp);renderer.setSize(width,height,false)
  },
  // True when the next picture needs a new size.
  draw(now:number){
   lamp.shadow.needsUpdate=turn++%pace.now().shade===0
   renderer.render(scene,camera);return pace.seen(now)
  },
  stop(){stopped=true;lamp.shadow.map?.dispose();lamp.shadow.map=null;canvas.remove();renderer.setSize(1,1,false)},
  level:pace.level
 }
}
