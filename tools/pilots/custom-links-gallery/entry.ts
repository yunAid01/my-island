import * as T from 'three'
import {linkSurvey,planBridge,planPath,planFence} from '../../../src/world/vehicles/custom-links.ts'
import {customLink,customFence} from '../../../src/render/vehicles/custom-links.ts'
import {height} from '../../../src/world/land/terrain.ts'
import {spanFor} from '../../../src/world/land/scale.ts'
import {rise} from '../../../src/world/harbor/harbor.ts'
import {tideLine} from '../../../src/world/harbor/marina.ts'
const W=1200,H=850
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(1);renderer.setSize(W,H)
renderer.domElement.style.cssText='position:absolute;inset:0'
document.body.style.cssText='margin:0;min-height:850px;background:#f6f0de;font-family:Malgun Gothic;color:#375b56'
document.body.append(renderer.domElement)
renderer.setClearColor(0xf6f0de);renderer.clear();renderer.setScissorTest(true)
const scene=new T.Scene()
scene.add(new T.HemisphereLight(0xe8f8f3,0xd9c8a0,2.2))
const sun=new T.DirectionalLight(0xffefd5,2.7);sun.position.set(18,34,11);scene.add(sun)
const s=linkSurvey('amazon',0)
const result=planBridge(s,{x:-51,z:-24},{x:-5,z:-24},1.3,'timber')
const path=planPath(s,[{x:-58,z:-28},{x:-54,z:-28},{x:-51,z:-25}],1.6,'brick')
const fence=planFence(s,[{x:-58,z:-30},{x:-54,z:-30},{x:-51,z:-27}])
if(!result.ok||!path.ok||!fence)throw Error('actual terrain anchor no longer valid')
scene.add(customLink(result.plan),customLink(path.plan),customFence(fence))
// A lightweight sampled patch of the seed-0 Amazon terrain under the actual
// placement engine, not an invented miniature base. Sea datum is the game one.
const geometry=new T.PlaneGeometry(76,44,152,88);geometry.rotateX(-Math.PI/2);geometry.translate(-32,0,-23)
const p=geometry.attributes.position!,span=spanFor('amazon'),rgb=new Float32Array(p.count*3)
const sand=new T.Color(0xd5bf7a),grass=new T.Color(0x73b562),deep=new T.Color(0x517d72)
for(let i=0;i<p.count;i++){
 const x=p.getX(i),z=p.getZ(i),y=height('amazon',x/span,z/span,0)*rise
 p.setY(i,y)
 const c=y<tideLine?sand.clone().lerp(deep,Math.min(1,(tideLine-y)/6)):sand.clone().lerp(grass,Math.min(1,Math.max(0,(y+1.4)/3)))
 c.multiplyScalar(.96+.04*Math.sin(x*.9+z*.6)).toArray(rgb,i*3)
}
geometry.setAttribute('color',new T.BufferAttribute(rgb,3));geometry.computeVertexNormals()
scene.add(new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.95})))
const water=new T.Mesh(new T.PlaneGeometry(76,44).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x7ad9e0,transparent:true,opacity:.48,roughness:.35,depthWrite:false,side:T.DoubleSide}))
water.position.set(-32,tideLine,-23);scene.add(water)
function label(text:string,x:number,y:number,size:number){
 const el=document.createElement('div');el.textContent=text;el.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;font-size:'+size+'px;font-weight:bold;';document.body.append(el)
}
label('아마존섬 · 자유 배치 길·다리·울타리 실제 3D 초안',24,12,23)
label('Seed 0 지형과 기둥 높이 그대로 샘플링 / Three.js 로컬 모델 · 실게임 전체 화면은 아님',26,45,12)
function view(x:number,y:number,w:number,h:number,center:T.Vector3,offset:T.Vector3,half:number,background=0xcbe8df){
 const camera=new T.OrthographicCamera(-half*w/h,half*w/h,half,-half,.1,260)
 camera.position.copy(center).add(offset);camera.lookAt(center);camera.updateProjectionMatrix()
 renderer.setViewport(x,H-y-h,w,h);renderer.setScissor(x,H-y-h,w,h)
 renderer.setClearColor(background);renderer.clear();renderer.render(scene,camera)
}
view(24,72,1152,430,new T.Vector3(-28,-.1,-24),new T.Vector3(3,29,35),18.7)
label('46m 다리 · 양쪽 실제 육지 연결 / 수중 기초가 보이는 샘플',26,506,14)
const a=result.plan.stations[0]!.center
view(24,536,565,260,new T.Vector3(a.x+1,a.y-.7,a.z),new T.Vector3(5,5.8,9),4.5)
view(611,536,565,260,new T.Vector3(-54.5,1,-28),new T.Vector3(3,9,7),5.2)
label('기둥과 난간, 땅에 닿는 끝단',26,800,13)
label('경사 지형 위 굽은 벽돌길 · 땅에 닿는 측면 울타리',613,800,13)
document.body.dataset.ready='true'