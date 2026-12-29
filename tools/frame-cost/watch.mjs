// Runs inside the page, before the game. Three announces its renderer and scenes
// to its own developer tools, and that is where the names of the drawn things come from.
export function watchFrames(){
 const gl=WebGL2RenderingContext.prototype,sum={},by=new Map(),buffers=new Map(),bound={}
 let counting=false,muted=true,target=null,object,used,eye,renderer
 const add=(k,n=1)=>{if(counting)sum[k]=(sum[k]??0)+n}
 // The game lowers its quality on a software driver. Show what a phone gets.
 const ask=gl.getParameter
 gl.getParameter=function(name){return name===37446?'Phone':ask.call(this,name)}
 // Half the height of the picture, in points, that this thing would cover.
 const size=o=>{
  const g=o.geometry;if(!g||!eye)return 0
  if(!g.boundingSphere)g.computeBoundingSphere()
  const ball=(o.boundingSphere??g.boundingSphere).clone().applyMatrix4(o.matrixWorld),at=ball.center.clone().applyMatrix4(eye.matrixWorldInverse),e=eye.projectionMatrix.elements
  return Math.round(ball.radius*e[5]*innerHeight/2/(e[11]?Math.max(.1,-at.z):1)*10)/10
 }
 const paint=m=>[m.type?.replace('Mesh',''),m.name,m.vertexColors&&'vc',m.map&&'map',m.normalMap&&'nm',m.transparent&&'clear',m.side&&'side'+m.side,Object.hasOwn(m,'onBeforeCompile')||m.onBeforeCompile?.toString().length>30?'shader':'',m.roughness].filter(Boolean).join(' ')
 const drawn=(mode,count,many)=>{
  const tri=mode===4?count/3*many:0,pass=target?'shadow':'main'
  add(pass+'Calls');add(pass+'Tris',tri)
  if(!counting||!object)return
  const key=pass+object.uuid
  let row=by.get(key)
  if(!row){
   const path=[];for(let o=object;o.parent;o=o.parent)path.unshift(o.name||(o.children.find(c=>c.name)?.name??'')+'('+o.children.length+')')
   row={pass,path:path.join('/'),calls:0,tris:0,vertices:object.geometry?.attributes.position?.count??0,copies:object.count??1,size:size(object),paint:paint(pass==='main'?used:object.material)}
   by.set(key,row)
  }
  row.calls++;row.tris+=tri
 }
 const wrap=(name,before)=>{const plain=gl[name];gl[name]=function(...a){const skip=before.apply(this,a);if(!skip)return plain.apply(this,a)}}
 wrap('drawElements',(m,c)=>{drawn(m,c,1);return muted})
 wrap('drawArrays',(m,f,c)=>{drawn(m,c,1);return muted})
 wrap('drawElementsInstanced',(m,c,t,o,n)=>{drawn(m,c,n);return muted})
 wrap('drawArraysInstanced',(m,f,c,n)=>{drawn(m,c,n);return muted})
 // Many parts in one call: the triangles are drawn all the same.
 const extension=gl.getExtension
 gl.getExtension=function(name){
  const x=extension.call(this,name)
  if(name==='WEBGL_multi_draw'&&x&&!x.watched){x.watched=true;const plain=x.multiDrawElementsWEBGL;x.multiDrawElementsWEBGL=function(m,c,o,...a){let all=0;for(let i=0,n=a[a.length-1];i<n;i++)all+=c[i];add('batched',a[a.length-1]);drawn(m,all,1);if(!muted)plain.call(this,m,c,o,...a)}}
  return x
 }
 wrap('bindFramebuffer',(t,f)=>{target=f})
 wrap('bindBuffer',(t,b)=>{bound[t]=b})
 wrap('useProgram',()=>add('programs'))
 for(const k of ['uniform1i','uniform1f','uniform1iv','uniform1fv','uniform2f','uniform3f','uniform3fv','uniform4fv','uniform4f','uniformMatrix3fv','uniformMatrix4fv'])wrap(k,()=>add('uniforms'))
 const bytes=(d,l)=>typeof d==='number'?d:l?l*d.BYTES_PER_ELEMENT:d?.byteLength??0
 wrap('bufferData',(t,d)=>{buffers.set(bound[t],bytes(d));add('uploadKB',bytes(d)/1024)})
 wrap('bufferSubData',(t,at,d,o,l)=>{add('uploadKB',bytes(d,l)/1024);add('uploads')})
 wrap('deleteBuffer',b=>{buffers.delete(b)})
 // Shapes still on the graphics card, with the place each was first drawn in.
 const shapes=new Map()
 const remember=g=>{
  if(shapes.has(g))return
  const path=[];for(let o=object;o&&path.length<5;o=o.parent)path.unshift(o.name||o.type)
  shapes.set(g,path.join('/')+' '+(object.material.name||'')+' v'+(g.attributes.position?.count??0))
  const gone=()=>{shapes.delete(g);g.removeEventListener('dispose',gone)};g.addEventListener('dispose',gone)
 }
 const scenes=new Set(),tools=new EventTarget()
 tools.addEventListener('observe',({detail:o})=>{
  if(o.isScene){scenes.add(o);return}
  if(renderer||!o.info)return
  renderer=o
  let real=o.renderBufferDirect
  Object.defineProperty(o,'renderBufferDirect',{configurable:true,get:()=>{const call=real;return (...a)=>{object=a[4];remember(a[2]);used=a[3];if(a[0].isPerspectiveCamera)eye=a[0];return call(...a)}},set:f=>{real=f}})
 })
 window.__THREE_DEVTOOLS__=tools
 const frames=[],next=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>next(now=>{const a=performance.now();f(now);if(counting)frames.push(performance.now()-a)})
 const until=ok=>new Promise(done=>{const look=()=>ok()?done():setTimeout(look,30);look()})
 function textures(){
  const seen=new Map()
  for(const scene of scenes)scene.traverse(o=>{for(const m of [o.material].flat())if(m)for(const v of Object.values(m))if(v?.isTexture&&v.image?.width&&!seen.has(v.source))seen.set(v.source,v.image.width*v.image.height*4*(v.generateMipmaps?4/3:1))})
  return [...seen.values()].reduce((a,b)=>a+b,0)/2**20
 }
 // The biggest pictures kept on the graphics card, as uploaded.
 const kept=new Map(),name=new WeakMap()
 for(const k of ['texImage2D','texStorage2D'])wrap(k,function(...a){
  const t=this.getParameter(this.TEXTURE_BINDING_2D),n=a.length,[w,h]=k==='texStorage2D'?[a[3],a[4]]:n>6?[a[3],a[4]]:[a[5]?.width??0,a[5]?.height??0]
  if(t&&(k==='texStorage2D'||a[1]===0)){kept.set(t,[w,h,k==='texStorage2D'?a[1]:1,k==='texStorage2D'?a[2]:a[2]]);name.set(t,1)}
 })
 wrap('deleteTexture',t=>{kept.delete(t)})
 window.frameCost={
  // Kept, although nothing in any scene uses them now.
  lost(){const used=new Set();for(const s of scenes)s.traverse(o=>{if(o.geometry)used.add(o.geometry)});return [...shapes].filter(([g])=>!used.has(g)).map(([,n])=>n)},
  pictures:()=>[...kept.values()],
  mute(on){muted=on},
  scenes,get renderer(){return renderer},
  async take(n){
   for(const k of Object.keys(sum))delete sum[k]
   by.clear();frames.length=0;muted=true;counting=true
   await until(()=>frames.length>=n);counting=false
   const count=frames.length,out={},order=[...frames].sort((a,b)=>a-b)
   for(const [k,v] of Object.entries(sum))out[k]=Math.round(v/count*10)/10
   for(const row of by.values()){row.calls/=count;row.tris/=count}
   const {memory,programs}=renderer.info
   return {...out,scriptMs:+order[count>>1].toFixed(2),script95:+order[Math.floor(count*.95)].toFixed(2),
    geometries:memory.geometries,textures:memory.textures,shaders:programs.length,bufferMB:+([...buffers.values()].reduce((a,b)=>a+b,0)/2**20).toFixed(1),sceneTextureMB:+textures().toFixed(1),heapMB:Math.round((performance.memory?.usedJSHeapSize??0)/2**20)}
  },
  who:()=>[...by.values()]
 }
}
