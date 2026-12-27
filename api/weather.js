import {campusFeed} from '../server/campus-weather.js'

const current=campusFeed()
export default async function weather(req,res){
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).end()}
 const start=Date.now(),weather=await current(),now=Date.now()
 res.setHeader('Content-Type','application/json; charset=utf-8')
 res.status(200).end(JSON.stringify({now,elapsed:now-start,weather}))
}
