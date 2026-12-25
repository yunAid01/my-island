import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {kit,signBoard} from './city-kit.ts'
import {cityToyCars,type CityToyCar,type CityPlay} from '../world/city-play.ts'

const soft=new RoundedBoxGeometry(1,1,1,1,.13)
const ink=0x263a50,cream=0xfff2d3,gold=0xf8c66c,blue=0x4383c0,coral=0xea8c8b
const {PI,sin,cos}=Math
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.56})
export function cityPlayCar(id:CityToyCar){
 const k=kit(),root=new T.Group(),tank=id==='tank',police=id==='police'
 root.name='city-toy-'+id
 const c=tank?0x87b481:police?blue:0x57b9ac
 k.geo(soft,cream,0,.28,0,1.45,.28,2.65)
 k.geo(soft,c,0,.51,.83,1.4,.48,1.03)
 k.geo(soft,c,0,.51,-.84,1.4,.48,.95)
 for(const s of [-1,1]){
  // Open cockpit surrounds the seat; the dressed avatar remains visible.
  k.geo(soft,c,s*.62,.55,0,.27,.52,1.35)
  k.geo(soft,cream,s*.67,.71,0,.15,.1,1.18)
  k.geo(soft,ink,s*.65,.45,-.18,.04,.08,.21)
  if(tank){
   k.geo(soft,ink,s*.69,.27,0,.30,.49,2.38)
   for(let i=0;i<8;i++)k.box(0x60766c,s*.70,.5,-.98+i*.28,.31,.05,.11)
  }else for(const z of [-.8,.8]){
   k.cyl(ink,s*.67,.28,z,.28,.19,14,1,0,0,PI/2)
   k.cyl(0xe9ddd0,s*.78,.28,z,.15,.04,10,1,0,0,PI/2)
   k.cyl(gold,s*.805,.28,z,.045,.025,8,1,0,0,PI/2)
  }
  k.geo(soft,0xffedb1,s*.42,.56,1.33,.29,.2,.08)
  k.geo(soft,coral,s*.42,.53,-1.32,.25,.15,.08)
  k.geo(soft,cream,s*.64,.72,.53,.14,.12,.14)
 }
 k.geo(soft,0x986d57,0,.44,-.17,.9,.2,.55)
 k.geo(soft,0xb68d6d,0,.72,-.52,.9,.45,.15)
 k.geo(soft,0xc9e5e1,0,1.01,.48,1.1,.42,.11,0,-.17)
 k.box(ink,0,.77,.34,.2,.15,.14)
 k.geo(new T.TorusGeometry(.17,.045,6,14),ink,0,.92,.29,1,1,1,0,-.25)
 if(police){
  k.geo(soft,cream,0,.93,-.94,.73,.13,.34)
  k.geo(soft,coral,-.19,1.05,-.94,.28,.15,.30)
  k.geo(soft,0x8ce0ff,.19,1.05,-.94,.28,.15,.30)
  for(const s of [-1,1])k.geo(new T.OctahedronGeometry(.14),gold,s*.77,.56,-.31,1,1,.25,PI/2)
 }
 if(tank){
  // A soft-looking bumper pushes cardboard play boxes, not a weapon.
  k.geo(soft,0xbccca1,0,.42,1.28,1.52,.35,.24)
  k.geo(soft,cream,0,.58,1.36,1.28,.12,.12)
 }
 root.add(k.mesh('city-toy-body',material));return root
}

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
 const cars=cityToyCars.map(p=>{
  const root=cityPlayCar(p.id);scene.add(root)
  const base=kit(),color=p.id==='police'?0x9dcbe8:0xdce3c9
  base.box(0x747e85,p.x,.055,p.z,3.5,.025,2.0)
  for(const s of [-1,1]){base.box(color,p.x+s*1.69,.074,p.z,.09,.015,2);base.box(color,p.x,.074,p.z+s*.96,3.45,.015,.08)}
  scene.add(base.mesh('city-play-bay-'+p.id,material))
  return root
 })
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
 // Compact signs are local visual landmarks, not gameplay requirements.
 signBoard(scene,'장난 자동차',-7,1.2,-25.25,2.1,0,'#e1f6e8','#305f62')
 signBoard(scene,'별빛 순찰대',7,1.2,-14.8,2.1,PI,'#e2eaff','#31587d')
 signBoard(scene,'종이상자 놀이터',7,1.2,8.65,2.2,0,'#fff3cf','#546f51')
 function tick(t:number,player:{x:number,z:number,yaw:number}){
  game.cars.forEach((c,i)=>{const root=cars[i]!;root.position.set(c.x,.045,c.z);root.rotation.y=c.yaw})
  police.position.set(game.police.x,.12+.045*Math.abs(sin(t*(game.stars?12:3))),game.police.z);police.rotation.y=game.policeYaw
  police.rotation.z=game.stun>0?.22*sin(t*13):0
  dizziness.visible=game.stun>0;dizziness.position.set(game.police.x,2.3,game.police.z)
  dizziness.children.forEach((m,i)=>{const a=t*4+i*PI*2/3;m.position.set(cos(a)*.49,.08*sin(a*2),sin(a)*.49);m.rotation.y=t*3})
  game.boxes.forEach((b,i)=>{boxes[i]!.visible=!b.broken;const g=scraps[i]!;g.visible=b.broken>0&&b.broken>9
   if(g.visible){const age=12-b.broken;g.children.forEach((m,j)=>{const a=j*PI*2/5;m.position.set(cos(a)*age*.55,.45*age*(3-age),sin(a)*age*.55);m.rotation.set(age*2,a,age*3)})}
  })
  hammer.visible=game.bonk>0&&!game.riding
  if(hammer.visible){const a=game.bonk/.72,dx=sin(player.yaw),dz=cos(player.yaw);hammer.position.set(player.x+dz*.38+dx*.2,1.02,player.z-dx*.38+dz*.2);hammer.rotation.set(-.55+.9*sin(a*PI),player.yaw,-.8+1.8*(1-a))}
 }
 return {tick,cars,police,hammer}
}
