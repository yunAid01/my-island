import {adminRpc} from './store.js'
import {buildName} from './note.js'
const live='wss://ohluxikhsosbldkoneft.supabase.co/realtime/v1/websocket?apikey=sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC&vsn=1.0.0'
let heard={at:-Infinity,value:null}
// Does the line that shows friends to each other pick up? Asked once a minute.
export async function liveLine(now=Date.now(),Socket=globalThis.WebSocket){
 if(now-heard.at<60000)return heard.value
 const value=await new Promise(done=>{
  if(!Socket)return done(null)
  let socket
  const end=answer=>{clearTimeout(timer);try{socket?.close()}catch{}done(answer)},timer=setTimeout(()=>end(false),3000)
  try{socket=new Socket(live);socket.onopen=()=>end(true);socket.onerror=()=>end(false)}catch{end(false)}
 })
 heard={at:now,value}
 return value
}
export async function overview(key,rpc=adminRpc,line=liveLine){
 const start=performance.now()
 const [data,realtime]=await Promise.all([
  rpc('overview',{access_key:key}).then(value=>({storage:'ok',ms:Math.round(performance.now()-start),...value}),error=>({storage:error?.notInstalled?'setup':'down'})),
  line().catch(()=>false)])
 return {...data,realtime,build:buildName(),region:process.env.VERCEL_REGION??'',env:process.env.VERCEL_ENV??'test'}
}
