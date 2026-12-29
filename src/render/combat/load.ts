let stage:typeof import('./stage.ts')|undefined,wait=0
/** The fight stage. It is fetched when somebody first takes a weapon in hand. */
export function fight(){
 if(!stage&&performance.now()>=wait){
  wait=performance.now()+8000
  void import('./stage.ts').then(s=>{stage=s},()=>{})
 }
 return stage
}
