import type {FieldSpecies} from '../../world/monsters/field-species.ts'
import type {Sculpture} from '../monsters/monster-sculpt.ts'

// Half length and width, keel depth, shoulder and haunch heights,
// elevation of the body and neck. The two ends taper independently.
type Profile=[coat:number,trim:number,shade:number,length:number,width:number,keel:number,
 shoulder:number,haunch:number,stance:number,neck:number,rate:number]
export const profiles:Record<FieldSpecies,Profile>={
 falcon:[0x844137,0xff983e,0x292433,.51,.25,.19,.24,.12,0,.19,6],
 salamander:[0x564967,0xffac53,0x201d2e,.62,.23,.157,.18,.18,.268,.045,7],
 firefly:[0x36443f,0xfaff7a,0x202136,.54,.178,.18,.17,.21,0,.07,18],
 tortoise:[0x7d5851,0xff8a46,0x322737,.65,.487,.206,.28,.39,.384,.062,2.9],
 swallow:[0x364f77,0xe98456,0x192039,.43,.187,.145,.17,.08,0,.09,9],
 griffin:[0x95603f,0xe8ab43,0x462f48,.61,.303,.226,.333,.239,.597,.326,4.8],
 jelly:[0x789ecf,0xa3eee4,0x4a507f,.41,.436,.084,.207,.25,0,.013,3.6],
 kirin:[0x397878,0xf5c35a,0x303953,.661,.239,.19,.273,.184,.71,.414,6],
 puffin:[0x303849,0xf58931,0x182137,.383,.276,.293,.271,.19,0,.238,11],
 walrus:[0x716269,0x9ed5dc,0x3c3947,.714,.355,.246,.426,.142,.348,.29,3.1],
 fritillary:[0x4e6899,0xabeaff,0x293854,.326,.112,.122,.144,.097,0,.052,5.8],
 sabre:[0x9fb6c6,0xffe7ae,0x354569,.671,.301,.232,.344,.221,.564,.263,5],
 toucan:[0x293d48,0xf8b042,0x192339,.437,.211,.182,.242,.131,0,.236,6.2],
 caiman:[0x497457,0xe1b055,0x1a3c37,.713,.278,.155,.17,.12,.277,.052,4.7],
 hummer:[0x24897b,0xdc5066,0x234552,.305,.144,.131,.171,.067,0,.167,27],
 mantis:[0x589854,0xc5dc63,0x26554a,.547,.166,.112,.161,.175,.551,.373,5.7],
 angler:[0x506592,0x78ebcf,0x201d3e,.509,.367,.372,.386,.204,0,.01,3.8],
 crab:[0xb7463e,0xffad6c,0x61293b,.401,.511,.192,.222,.19,.354,.037,6.8],
 squid:[0x975390,0xff9c92,0x493966,.592,.218,.186,.219,.182,0,-.058,4.4],
 hermit:[0xc36a46,0x8c739c,0x4b3252,.488,.332,.173,.25,.308,.321,-.006,4.3],
 vulture:[0x79614a,0xe8a480,0x322535,.522,.261,.251,.26,.163,0,.31,3.45],
 cobra:[0xb56934,0xf2c569,0x493048,.22,.173,.174,.248,.193,.762,.244,4.7],
 locust:[0xa79c47,0xe9b944,0x524330,.526,.164,.145,.159,.105,0,.061,14],
 pangolin:[0xaf7047,0xeab76c,0x57383d,.641,.382,.211,.258,.375,.329,.012,4.1],
 pecker:[0x41434c,0xe23c31,0x231d2a,.41,.17,.161,.238,.09,0,.212,8.6],
 boar:[0x784238,0xdd8847,0x372736,.6,.349,.279,.392,.24,.459,.089,6.9],
 glider:[0xae754e,0xf1c277,0x482e3a,.473,.279,.159,.153,.128,0,.103,3.2],
 morel:[0xe3c58e,0xc44833,0x643642,.239,.232,.254,.319,.246,.483,.164,4.9],
 orbit:[0x555983,0xe4ce83,0x252543,.306,.317,.31,.304,.258,0,0,2.9],
 lunar:[0x646792,0x9cf9ef,0x292748,.298,.246,.264,.333,.281,.673,.219,3.6],
 comet:[0xf3dfca,0xf48659,0x343765,.603,.196,.229,.286,.12,0,.046,4.2],
 crawler:[0x796294,0xb5aeff,0x282336,.774,.208,.132,.158,.122,.261,.077,8.1]
}

export type Shape={kind:FieldSpecies,c:number,a:number,d:number,len:number,w:number,lo:number,hi:number,
 rump:number,y:number,neck:number,rate:number}
export type Carve=(p:Sculpture,s:Shape)=>void
export function shapeOf(kind:FieldSpecies):Shape{
 const [c,a,d,len,w,lo,hi,rump,y,neck,rate]=profiles[kind]
 return {kind,c,a,d,len,w,lo,hi,rump,y,neck,rate}
}
