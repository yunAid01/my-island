export type Earned={miles:number,gear:number[]}
type Row={hp:number,generation:number}
const none=()=>[0,0,0,0]
/** Keeps apart what the server owes this hunter and what has been shown of it, so that every reward is told exactly once:
 *  the moment the server has written it down, and together with the monsters it came from (`region/slot`). */
export function huntPay(monster:(id:string)=>Row|undefined,tell:(got:Earned,from:string[])=>void){
 const struck=new Map<string,number>()
 let told=none()
 function show(got:readonly number[]){
  if(!got.some(n=>n>0))return
  const from=[...struck].filter(([id,life])=>{const m=monster(id);return !!m&&(m.generation>life||m.generation===life&&!m.hp)}).map(([id])=>id)
  for(const id of from)struck.delete(id)
  // A picture that fails to draw must never pass for a blow or a payment that failed.
  try{tell({miles:got[0]!,gear:got.slice(1)},from)}catch(e){console.error(e)}
 }
 const more=(now:readonly number[],before:readonly number[])=>now.map((n,i)=>Math.max(0,n-before[i]!))
 return {
  strike:(id:string,life:number)=>{struck.set(id,life)},
  owed(pending:readonly number[]){const got=more(pending,told);told=[...pending];show(got)},
  /** Called before the save is paid, and what it returns once it has been: whatever had not been shown before is told then. */
  paying({miles,gear}:Earned){const seen=told,had=[...gear];return (home:Earned)=>{told=none();show(more([home.miles-miles,...home.gear.map((n,i)=>n-(had[i]??0))],seen))}}
 }
}
