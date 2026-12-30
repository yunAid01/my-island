import * as T from 'three'
import {group,shape} from '../pets/toys.ts'
import {cut,cream,gold} from '../vehicles/transport.ts'

const {sin,cos,PI}=Math
export const red=0xd63754,rose=0xf06470,teal=0x098e8c,navy=0x21395c,blue=0x497bbe
export const purple=0x744a92,mint=0x7bdec1,wood=0x8d443a,sun=0xffdb64
const cube=new T.BoxGeometry(),spark=new T.IcosahedronGeometry(1,0)
export function bar(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(g,cube,c,x,y,z,w,h,d)
}
export function gem(g:T.Group,c:number,x:number,y:number,z:number,r:number){
 return shape(g,spark,c,x,y,z,r,r,r)
}
export function hoop(g:T.Group,c:number,x:number,y:number,z:number,r:number,w:number){
 return shape(g,new T.TorusGeometry(r,w,6,36),c,x,y,z)
}
export function lathe(g:T.Group,c:number,rows:[number,number][],n=16,start=0,sweep=2*PI){
 return shape(g,new T.LatheGeometry(rows.map(p=>new T.Vector2(...p)),n,start,sweep),c,0,0,0)
}
export function star(g:T.Group,x:number,y:number,z:number,r:number,c=sun){
 const plate=cut(g,c,Array.from({length:10},(_,i)=>{
  const a=i*PI/5,d=(i%2?.49:1)*r
  return [sin(a)*d,cos(a)*d]
 }),.12,.018,x,y,z)
 return plate
}
export function flag(g:T.Group,x:number,y:number,z:number,c:number){
 bar(g,wood,x,y,z,.073,1.52,.073)
 gem(g,sun,x,y+.81,z,.135)
 cut(g,c,[[0,.7],[.32,.81],[.79,.73],[1.17,.79],[.93,.45],[1.18,.085],[.73,.027],[.307,.12],[0,.058]],.054,.015,x,y,z)
 star(g,x+.45,y+.418,z+.035,.185)
}
export function spire(g:T.Group,x:number,y:number,z:number,r:number,c:number){
 const cap=group(g,x,y,z)
 cap.scale.setScalar(r)
 lathe(cap,gold,[[0,-.1],[1,-.1],[1.16,0],[1.16,.12],[1,.17]],12)
 for(let k=0;k<12;k++){
  lathe(cap,k%2?c:cream,[[1.13,.075],[.66,.79],[.28,1.51],[.038,2.25]],1,k*PI/6,PI/6)
  gem(cap,gold,1.125*sin(k*PI/6),.016,1.125*cos(k*PI/6),.088)
 }
 gem(cap,sun,0,2.237,0,.142)
 flag(cap,0,2.73,0,c)
}

