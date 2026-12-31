import {memberFetch,memberToken} from '../../render/hud/session-over.ts'
import {applyPhoto,validImage,type HungPhoto,type PhotoCard,type PhotoChange,type PhotoRequest,type Refusal,type StoredPhoto} from '../../world/photos/album.js'

// The album lives with the account. Where there is no account, or its table is
// not installed yet, the same album stays on this device and moves up later.
export type PhotoShelf={
 onAccount:()=>boolean,list:()=>Promise<PhotoCard[]>,wall:()=>Promise<HungPhoto[]>,
 image:(id:string)=>Promise<string>,change:(change:PhotoChange)=>Promise<Refusal>
}
function device(scope:string){
 let base:Promise<IDBDatabase>|undefined
 const open=()=>base??=new Promise<IDBDatabase>((ok,no)=>{
  const ask=indexedDB.open('kkuik-photos',1)
  ask.onupgradeneeded=()=>ask.result.createObjectStore('albums')
  ask.onsuccess=()=>ok(ask.result);ask.onerror=()=>{base=undefined;no(Error('photos unavailable'))}
 })
 async function run<A>(mode:IDBTransactionMode,act:(s:IDBObjectStore)=>IDBRequest<A>){
  const db=await open()
  return new Promise<A>((ok,no)=>{
   const step=db.transaction('albums',mode),ask=act(step.objectStore('albums'))
   step.oncomplete=()=>ok(ask.result);step.onabort=step.onerror=()=>no(Error('photos unavailable'))
  })
 }
 const read=async()=>((await run('readonly',s=>s.get(scope))) as StoredPhoto[]|undefined)??[]
 // One change after another, so that two quick taps cannot undo each other.
 let last:Promise<unknown>=Promise.resolve()
 const change=(c:PhotoChange)=>{
  const mine=last.then(async()=>{
   const list=await read(),no=applyPhoto(list,c)
   if(!no)await run('readwrite',s=>s.put(list,scope))
   return no
  })
  last=mine.catch(()=>{});return mine
 }
 return {read,change}
}
export function photoShelf(token:string,scope:string,seat:()=>number):PhotoShelf{
 const mine=device(scope),pictures=new Map<string,string>()
 let account=memberToken(token)
 async function ask(body:PhotoRequest):Promise<Record<string,unknown>|undefined>{
  const reply=await memberFetch(token,'/api/photos',{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000),
   headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)})
  if(!reply.ok)throw Error('photos unavailable')
  const data=await reply.json()
  if(data?.ready===false){account=false;return}
  return data
 }
 // Photos taken before the album could be kept online move up, oldest first.
 async function moveUp(have:number){
  for(const p of (await mine.read()).reverse()){
   if(have>=24)return
   const {id,taken,place,image,thumb,decor}=p
   const done=await ask({op:'add',id,taken,place,image,thumb})
   if(!done||done.refused)return
   if(decor.frame||decor.filter||decor.marks.length||decor.lines.length||decor.words.length)await ask({op:'edit',id,decor,thumb})
   if(p.hung)await ask({op:'hang',id,on:true})
   if(p.home)await ask({op:'home',id,on:true})
   await mine.change({op:'remove',id});have++
  }
 }
 let moved=false
 async function list():Promise<PhotoCard[]>{
  if(account){
   const data=await ask({op:'list'})
   if(data){
    const photos=data.photos as PhotoCard[]
    if(moved)return photos
    moved=true
    const waiting=await mine.read().catch(()=>[])
    if(!waiting.length)return photos
    await moveUp(photos.length);return list()
   }
  }
  return mine.read()
 }
 return {
  onAccount:()=>account,list,
  async wall(){
   if(account){const data=await ask({op:'wall'});if(data)return data.photos as HungPhoto[]}
   return (await mine.read()).filter(p=>p.hung).map(({id,taken,decor})=>({id,seat:seat(),taken,decor}))
  },
  async image(id){
   let image=pictures.get(id)
   if(image)return image
   image=(account?(await ask({op:'image',id}))?.image as string|undefined:undefined)??(await mine.read()).find(p=>p.id===id)?.image
   if(!validImage(image))throw Error('photo is gone')
   pictures.set(id,image);if(pictures.size>40)pictures.delete(pictures.keys().next().value!)
   return image
  },
  async change(c){
   if(account){const data=await ask(c);if(data)return (data.refused as Refusal|undefined)??''}
   return mine.change(c)
  }
 }
}
