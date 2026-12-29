import * as T from 'three'
// Two abreast on the end benches, both rows facing amidships: riders look
// along the swing, with a companion beside them and the others opposite.
const bench=.9,shoulder=.36,lift=.055
export function shipSeats(swing:T.Group,deck:number){
 return [0,1,2,3].map(i=>{
  const end=i<2?-1:1,seat=new T.Group()
  seat.name='ride-seat'
  seat.position.set(end*bench,deck+lift,i%2?-shoulder:shoulder)
  seat.rotation.y=-end*Math.PI*.5
  swing.add(seat)
  return seat
 })
}
