// Too many wrong passwords from one place close the entrance to that place for
// ten minutes. It stands before the per-person limit of the database, so nobody
// can lock a friend out from a single connection, and it also covers the shared
// password of the old island. Addresses are never stored or logged.
export const wrongMost=12,quietMs=600000
const placesMost=5000
// Vercel writes this header itself; a visitor cannot choose it. Locally there is none.
export function placeOf(req){
 const raw=req?.headers?.['x-real-ip']
 if(typeof raw!=='string'||!/^[0-9a-f.:]{3,45}$/i.test(raw))return ''
 if(!raw.includes(':')||raw.includes('.'))return raw
 // One home owns a whole IPv6 /64, so its many addresses count as one place.
 const [head,tail]=raw.toLowerCase().split('::'),front=head?head.split(':'):[],back=tail?tail.split(':'):[]
 const full=tail===undefined?front:[...front,...Array(Math.max(0,8-front.length-back.length)).fill('0'),...back]
 return full.slice(0,4).map(part=>part.replace(/^0+(?=.)/,'')).join(':')
}
export function entryGuard(clock=Date.now){
 const wrong=new Map()
 const live=place=>{
  const seen=wrong.get(place)
  if(seen&&clock()-seen.since>=quietMs){wrong.delete(place);return}
  return seen
 }
 return {
  /** Seconds to wait, or 0 when the entrance is open. */
  wait(req){
   const seen=live(placeOf(req))
   return seen&&seen.count>=wrongMost?Math.max(1,Math.ceil((seen.since+quietMs-clock())/1000)):0
  },
  // Counted before the password is compared, so a burst sent at once cannot
  // slip through together. The answer takes the count back when it was right.
  miss(req){
   const place=placeOf(req)
   if(!place)return()=>{}
   let seen=live(place)
   if(seen)seen.count++
   else{
    if(wrong.size>=placesMost)wrong.delete(wrong.keys().next().value)
    wrong.set(place,seen={count:1,since:clock()})
   }
   return()=>{if(seen.count>0)seen.count--}
  }
 }
}
// Every password entrance of the game and the admin page shares this one count.
export const entrance=entryGuard()
export function turnedAway(req,res,guard=entrance){
 const seconds=guard.wait(req)
 if(!seconds)return false
 res.setHeader('Retry-After',String(seconds));res.status(429).end()
 return true
}
