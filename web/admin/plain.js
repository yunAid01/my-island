// What a fault means, in words that need no English. The original stays one click away.
const apiNames={'/api/world':'입장과 접속','/api/game':'게임 받기','/api/profile':'저장','/api/garden':'농사','/api/cards':'카드놀이','/api/hunt':'몬스터','/api/personal-farm':'내 밭','/api/islands':'섬 받기','/api/photos':'사진첩'}
const plainFaults=[
 [/^WebGL context lost/,()=>['화면 그리기가 끊겼어요','기기 메모리가 모자랄 때 주로 나요. 한 기기에서만 나면 그 기기 문제일 수 있어요.']],
 [/^Server answered (\d+) at (\S+)/,m=>[`${apiNames[m[2]]??'게임'} 서버가 답하지 못했어요`,`서버가 ${m[1]}번 오류로 답했어요. 잠깐이었는지 계속되는지 횟수를 봐 주세요.`]],
 [/access '.*' before initialization/,()=>['준비가 덜 된 것을 먼저 쓰려고 했어요','여는 순서가 꼬인 코드 문제라 고쳐야 해요.']],
 [/of (?:undefined|null) \((?:reading|setting) '([^']+)'\)|(?:undefined|null) is not an object/,m=>['있어야 할 정보가 비어 있었어요',m[1]?`'${m[1]}' 값을 찾다가 멈췄어요. 고쳐야 하는 코드 문제예요.`:'고쳐야 하는 코드 문제예요.']],
 [/is not a function|is not defined|is not iterable|Can't find variable/,()=>['없는 기능을 부르려고 했어요','고쳐야 하는 코드 문제예요.']],
 [/call stack|too much recursion/i,()=>['같은 일을 끝없이 되풀이했어요','고쳐야 하는 코드 문제예요.']],
 [/out of memory|allocation failed|Invalid (?:typed )?array length/i,()=>['기기 메모리가 모자랐어요','오래 켜 두었거나 사양이 낮은 기기에서 나기 쉬워요.']],
 [/quota/i,()=>['기기 저장 공간이 꽉 찼어요','그 기기의 브라우저 저장 공간을 비우면 나아져요.']],
 [/missing room|dynamically imported module|Importing a module/i,()=>['게임 파일 일부를 받지 못했어요','받는 중에 인터넷이 끊겼거나 새 버전이 나온 직후일 수 있어요.']],
 [/not valid JSON|JSON/,()=>['받은 정보를 읽지 못했어요','서버나 인터넷이 중간에 끊긴 답을 줬을 수 있어요.']],
 [/fetch failed|timeout|timed out|ECONN|ENOTFOUND/i,()=>['저장소와 연결이 끊겼어요','잠깐이면 저절로 나아요. 계속 늘면 저장소를 확인해 주세요.']]]
function plainFault(e){
 for(const [look,say] of plainFaults){const m=look.exec(e.message);if(m)return say(m)}
 return [e.source==='page'?'게임 화면에서 예상 못 한 문제가 났어요':'게임 서버에서 예상 못 한 문제가 났어요','원래 내용을 펼쳐서 봐 주세요.']
}
const codeOf=e=>e.key.slice(0,4).toUpperCase()
