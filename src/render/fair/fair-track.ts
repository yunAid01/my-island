// The race winds back and forth up the five rows, starting at the lower left.
export function raceSpot(index:number){
 const row=Math.floor(index/5),col=index%5
 return {x:10+20*(row%2?4-col:col),y:90-row*20}
}

export function raceSteps(from:number,to:number,effect:number){
 const first=to-effect,steps:number[]=[]
 for(let i=from+1;i<=first;i++)steps.push(i)
 for(let i=1;i<=Math.abs(effect);i++)steps.push(first+Math.sign(effect)*i)
 return steps
}
