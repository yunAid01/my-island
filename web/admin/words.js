const people={jiwon:'윤꾸익',yejin:'박꾸익',seoyeon:'서연',beomjin:'범진',taeyoung:'태영',hyoseon:'효선',hyerin:'혜린',kyungmin:'경민',jinju:'진주'}
const worlds={dkrc:'DKRC 월드',janghowon:'장호원 월드',healing:'힐링 월드',boksul:'복슬 월드'}
const backupKinds={auto:'자동 백업',manual:'직접 만든 백업',before:'되돌리기 직전 백업'}
const place=e=>`${worlds[e.world]} ${people[e.account]}`
const eventWords={enter:e=>`${people[e.account]} 님이 ${worlds[e.world]}에 들어왔어요`,denied:e=>`${people[e.account]} 이름으로 입장하려다 실패했어요 (${worlds[e.world]})`,
 error:e=>e.account?`${people[e.account]} 님 화면에서 오류가 났어요 (${worlds[e.world]})`:'서버에서 오류가 났어요',
 'admin-login':()=>'관리실에 들어왔어요','admin-denied':()=>'누군가 관리실 암호를 틀렸어요',backup:()=>'백업을 만들었어요','backup-failed':()=>'자동 백업에 실패했어요',
 restore:e=>`${worlds[e.world]}${e.account?' '+people[e.account]:' 전체'}를 백업으로 되돌렸어요`,
 edit:e=>`${place(e)} 저장을 고쳤어요`,reset:e=>`${place(e)} 저장을 처음으로 돌렸어요`,undo:e=>`${place(e)} 저장을 고치기 전으로 되돌렸어요`,
 bug:e=>`${people[e.account]} 님이 버그를 신고했어요 (${worlds[e.world]})`,'bug-state':e=>`${people[e.account]} 님 신고의 상태를 바꿨어요`,
 kick:e=>`${people[e.account]} 님 접속을 끊었어요`,unlock:e=>`${people[e.account]} 님 로그인 잠금을 풀었어요`}
const logGroups={'':['모든 기록',[]],bug:['버그 신고',['bug','bug-state']],enter:['입장',['enter']],fail:['입장 실패',['denied','admin-denied']],error:['오류',['error','backup-failed']],manage:['관리',['admin-login','backup','restore','edit','reset','undo','kick','unlock']]}
const logTone=kind=>['error','backup-failed'].includes(kind)?['오류','bad']:['denied','admin-denied'].includes(kind)?['실패','warn']:kind==='enter'?['입장','good']:kind==='bug'?['신고','warn']:['관리','']
// What each table is, in plain words, and what its columns are called.
const shelfWords={docs:['저장','지금 저장된 모든 것이에요. 사람 이름이 있는 줄은 열어서 고칠 수 있어요.'],changes:['고친 기록','관리실에서 저장을 고치기 직전 모습이에요. 최근 60개까지 되돌릴 수 있어요.'],sessions:['접속','사람마다 마지막으로 들어온 곳이에요.'],members:['월드 자리','누가 어느 월드에 자리가 있는지예요.'],attempts:['로그인 시도','10분 안에 20번 틀리면 잠겨요. 여기서 풀 수 있어요.'],
 photos:['사진첩','언제 어디서 찍었는지만 보여요. 사진과 글은 보이지 않아요.'],history:['날짜별 저장','저장마다 그날 처음 바뀌기 전 모습을 일주일 동안 남겨요.'],presence:['접속 신호','게임이 켜져 있으면 20초마다 신호가 와요.'],errors:['오류 모음','같은 오류는 한 줄로 모여요.'],events:['로그 원본','로그 화면에 나오는 기록이에요.'],backups:['백업 목록','백업 화면에서 내려받거나 되돌릴 수 있어요.'],old:['옛 섬 저장','월드를 나누기 전의 저장이에요. 볼 수만 있어요.']}
const columnWords={id:'이름',doc:'이름',day:'날짜',revision:'저장 횟수',bytes:'크기',at:'시각',world:'월드',seat:'자리',account:'사람',login:'아이디',tries:'틀린 횟수',place:'어디서',hung:'사진관에 검',home:'집에 검',device:'기기',source:'난 곳',message:'내용',build:'버전',times:'횟수',resolved_at:'확인한 때',kind:'종류',detail:'자세히',docs:'문서 수',what:'한 일'}
const partWords={gifts:'선물통',presents:'숨은 선물','mail-0':'편지함 1','mail-1':'편지함 2',cards:'카드놀이',hunt:'몬스터'}
const saveWords={home:'집과 가방',miles:'마일',wood:'나무',worms:'지렁이',caught:'잡은 물고기 수',harvested:'거둔 작물 수',axe:'도끼 있음',can:'물뿌리개 있음',built:'집 지음',rest:'쉰 횟수',stock:'작물',seeds:'씨앗',fruit:'과일',plots:'밭',freePlots:'넓은 밭',decor:'꾸미기 소품',build:'지은 것',garage:'탈것',bait:'미끼',forage:'채집',insects:'곤충',mine:'광산',orchard:'과수원',furniture:'가구',fish:'물고기 도감',wardrobe:'옷장',owned:'가진 것',wearing:'입은 옷',tool:'손에 든 도구',spot:'서 있는 곳',looks:'집 모양',quests:'부탁',daily:'오늘 할 일',petOutfits:'펫 옷',boksul:'복슬이 옷',gifts:'받은 선물',receipts:'처리한 기록',count:'가진 수',total:'모두',best:'최고 기록',levels:'집 단계',badges:'배지',yard:'마당',version:'저장 형식',role:'역할'}
const quickFields=['miles','wood','worms','caught','harvested','axe','can'].map(k=>['home',k])
const docName=id=>{const [kind,world,name]=String(id).split('/');return kind==='e'?`${worlds[world]??world} · ${people[name]??name}`:kind==='w'?`${worlds[world]??world} · ${partWords[name]??name}`:id==='slot-0'?'옛 섬 첫째 칸':id==='slot-1'?'옛 섬 둘째 칸':String(id)}
const day=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'})
const at=value=>day.format(new Date(value))
function ago(value,now){
 const minutes=Math.max(0,Math.floor((now-new Date(value))/60000))
 return minutes<1?'방금':minutes<60?minutes+'분 전':minutes<1440?Math.floor(minutes/60)+'시간 전':Math.floor(minutes/1440)+'일 전'
}
const lasting=(value,now)=>ago(value,now).replace(' 전','째')
const size=bytes=>bytes<1048576?Math.max(1,Math.round(bytes/1024))+'KB':(bytes/1048576).toFixed(1)+'MB'
// Supabase's free plan holds 500 MB.
const room=500*1048576
