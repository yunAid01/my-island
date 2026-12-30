import type {Group} from 'three'
import {group,box} from '../pets/toys.ts'
import {tailored} from '../wardrobe/tailoring.ts'

export function satchel(shirt:Group,park:boolean){
 const brass=0xffbf47
 const strap=group(shirt,0,.64,.34)
 strap.rotation.z=park?-.86:.86
 box(strap,0x804639,0,0,0,.069,.793,.031).name='strap'
 for(const s of [-1,1])box(strap,0xe5ad68,.026*s,0,.013,.008,.71,.007)
 const bag=group(shirt,park?-.235:.235,.463,.33)
 bag.rotation.z=park?.09:-.09
 tailored(bag,'pouch',0x75392c,0,0,0,.324,.243,.129).name='pocket'
 tailored(bag,'pouch',park?0xd95642:0xb97537,0,.052,.064,.336,.144,.052).name='flap'
 box(bag,0x632e29,0,0,.091,.062,.108,.027).name='anchor'
 tailored(bag,'pouch',brass,0,-.024,.11,0.066,0.07,0.024).name='clasp'
 for(const side of [-1,1]){
  box(bag,brass,side*.149,.064,0,.028,.067,.066)
  for(let j=0;j<3;j++)box(bag,0xffdf98,side*(.05+.032*j),-.002,.088,.02,.008,.009)
 }
 box(bag,0x89402c,0,-.024,.123,.031,.009,.006)
}
