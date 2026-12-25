// The latest thing the player did, so neighbours can bring it up. Kept only
// for this visit and forgotten after twenty minutes.
export type News={kind:'travel'|'fish'|'harvest'|'monster',island?:string}
let latest:{news:News,at:number}|undefined
export function tellNews(news:News,now=Date.now()){latest={news,at:now}}
export function recentNews(now=Date.now()){return latest&&now-latest.at<1200000?latest.news:undefined}
