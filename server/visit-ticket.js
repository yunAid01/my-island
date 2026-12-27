import {createHmac,timingSafeEqual} from 'node:crypto'

// Anyone admitted to the game may download the far islands for a day. The ticket
// opens nothing else: its own HMAC context keeps it apart from saves and rooms.
function sign(until){
 return createHmac('sha256',process.env.ISLAND_PASS).update(JSON.stringify(['island-visit-v1',process.env.VERCEL_ENV??'test',until])).digest('hex')
}
const ready=()=>process.env.ISLAND_PASS?.length>=16
export function issueVisit(){
 if(!ready())return
 const until=String(Date.now()+86400000)
 return until+'.'+sign(until)
}
export function verifyVisit(header){
 const match=ready()&&typeof header==='string'&&/^Bearer (\d{13})\.([0-9a-f]{64})$/.exec(header)
 if(!match||Number(match[1])<=Date.now())return false
 return timingSafeEqual(Buffer.from(match[2]),Buffer.from(sign(match[1])))
}
