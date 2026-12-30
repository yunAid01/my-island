import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {kit,signBoard} from './city-kit.ts'
import {gravity} from '../../world/city/city-physics.ts'
import type {CityPlay} from '../../world/city/city-play.ts'

const soft=new RoundedBoxGeometry(1,1,1,1,.13)
const ink=0x263a50,cream=0xfff2d3,gold=0xf8c66c,blue=0x4383c0,coral=0xea8c8b
const {PI,sin,cos}=Math
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.56})
function policeMascot(){
 const root=new T.Group(),body=kit(),head=kit(),hat=kit()
 root.name='city-police-mascot'
 // Rounded puppy officer with a pastel-blue vest, droopy ears and soft paws.
 body.ball(blue,0,.73,0,.48,.62,.38,14)
 body.ball(cream,0,.67,.26,.29,.38,.16,12)
 body.geo(new T.OctahedronGeometry(.12),gold,.19,.85,.39,1,1,.4)
 for(const s of [-1,1]){
  body.ball(0xc5a277,s*.42,.70,.03,.16,.32,.16,10)
  body.ball(cream,s*.23,.16,.1,.23,.17,.3,12)
 }
 head.ball(0xe7bc8e,0,1.42,0,.47,.46,.42,14)
 for(const s of [-1,1]){
  head.ball(0xaf805f,s*.43,1.38,-.02,.20,.31,.16,12)
  head.ball(ink,s*.17,1.50,.36,.065,.082,.05,10)
  head.ball(0xffeee5,s*.17-.015,1.53,.397,.019,.022,.01,8)
  head.ball(coral,s*.31,1.35,.32,.088,.05,.03,10)
 }
 head.ball(cream,0,1.32,.34,.22,.17,.14,12)
 head.ball(ink,0,1.38,.464,.071,.047,.038,10)
 hat.cyl(blue,0,1.79,0,.41,.17,18,.92)
 hat.geo(soft,ink,0,1.76,.29,.57,.06,.33)
 hat.geo(new T.OctahedronGeometry(.11),gold,0,1.83,.34,1,1,.45)
 root.add(body.mesh('city-police-vest',material),head.mesh('city-police-face',material),hat.mesh('city-police-cap',material))
 return root
}

export function cityPlayView(scene:T.Scene,game:CityPlay){
 const police=policeMascot();scene.add(police)
 const dizziness=new T.Group();scene.add(dizziness)
 for(let i=0;i<3;i++){
  const star=new T.Mesh(new T.OctahedronGeometry(.15),new T.MeshBasicMaterial({color:gold}));dizziness.add(star)
 }
 const crateModel=kit();crateModel.geo(soft,0xe6bd83,0,.37,0,.74,.74,.74)
 // Folding paper playhouses, not actual city buildings. Retain the same footprint.
 crateModel.box(coral,0,.70,0,.76,.13,.76)
 crateModel.box(cream,0,.66,.38,.67,.075,.025)
 crateModel.box(0x97674d,0,.17,.38,.19,.33,.035)
 crateModel.box(gold,.055,.17,.404,.035,.035,.02)
 for(const x of [-.21,.21]){
  crateModel.box(cream,x,.45,.38,.21,.23,.03)
  crateModel.box(blue,x,.45,.4,.155,.17,.015)
  crateModel.box(cream,x,.45,.411,.025,.17,.014)
  crateModel.box(cream,x,.45,.411,.155,.025,.014)
 }
 for(const side of [-1,1]){
  crateModel.box(cream,side*.38,.45,0,.025,.27,.39)
  crateModel.box(blue,side*.4,.45,0,.025,.21,.33)
  crateModel.box(cream,side*.416,.45,0,.017,.21,.025)
 }
 crateModel.box(cream,0,.78,0,.18,.025,.72)
 const crate=crateModel.mesh('city-cardboard-playhouse',material)
 const boxes=game.boxes.map(p=>{const m=crate.clone();m.position.set(p.x,.08,p.z);scene.add(m);return m})
 const scraps=game.boxes.map(p=>{
  const group=new T.Group();group.position.set(p.x,.16,p.z)
  for(let i=0;i<5;i++){
   const m=new T.Mesh(new T.BoxGeometry(.13,.045,.22),new T.MeshStandardMaterial({color:[gold,cream,coral,0x9ed5c6][i%4]!}));group.add(m)
  }
  scene.add(group);return group
 })
 const hammerKit=kit();hammerKit.cyl(0xc69472,0,.42,0,.047,.84,10)
 hammerKit.geo(soft,coral,0,.86,0,.58,.27,.30);hammerKit.geo(soft,cream,-.28,.86,0,.12,.30,.32);hammerKit.geo(soft,cream,.28,.86,0,.12,.30,.32)
 const hammer=hammerKit.mesh('city-toy-bonk',material);scene.add(hammer)
 signBoard(scene,'종이상자 놀이터',7,1.2,8.65,2.2,0,'#fff3cf','#546f51')
 function tick(t:number,player:{x:number,z:number,yaw:number}){
  police.position.set(game.police.x,.12+.045*Math.abs(sin(t*(game.stars?12:3))),game.police.z);police.rotation.y=game.policeYaw
  police.rotation.z=game.stun>0?.22*sin(t*13):0
  dizziness.visible=game.stun>0;dizziness.position.set(game.police.x,2.3,game.police.z)
  dizziness.children.forEach((m,i)=>{const a=t*4+i*PI*2/3;m.position.set(cos(a)*.49,.08*sin(a*2),sin(a)*.49);m.rotation.y=t*3})
  game.boxes.forEach((b,i)=>{boxes[i]!.visible=!b.broken;const g=scraps[i]!;g.visible=b.broken>9
   if(g.visible){g.children.forEach((m,j)=>{
    // Each scrap is thrown up, falls under gravity and lies where it lands.
    const a=j*PI*2/5,up=3.4+j*.45,age=Math.min(12-b.broken,2*up/gravity),out=1.1+j*.2
    m.position.set(cos(a)*age*out,up*age-gravity/2*age*age,sin(a)*age*out);m.rotation.set(age*PI*2,a,0)
   })}
  })
  hammer.visible=game.bonk>0&&!game.riding
  if(hammer.visible){const a=game.bonk/.72,dx=sin(player.yaw),dz=cos(player.yaw);hammer.position.set(player.x+dz*.38+dx*.2,1.02,player.z-dx*.38+dz*.2);hammer.rotation.set(-.55+.9*sin(a*PI),player.yaw,-.8+1.8*(1-a))}
 }
 return {tick,police,hammer}
}
