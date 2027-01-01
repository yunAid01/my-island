// The instrument panel: two dials, warning lamps and the car in the middle.
const lampArt={ship:'M12 3v8M6.5 6.5a8 8 0 1 0 11 0',check:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M8 12.5l3 3 5.5-6.5',site:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',store:'M4 6c0-4 16-4 16 0v12c0 4-16 4-16 0zM4 6c0 4 16 4 16 0M4 12c0 4 16 4 16 0',
 live:'M5 9c4-4 10-4 14 0M8 13c2-2 6-2 8 0M12 17.500v.1',error:'M12 4L2.500 20h19zM12 10v4.500M12 17v.1',bug:'M8 10a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0zM9.500 6.500L8 4M14.500 6.500L16 4M8 13H4M20 13h-4M8 9L5 7M16 9l3-2M8 16l-3 3M16 16l3 3',save:'M12 4v10M8 10.500l4 4 4-4M4 16v4h16v-4'}
const svg=(tag,attrs,text)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(text!==undefined)n.textContent=text;return n}
const from=-125,span=250,mid=184
const point=(a,r)=>{const t=a*Math.PI/180;return (200+r*Math.sin(t)).toFixed(1)+' '+(mid-r*Math.cos(t)).toFixed(1)}
const arc=(a,b,r)=>`M${point(a,r)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${point(b,r)}`
const needles={}
function dial(id,{value,max,major,minor,label,shown=value,sub,foot,limit,unit=1}){
 const angle=v=>from+span*Math.min(Math.max(v,0)/max,1),node=$(id),parts=[]
 parts.push(svg('circle',{cx:200,cy:mid,r:172,fill:'#0b0e10',stroke:'#3a4248','stroke-width':3}),svg('path',{d:arc(from,from+span,158),fill:'none',stroke:'#343b41','stroke-width':3}))
 if(limit!==undefined)parts.push(svg('path',{d:arc(angle(limit),from+span,163),fill:'none',stroke:'#ffb52e','stroke-width':7}))
 for(let i=0;i<=Math.round(max/minor);i++){
  const v=i*minor,big=i%Math.round(major/minor)===0
  parts.push(svg('path',{d:`M${point(angle(v),154)}L${point(angle(v),big?134:144)}`,stroke:big?'#f3efe4':'#7d868c','stroke-width':big?4:2}))
  if(big){const [x,y]=point(angle(v),111).split(' ');parts.push(svg('text',{x,y:+y+8,'text-anchor':'middle',class:'tick','font-size':21,'font-weight':600,fill:'#f3efe4'},v/unit))}
 }
 const needle=svg('path',{d:`M196.500 ${mid+28}L198.500 ${mid-140}h3L203.500 ${mid+28}z`,fill:'#ff5a2c'});needle.setAttribute('transform',`rotate(${needles[id]??from} 200 ${mid})`)
 const fill=Math.min(sub.value/sub.max,1),line=(size,y,color,text,name='fine')=>svg('text',{x:200,y,class:name,'text-anchor':'middle','font-size':size,fill:color},text)
 parts.push(needle,svg('circle',{cx:200,cy:mid,r:56,fill:'#161b1e',stroke:'#3a4248','stroke-width':2}),svg('text',{x:200,y:mid+10,'text-anchor':'middle','font-size':String(shown).length>3?38:52,'font-weight':600,fill:'#f3efe4'},shown),line(15,mid+33,'#c3c7ca',label,'label'),
  line(17,272,'#f3efe4',sub.text),svg('path',{class:'fine',d:'M130 286H270',stroke:'#343b41','stroke-width':7,'stroke-linecap':'round'}),svg('path',{class:'fine',d:`M130 286H${130+Math.max(1,140*fill)}`,stroke:sub.color,'stroke-width':7,'stroke-linecap':'round'}),line(15,314,'#a9adb0',foot))
 node.replaceChildren(...parts);node.setAttribute('aria-label',`${label} ${shown}. ${sub.text}. ${foot}`)
 swing(id,needle,angle(value))
}
// The needles sweep once when the page opens, like switching the ignition on.
let started=false
function swing(id,needle,target){
 const first=needles[id]===undefined,begin=needles[id]??from,start=performance.now();needles[id]=target
 const put=a=>needle.setAttribute('transform',`rotate(${a} 200 ${mid})`),ease=x=>x<.5?2*x*x:1-(2-2*x)**2/2
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return put(target)
 const step=t=>{
  const s=Math.max(0,t-start)/700
  if(!needle.isConnected)return
  put(first&&s<1?from+span*ease(s):first?from+span+(target-from-span)*ease(Math.min(s-1,1)):begin+(target-begin)*ease(Math.min(s,1)))
  if(s<(first?2:1))requestAnimationFrame(step);else document.body.classList.remove('starting')
 }
 if(first&&!started){started=true;document.body.classList.add('starting')}
 requestAnimationFrame(step)
}
const kstDay=value=>new Date(+new Date(value)+9*3600000).toISOString().slice(0,10)
function showCockpit(data,doors,now){
 const {level,why,ship}=judge(data,doors,now,release,openShipFaults().length),ready=data.storage==='ok',stuck=openShipFaults().length,open=(ready?data.errors.filter(isOpen).length:0)+stuck,last=ready&&data.backups[0]
 const lamp=(art,name,tone,note)=>{const icon=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});icon.append(svg('path',{d:lampArt[art]}));return el('li',{className:tone,title:note},icon,el('span',{},name+(note?' '+note:'')))}
 const checks=release?.checks.map(c=>levelNow(release,c.level))??[],flag=ok=>ok===true?'good':ok===false?'bad':''
 $('lamps').replaceChildren(lamp('ship','배포',ship.level==='unknown'?'':ship.level,''),lamp('check','검사',checks.includes('bad')?'bad':checks.includes('warn')?'warn':checks.includes('good')?'good':'',''),
  lamp('site','사이트',flag(doors.length?doors.every(d=>d.ok):undefined),''),lamp('store','저장소',data.storage==='down'?'bad':data.ms>2500?'warn':'good',''),lamp('live','실시간',flag(data.realtime),''),
  lamp('error','오류',open?'warn':ready?'good':'',ready||open?String(open):''),lamp('bug','신고',!data.reports?'':bugsNew(data)?'warn':'good',data.reports?String(bugsNew(data)):''),lamp('save','백업',!ready?'':last?'good':'warn',last?ago(last.at,now):''))
 const here=ready?[...new Set(data.people.filter(p=>p.online).map(p=>p.account))]:[],today=ready?new Set(data.people.filter(p=>[p.seen,p.saved].some(t=>t&&kstDay(t)===kstDay(now))).map(p=>p.account)).size:0
 dial('dialPeople',{value:here.length,max:9,major:1,minor:.5,label:'지금 접속',shown:ready?here.length:'–',sub:{text:`오늘 들어온 사람 ${today}/9`,value:today,max:9,color:'#4fd08a'},foot:here.map(a=>people[a]).slice(0,4).join(', ')+(here.length>4?' …':'')||(ready?'지금은 조용해요':'아직 볼 수 없어요')})
 dial('dialSpeed',{value:data.ms??0,max:3000,major:500,minor:100,unit:100,label:'응답 ms',shown:data.ms??'–',limit:2500,sub:{text:ready?`저장 공간 ${Math.round(data.database/1048576)}/500MB`:'저장 공간',value:ready?data.database:0,max:room,color:ready&&data.database>room*.8?'#ffb52e':'#4fd08a'},foot:'눈금 ×100 · 노란 데부터 느려요'})
 const live=showRelease(data,doors,ship,now)
 $('ver').textContent=live?'#'+live.number:data.build;$('verName').textContent=live?.title??'';$('verMeta').textContent=live?`${at(live.at)} 공개 · ${data.build}`:''
 $('verdictTitle').textContent={good:'다 괜찮아요',warn:'확인할 게 있어요',bad:'문제가 있어요'}[level]
 $('screen').className=level;[...$('gear').children].forEach((n,i)=>n.classList.toggle('on',i==={good:3,warn:2,bad:0}[level]))
 $('verdict').hidden=!why.length;$('verdict').className=level;$('verdictWhy').replaceChildren(...why.map(text=>el('li',{title:text},text)))
}
