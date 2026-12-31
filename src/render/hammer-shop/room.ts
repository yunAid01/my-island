import {roomStaff} from '../staff/work-motions.ts'
import {interior} from '../../world/shops/shop-interiors.ts'
import {hammerKinds} from '../../world/monsters/hammer-kinds.ts'
import {group} from '../pets/toys.ts'
import {joiner} from '../parts/house-kit.ts'
import {shopRoom,priceCards,wallSign,type RoomLook} from '../shops/shop-room.ts'
import {counter,till,type ShopScene} from '../shops/shop-goods.ts'
import {animalFigure} from '../people/animal-crew.ts'
import {looks} from '../hammer-play/heads.ts'
import {malletModel} from '../hammer-play/models.ts'

const red=0xd8434f,cream=0xfff1d2,wood=0x8d5a38,oak=0xb77f4c,gold=0xe6b04a
const look:RoomLook={floor:'board',floorColors:[0xd9ab74,0xcf9f68,0xe0b580],wall:0xfff0d6,stripe:0xffdccb,panel:0xe0705f,trim:0xfff6e4,rug:[red,cream,0],back:0x4a3440}
/** 뿅뿅 망치 가게: a pedestal for each hammer, the special ones on white and gold. */
export function hammerShopRoom():ShopScene{
 const {x,z,stands}=interior('hammers'),{scene,light}=shopRoom(271,look,x,z),root=group(scene),k=joiner(277)
 const front=-2,top=counter(k,0,front,1.25,red,cream)
 till(k,.8,top,front-.42,0x3f8a84)
 // A bell pad on the counter: squeeze one before you buy.
 for(let i=0;i<4;i++)k.pole(i%2?cream:red,-.7,top+.03+i*.05,front-.4,.2-.012*(i%2),.05)
 k.pole(gold,-.7,top+.235,front-.4,.17,.03)
 const shown=stands.filter(s=>s.id.startsWith('hammer')),lifted:{head:ReturnType<typeof malletModel>['head'],x:number,z:number}[]=[]
 for(const s of shown){
  const kind=Number(s.id.slice(6)),c=looks[kind]!
  const fine=kind>8
  k.pole(fine?gold:wood,s.x,.05,s.z,.52,.1);k.pole(fine?0xffffff:cream,s.x,.26,s.z,.42,.36);k.pole(c.caps[0],s.x,.3,s.z,.435,.09);k.pole(c.pole,s.x,.47,s.z,.5,.08);k.pole(c.caps[2],s.x,.525,s.z,.42,.04)
  // The knob sits down in a collar, so the handle stands by itself.
  k.pole(fine?gold:wood,s.x,.59,s.z,.13,.12)
  const m=malletModel(root,kind);m.mallet.position.set(s.x,.64,s.z);m.mallet.rotation.y=-Math.sign(s.x)*.85;lifted.push({head:m.head,x:s.x,z:s.z})
 }
 // The free hammer rests over the counter on two iron pegs.
 k.box(wood,0,2.18,-z+.09,2.6,.95,.1);k.box(oak,0,2.18,-z+.15,2.4,.78,.04)
 for(const s of [.12,.48])k.box(0x4c5259,s,2.09,-z+.27,.05,.05,.24)
 root.add(k.bake('hammer-shop-fittings'))
 const sample=malletModel(root,0).mallet;sample.rotation.set(0,Math.PI/2,Math.PI/2,'ZYX');sample.position.set(.62,2.18,-z+.38);sample.scale.setScalar(.85)
 wallSign(root,'꾹 누를수록 커져요',2.3,.36,0,2.86,-z+.12,['#fff5e0','#d8434f','#8c2f3c'])
 priceCards(root,shown.map(s=>{const h=hammerKinds[Number(s.id.slice(6))]!;return {text:h.name,cost:h.miles.toLocaleString('ko')+'마일',x:s.x,y:.05,z:s.z+s.d+.1}}))
 const keeper=animalFigure(root,'mole');keeper.model.position.set(0,.24,-3.15)
 return {scene,light,tick(t,visitor){
  roomStaff(keeper,'hammers',t,visitor)
  // Whichever hammer you stand by gives a small squeeze of its bellows.
  for(const {head,x,z} of lifted){
   const near=visitor?Math.max(0,1-Math.hypot(visitor.x-x,visitor.z-z)/1.7):0,s=near*Math.sin(t*7)
   head.scale.set(1-.05*s,1-.05*s,1+.13*s)
  }
 }}
}
