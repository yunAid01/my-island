// Photographs what can be stood on a home islet, piece by piece, beside a
// 1.6 m measure. node tools/yard-piece-review.mjs <label> [codes|all] [columns]
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
const [label='candidate',pick='all',columns='6']=process.argv.slice(2)
if(!/^[a-zA-Z0-9_-]+$/.test(label))throw Error('Invalid review label')
const compiled=await build({stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
import * as T from 'three'
import {kindOf} from './src/world/build/kinds.ts'
import {pieceModel} from './src/render/build/models.ts'
import {fireFx} from './src/render/homes/hearth.ts'
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
const measure=new T.Mesh(new T.CapsuleGeometry(.24,1.12,6,16),new T.MeshStandardMaterial({color:0xd8d2c8}));measure.castShadow=true
window.shoot=(code,back,w,h)=>{
 const kind=kindOf(code);if(!kind)return null
 const s=new T.Scene();s.background=new T.Color(0xdfeaf0)
 const model=pieceModel(code).clone(),run=kind.run??0
 model.rotation.y=back?Math.PI:0;s.add(model)
 if(kind.prop==='brazier'&&!back)fireFx(model.children[0],1,true)
 // Two in a row, and a corner: joints show only between neighbours.
 if(run&&!kind.gate){for(const x of [-run,run]){const m=pieceModel(code).clone();m.position.x=x;s.add(m)}
  const c=pieceModel(code).clone();c.position.set(run*1.5,0,run/2);c.rotation.y=Math.PI/2;s.add(c)}
 const box=new T.Box3().setFromObject(pieceModel(code)),tall=Math.max(.7,box.max.y),wide=Math.max(box.max.x-box.min.x,box.max.z-box.min.z)*(run&&!kind.gate?1.9:1)
 measure.position.set(-wide/2-.5,.8,-.3);if(wide<4)s.add(measure)
 const lawn=new T.Mesh(new T.CircleGeometry(30,40).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x8cb85a,roughness:1}));lawn.receiveShadow=true;s.add(lawn)
 const sun=new T.DirectionalLight(0xfff0dc,2.4);sun.position.set(-5,10,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.02
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,far:40})
 s.add(sun,new T.HemisphereLight(0xf4faff,0xc9d8a0,1.5))
 const cam=new T.PerspectiveCamera(26,w/h,.1,200),far=Math.max(tall*2.6,wide*2.1,2.6)
 cam.position.set(far*.42,tall*.45+far*.62,far*1.02);cam.lookAt(0,tall*.42,0)
 gl.setSize(w,h);gl.render(s,cam)
 let tris=0;pieceModel(code).traverse(o=>{if(o.isMesh)tris+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3})
 return {name:kind.name,tris,image:gl.domElement.toDataURL('image/jpeg',.9)}
}`},bundle:true,format:'iife',write:false,logLevel:'error'})
const codes=pick==='all'?[...Array(24).keys(),79,...Array.from({length:40},(_,i)=>128+i)]:pick.split(',').map(Number)
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir('.local-only/yard-pieces',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1200,height:800}})
 page.on('pageerror',e=>console.error(e.message))
 await page.setContent('<body></body>');await page.addScriptTag({content:compiled.outputFiles[0].text})
 const shots=[]
 for(const code of codes)for(const back of pick==='all'?[false]:[false,true]){const s=await page.evaluate(([c,b])=>window.shoot(c,b,420,360),[code,back]);if(s){shots.push({...s,code});if(!back)console.log(code,s.name,s.tris)}}
 await page.setContent('<body style="margin:0;display:grid;gap:4px;font:15px sans-serif;width:max-content;grid-template-columns:repeat('+columns+',420px)">'+shots.map(s=>'<div><img src="'+s.image+'" style="display:block">'+s.code+' '+s.name+' '+s.tris+'</div>').join('')+'</body>')
 await writeFile('.local-only/yard-pieces/'+label+'.jpg',await page.locator('body').screenshot({type:'jpeg',quality:88}))
}finally{await browser.close()}
