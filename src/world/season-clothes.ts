import type {Outfit} from './player-clothes.ts'

export const seasons=['봄','여름','가을','겨울'] as const
// Twenty-five sets a season, from everyday wear to the finest needlework.
export const gradeSizes=[6,6,6,4,3] as const
export const gradeNames=['편한 옷','나들이옷','멋낸 옷','특별한 옷','작품'] as const

// id | name | note | cloth,trim,accent,second | hat | clothes
// A pattern is a base cut followed by what is sewn on: `where.motif:thread`.
const spring=`
sprout|새싹 티셔츠|머리 위 떡잎이 오늘도 쑥쑥 자라는 중!|8cc56b,fff6d6,3f8f4e,ffd45e|cap sprout:a|tee chest.leaf:a stripes:t
dandelion|민들레 가디건|후 불면 어디까지 날아갈까?|ffd45e,fff8e2,7fae55,ffffff|beret pom:t ring.dot:t|cardigan all.dot:t pockets:a
clover|네잎클로버 멜빵|주머니에 행운을 하나 넣어 뒀어.|5fae6b,fff3cf,2f7d4c,ffd45e|bucket front.clover:a|overall chest.clover:a
ladybug|무당벌레 점퍼|등에 점이 몇 개인지 세어 볼래?|e2483d,3a2d35,3a2d35,fff3e0|hood feelers:t all.dot:t|jacket all.dot:t zip:t
strawmilk|딸기우유 후드|한 모금 마신 것처럼 달콤한 분홍색.|ffb3c4,fff7ef,e2455c,5a9b57|hood bunny:a|hoodie chest.heart:a
picnic|체크 소풍옷|도시락은 챙겼고, 이제 돗자리만 있으면 돼.|7cb7e0,fffaf0,f4895f,ffd45e|boater band:a|apron checks:t
tulip|튤립 원피스|치맛자락이 꽃봉오리처럼 동그랗게 모여.|f46f7f,ffe3dc,4f9d59,ffd45e|bonnet side.tulip:c|dress petals:c belt:a
bee|꿀 따는 양봉복|꿀벌 친구들이 놀라지 않게 살금살금.|fff0c2,e2a93a,6b4a2f,ffffff|helmet veil:t band:a|overall chest.hex:a gloves:t
kite|방패연 나들이|바람이 좋은 날엔 저고리 끈도 연처럼 날아.|fdf3df,e25b4a,3c78b8,ffd45e|headband side.kite:a tails:t|robe hem.diamond:t sash:a
peachy|복숭아 니트|솜털까지 보송보송 짜 넣었어.|ffb69a,fff0dc,f07a75,69a75b|beanie top.leaf:b front.peach:a|knit chest.peach:a
mint|민트 우체부|봄 소식이 도착했습니다, 띵동!|74cdb7,fffbee,e96d5c,ffd45e|cap front.letter:t band:a|jacket bag:a buttons:b
sparrow|참새 조끼|짹짹, 아침 산책은 내가 일등!|a8744f,ffe9c8,6b4632,f5b95a|cap beak:b crestfeather:a|vest feathers:a buttons:b
butterfly|나비 정원 원피스|살금살금 걸으면 진짜 나비인 줄 알아.|a78be8,fdf3ff,ffb04f,6fd0d6|headband side.butterfly:a feelers:c|dress butterfly:b hem.flower:t
wisteria|등꽃 저고리|보랏빛 꽃송이가 옷고름을 따라 흘러내려.|b79be6,fffaff,8067c4,7fb56f|jokduri tassels:a|hanbok hem.drop:a vine:b
gardener|온실 정원사|가위와 물뿌리개, 준비 끝!|6f9f6b,ffeccb,b9734a,ffd45e|straw band:a side.flower:b|apron tools:a pockets:a hem.leaf:t
rabbit|봄토끼 코트|깡충 뛸 때마다 꼬리가 흔들려.|fff1e6,f2a7b5,d9707f,93c47d|bonnet bunny:t ruffle:t|coat bunnytail:t bow:a
macaron|마카롱 티파티|한 입 크기 단추가 조르르 달렸어.|f7b6d2,c8eee0,fff6da,d88ac0|puff top.macaron:t lace:b|tiered hem.dot:t bow:a
nightingale|꾀꼬리 연주복|깃을 여미고, 자, 첫 음부터.|f3cf4c,3b4a5c,fff7dd,d9873b|top band:a side.feather:c|tail chest.note:a buttons:a
cherry|벚꽃 한복|꽃잎 백 장을 한 땀씩 겹쳐 지은 치마야.|ffc2d4,fffafa,e4678a,8fc08a|jokduri ring.flower:a tassels:t|hanbok petals:t hem.flower:a norigae:b
fairy|숲요정 날개옷|이슬이 마르기 전에만 날 수 있대.|a9dc9b,f4ffe6,f29ac2,8ee6e0|leafcrown side.flower:a pearls:t|tutu fairy:b petals:t vine:a
peacock|공작 축제복|깃을 펼치면 정원이 조용해져.|1f8f8a,f2d27a,3a5bb5,8fe0c0|turban crestfeather:a front.gem:b|dopo peacock:a braid:t hem.drop:b
teaset|봄날의 찻자리 드레스|레이스 사이로 홍차 향이 배어 있어.|fbe9ef,8fb7a8,e58ea5,e9c46a|sun side.rose:a lace:t band:t|gown lace:t hem.rose:a backbow:t ruff:t
dawn|새벽꽃 여왕|봄이 제일 먼저 인사하러 오는 사람.|ffd9e4,f4cf73,d86f9d,9fd6b0|tiara ring.rose:a points:t gems:b|gown train:a petals:c hem.rose:a gems:t vine:b
dragonfan|봄바람 무용복|긴 소맷바람에 꽃잎이 따라와.|f58fa9,fff4d8,5fb7a5,f2c04e|hairpin fan:t side.peony:c tassels:b|hanbok ribbons:a braid:b hem.peony:c norigae:a
spirit|만발한 정원 정령|이 옷이 지나간 자리엔 꽃이 핀대.|7fc48a,fff0b8,ff9dbb,b79be6|leafcrown antler:t ring.flower:a side.butterfly:b|dopo butterfly:b vine:t hem.flower:a pearls:t leaves:c`
const summer=`
sunny|햇살 민소매|선크림 바르고 바로 출발!|ffcf4a,ffffff,f4893c,4aa9d8|visor front.sun:a|tee chest.sun:a hemband:t
marine|바다 줄무늬|바람 부는 갑판이 제일 좋아.|f7fbff,2f5f9e,e4534b,ffd45e|sailor pom:a|tee stripes:t chest.anchor:t
lemon|레모네이드|새콤해서 눈이 번쩍!|ffe867,fffef0,6fb34d,f7b731|bucket side.lemon:t|overall chest.lemon:t
hawaiian|야자수 셔츠|단추 두 개쯤은 풀어야 여름이지.|2fa79b,ffe9b8,ff7f5c,2f7d4c|straw side.flower:a|jacket all.flower:a collar:t
pool|튜브 물놀이|오리 튜브는 절대 못 빌려줘.|5cc7ea,fff7e0,ffd23f,f08a3c|swimcap goggles:a|tee ring:a stripes:t
frog|연못 개구리|개굴! 연잎 우산도 준비했어.|7ac74f,f4ffd0,3f8a3c,ffb3c4|lilypad side.lotus:b|hoodie belly:t
icepop|아이스바 티셔츠|녹기 전에 얼른 먹자.|ff8fb0,fff5e6,7fd6ee,b98a5a|scoop drip:a stick:b|tee drip:a chest.popsicle:a
conch|소라 줍는 날|귀에 대면 파도 소리가 나.|f6c9a8,fff8ec,e88a72,6fb9c9|straw side.shell:a band:b|poncho hem.shell:a
goldfish|금붕어 유카타|건져 올린 금붕어가 소매에서 헤엄쳐.|f3f9ff,e8533f,3b6fb0,ffc94d|headband side.fish:t tails:t|robe all.fish:t backbow:t
sunflower|해바라기 원피스|해가 움직이면 나도 따라 돌아.|ffc933,7a4a2b,4f9b4c,fff3c4|petalhat dotsface:t|dress hem.sunflower:b collar:a
camper|여름 캠핑|모닥불에 마시멜로 구울 사람?|8a9a5b,f1dfb5,d9683c,5b4630|bucket band:t side.feather:a|vest pockets:t pack:a neckerchief:a
diver|산호 잠수부|숨 크게 들이쉬고, 하나, 둘, 셋!|22586f,ff9a4d,8fe6e0,f6d86b|swimcap goggles:b snorkel:t|wetsuit tanks:b zip:t
parrot|앵무새 카니발|흥이 나면 어깨부터 들썩여.|e8432f,ffcf3f,2f9bd6,3fae5a|turban crestfeather:a ring.feather:t|tutu feathers:a hem.feather:t beads:b
lotus|연꽃 등불옷|물 위에 뜬 등불처럼 은은해.|f9b4c6,fff9e8,58a77c,ffd977|petalhat pearls:t|robe petals:c sash:a lights:b
pirate|꼬마 해적|보물 지도는 거꾸로 봐도 보물 지도야.|2e3f5c,f1e4c3,c93a3a,e9bd4a|tricorn front.skull:t side.feather:a|coat belt:b stripes:t braid:b
pineapple|파인애플 파티|껍질은 까칠해도 속은 달콤해.|ffc83d,b97b22,3f9150,fff1b8|pineapple leaftop:a|puffdress quilt:t leaves:a
mermaid|인어의 나들이|비늘 하나하나가 햇빛에 반짝여.|56c7bd,e6fff6,b48be0,ffd98a|headband ring.shell:b pearls:t|mermaid scales:c hem.wave:a pearls:t
firework|불꽃놀이 유카타|펑! 하고 터지면 옷도 같이 빛나.|28336b,ffd45e,ff6f91,7fe0ef|fanband side.burst:a tassels:t|robe all.burst:a backbow:a sash:t
aurorajelly|해파리 드레스|달빛 바다에선 치맛자락이 둥둥 떠.|a9c8ff,f6f0ff,e59be8,8ff0e6|jelly tentacles:a pearls:b|tiered tentacles:a lights:b hem.drop:b
pharaoh|사막 별 예복|모래바람도 이 앞에선 길을 비켜.|fdf6e3,e4b23c,1f7fa8,c8453b|nemes front.scarab:b|robe collarbib:a sash:t hem.triangle:t gems:b
phoenix|노을 불새옷|지는 해를 등에 업고 날아올라.|f2542d,ffc145,b3263a,ffe9a8|crest flames:t front.gem:t|suit angel:t flames:t braid:t
galaxy|여름 은하수|칠월 밤하늘을 한 폭 잘라 왔어.|2a2f6e,cfd9ff,f3d774,9a7be0|tiara front.moon:a ring.star:a pearls:t|gown train:b all.star:a hem.moon:a sash:t
seaking|바다 임금님|파도에게 이리 오라 하면 정말 와.|16607a,f0cf73,5fd8cc,f58f78|crown points:t ring.shell:b gems:a|cape train:a scales:a hem.wave:t braid:t gems:b
coralqueen|산호 궁전 드레스|깊은 바다에서 백 년 자란 산호로 수놓았어.|ff8e86,fff2e2,57c6c9,f3cf73|tiara coral:c pearls:t side.shell:b|gown scales:t coral:c hem.shell:b pearls:t backbow:a
sungod|한여름 태양신|이 옷을 입은 날엔 비가 온 적이 없대.|ffb627,fff4c9,e8562a,3fa7a0|sunburst front.sun:a gems:b|cape angel:t hem.sun:a collarbib:a braid:a gems:b tassels:t`
const autumn=`
chestnut|알밤 티셔츠|따가운 껍질은 벗겨 두고 왔어.|a0623a,ffe6bf,6e3f27,e9a94f|nut stem:a|tee chest.chestnut:a hemband:t
persimmon|홍시 멜빵|말랑해질 때까지 조금만 기다려.|f2803a,fff0d6,5c8a3f,8a4a2b|beanie calyx:a|overall pockets:t chest.persimmon:c
library|독서의 계절|책갈피 대신 단풍잎을 끼워 뒀어.|6f7f9e,fbf0dc,b5533c,e2b65a|beret side.book:a|cardigan argyle:t buttons:b
harvest|햅쌀 농부|올해 첫 밥은 다 같이 먹자.|d9b45c,fff7dd,6e8b4a,9a5f34|straw stalks:b band:a|vest wheat:t belt:b
hedgehog|고슴도치 후드|안아 줄 땐 살살, 알겠지?|8c6248,f8dfba,5a3c2d,d9534a|hood spikes:a side.apple:b|hoodie spikes:a belly:t
corduroy|골덴 재킷|손을 쏙 넣으면 군고구마가 있어.|b5743c,f6e3c0,5d6b45,f0c063|cap ribs:t|jacket ribs:t fleece:t pockets:a
mushroom|송이버섯 원피스|비 온 다음 날 숲에 가면 만날 수 있어.|c9453a,fff4e3,8c6a4a,f7c9b0|mushroom spots:t|dress frill:t all.dot:t
fox|여우 망토|꼬리가 폭신해서 베개로도 쓸 수 있어.|e07b39,fff3e2,5a3526,f2c166|hood fox:t|cape foxtail:t clasp:b
maple|단풍 스카프 코트|바스락 소리가 나는 길로만 걸을래.|b8452f,ffe2b5,e99a35,6b3b2a|beret side.maple:a|coat scarf:a hem.maple:a
scarecrow|허수아비 누빔옷|참새야, 오늘은 나랑 놀자.|7d8c4f,f2d48d,c8643b,5f7fa3|floppy patch:a stalks:t|overall patches:a stalks:t rope:t
baker|단팥빵 제빵사|새벽 네 시, 첫 빵이 나왔습니다.|fff3dd,b9753f,d2554a,8a5a35|chef band:a|apron buttons:t chest.bread:t neckerchief:a
owl|부엉이 박사|밤에 더 똑똑해지는 옷이야.|7a5c49,f3dfbb,e6a23c,3f3a4a|mortar owl:t tassels:a|cape feathers:t chest.owl:t clasp:a
moonrabbit|달토끼 한복|계수나무 아래에서 콩덕콩덕.|40507f,fff7dc,f2c95c,f3a7b0|jokduri bunny:t front.moon:a|hanbok all.star:t chest.moon:a norigae:b
minstrel|유랑 악단|탬버린 소리가 들리면 우리가 온 거야.|8e3f6b,f4c45a,3c8f86,e9724c|bandana coins:t side.rose:b|tiered coins:t vest:a sash:b
raven|까마귀 신사|반짝이는 건 뭐든 다 모아.|34323f,8c8aa5,d9a93e,6a4a7c|top side.feather:t band:a front.gem:a|tail feathers:t chain:a buttons:a
apple|사과 과수원 드레스|한 바구니 가득, 제일 빨간 걸로.|c8323a,fff0dc,5a9147,7a4a2e|sun ring.apple:c band:a|dress hem.apple:c lace:t belt:a
hunter|숲길 활잡이|발소리는 낙엽보다 작게.|4d6b43,d8b06a,8c5a36,c9483a|robin side.feather:b band:a|vest quiver:a belt:a leaves:t collar:a
masquerade|가면무도회|오늘 밤만큼은 이름을 묻지 않기로 해.|5a2f63,f0c766,c2476d,2f2a45|tricorn mask:t side.feather:a|tail ruff:t braid:t diamonds:a
chrysanthemum|국화 예복|서리가 내려도 지지 않는 꽃이야.|f2c23e,fff8df,b84b33,57784a|gat beads:a side.mum:c|dopo hem.mum:a vine:b norigae:a
deerking|사슴왕의 망토|뿔 끝마다 가을이 하나씩 걸려 있어.|7b4b32,f0d9a8,c9622f,8a9a4d|leafcrown antler:a ring.maple:a|cape fleece:t hem.maple:a clasp:b vine:b train:c
halloweenqueen|호박마차 드레스|열두 시가 지나도 풀리지 않는 마법이야.|f07f2c,3b2747,8a4fa3,ffd45e|tiara pumpkin:c side.bat:t gems:a|gown pumpkin:c lace:t hem.star:b backbow:a
hwacheon|가을밤 등불 행차|등불 백 개가 뒤를 따라와.|26345a,e9b84d,cf4a3c,f6e7c3|gat tassels:a lights:b side.feather:b|dopo lights:t braid:t hem.cloud:b norigae:a cape:a
goldenleaf|은행잎 황금 드레스|은행잎 천 장에 금실을 둘렀어.|f5c431,fffbe6,b98423,7fae6a|tiara ring.ginkgo:c points:a pearls:t|gown leaves:c hem.ginkgo:a train:c gems:b lace:t
harvestmoon|한가위 보름달|달이 가장 둥근 날에만 완성되는 자수야.|35406f,f7e2a0,d9534f,fff8e4|hairpin fan:a front.moon:t ring.flower:b tassels:t|hanbok moonback:t all.star:t hem.cloud:b braid:t norigae:a ribbons:a
forestking|깊은 숲의 왕|나무들이 잎을 모아 지어 준 옷이야.|4b6a3d,e8c56a,b5512c,8c5c36|crown antler:b points:t ring.leaf:c gems:a|cape leaves:a train:c vine:t fleece:b hem.leaf:t braid:t gems:a`
const winter=`
mitten|벙어리장갑 니트|잃어버리지 않게 끈으로 이어 놨어.|6aa5d6,fff8ee,e25a5a,ffd45e|beanie pom:t|knit mittens:a
tangerine|귤 까먹는 날|이불 속에서 까먹는 귤이 제일 맛있어.|ff9d3c,fff4e0,5da04f,e2643a|beanie top.leaf:a dimples:t|hoodie chest.orange:t
snowman|눈사람 티셔츠|당근 코는 저녁 반찬으로 쓰면 안 돼!|f7fbff,5a7fae,ee7f3a,2f3440|top carrot:a|tee coal:b scarf:t
cocoa|코코아 잠옷|마시멜로는 세 개, 휘핑크림 듬뿍.|8d5a43,fff1dc,e98f8f,d9b48a|night pom:t|cardigan all.dot:t chest.mug:t
penguin|펭귄 점퍼|뒤뚱뒤뚱 걸어야 안 미끄러져.|34435e,ffffff,f7a531,7fc4e8|hood beak:a eyes:t|puffer belly:t
earmuff|털귀마개 코트|귀가 따뜻하면 온몸이 따뜻해.|e99aa9,fff7f0,b8536b,8fb7d9|headband muffs:t|coat fur:t buttons:a
snowflake|눈결정 스웨터|똑같이 생긴 눈송이는 하나도 없대.|3f6fb5,f4fbff,a7dcf5,e25a5a|beanie ring.snow:t pom:t|knit isle:t hem.snow:t
bear|북극곰 외투|껴안으면 겨울잠이 솔솔 와.|f4f1ea,c9b9a6,6b7f94,f2a7b5|hood bear:t|puffer fur:c belly:t beartail:c
gingerbread|진저브레드|한 입 베어 물면 안 돼, 약속!|b97440,fffaf0,e2484f,5aa568|cookiecap icing:t side.candy:a|dress icing:t chest.gumdrop:a
skater|피겨 연습복|한 바퀴, 두 바퀴, 세 바퀴!|9b8fe0,f6f3ff,f0a6d2,cfe9ff|headband muffs:a side.snow:t|tutu zip:t fur:t
candycane|지팡이사탕|빙글빙글 줄무늬를 따라가면 끝이 없어.|e33d4b,ffffff,4fa968,ffd45e|night spiral:t pom:t|jacket spiral:t bow:a
lodge|산장지기|장작은 넉넉하고 문은 늘 열려 있어.|a63a34,f1dfc2,4c3b36,8a9a5b|ushanka fleece:t|vest checks:a fleece:t belt:a
nutcracker|호두까기 병정|태엽을 감으면 밤새 행진해.|c83243,ffd45e,274a7a,ffffff|busby plume:b braid:t|jacket braid:t epaulets:t belt:b buttons:t
frostfairy|서리꽃 요정|숨을 불면 창문에 꽃이 피어나.|bfe6f7,ffffff,8bb8ee,e8c8f4|tiara icicles:a side.snow:t|tutu fairy:a hem.snow:t icicles:t
sleigh|썰매 여행자|방울 소리가 들리면 창밖을 봐.|2f7a62,fff4e2,c9403f,e9bd4a|ushanka bells:b band:a|coat fur:t belt:a bells:b
plum|설중매 두루마기|눈 속에서 먼저 피는 꽃이 있어.|fbf3f4,b8475f,6b3a45,8aa77c|ayam ring.plum:t tassels:t|robe branch:a hem.plum:t fur:c
reindeer|루돌프 썰매단|안개 낀 밤엔 내 코가 길잡이야.|9a6240,fff0dc,d63d3d,5a9a62|ushanka antler:t rednose:a|poncho isle:t bells:b fringe:t
wizard|눈보라 마법사|지팡이를 두드리면 첫눈이 내려.|3c4a94,dff1ff,8fd8f2,f2d472|wizard ring.star:b fur:t|cape hem.star:b fur:t clasp:b all.snow:t
snowqueen|얼음성 드레스|걸을 때마다 얼음 종이 울려.|a8daf5,ffffff,6fa4e8,d9c6f7|tiara icicles:t gems:a pearls:t|gown icicles:t train:t hem.snow:a gems:a
hearth|벽난로 임금님|난로 앞 제일 따뜻한 자리는 내 거야.|9e2b3c,fff6e6,e8b94a,3f5a4a|crown fur:t points:a gems:b|cape fur:t spots:b clasp:a braid:a
aurora|오로라 무도회|북쪽 하늘을 허리에 둘렀어.|2c3a78,9ff0cf,d59af2,7fd4f5|tiara halo:t ring.star:t gems:b|gown auroras:t all.star:t hem.drop:a backbow:a
seollal|설날 금박 한복|복 많이 받아, 올해도 내년에도!|d63a4a,f4cf6c,2f6f73,fff6e4|ayam gems:t tassels:a ring.plum:b|hanbok goldleaf:t hem.cloud:t braid:t norigae:a fur:b
starwinter|별을 낚는 밤|별자리마다 단추를 하나씩 달았어.|1f2a5a,e9efff,f3d774,7fb8f0|wizard front.moon:a ring.star:a lights:t|suit all.star:a lights:t cape:b sash:t
swan|겨울 백조|얼어붙은 호수 위, 발자국 하나 없이.|ffffff,dbe9fb,f0b94a,a9c6ef|tiara swan:c pearls:t side.feather:c|tutu angel:c feathers:t hem.feather:c pearls:b gems:a
snowdragon|설산의 용|비늘마다 백 년 묵은 눈이 내려앉았어.|dcecf9,7fb4e6,4a6fc0,f2d27a|crest horns:b icicles:t front.gem:a|dopo scales:t dragontail:c angel:t braid:b hem.cloud:t gems:a`

const letters=['c','t','a','b'] as const
export type Threads=Record<(typeof letters)[number],number>
export type Stitch={op:string,motif?:string,thread:number}
export type Cutting={hat:Stitch[],coat:Stitch[]}
const lines=[spring,summer,autumn,winter].map(s=>s.trim().split('\n').map(l=>l.split('|')))

// Dearer cloth takes longer to earn: simple sets cost miles or a small basket
// of crops in turn, and the three finest of a season ask for both.
const fares=[[120,20],[320,30],[800,50],[1800,130],[3600,500]] as const
const loads=[[1,3],[3,9],[7,22],[14,48],[20,60]] as const
function cost(season:number,n:number,grade:number,rank:number):Pick<Outfit,'miles'|'wood'|'stock'>{
 const [base,step]=fares[grade]!,[wood,crop]=loads[grade]!,both=grade===4
 const buy=both||(n+season)%2===0,stock=[0,0,0,0]
 if(!buy||both){
  // Two or three crops, weighted towards what that season's kitchen is full of.
  const shares=grade>1?[.45,.35,.2]:[.6,.4],load=crop+rank*Math.round(crop*.05)
  shares.forEach((part,i)=>stock[(season+i+(n>>1))%4]!+=Math.max(1,Math.round(load*part)))
 }
 return {miles:buy?base+step*rank:0,wood:!buy||both?wood+(rank>>1):0,stock}
}
function sew(raw:string,thread:Threads):Stitch[]{
 return raw.split(' ').map((token,i)=>{
  const [work,dye=i?'a':'c']=token.split(':'),[op,motif]=work!.split('.')
  return {op:op!,...(motif?{motif}:{}),thread:thread[dye as keyof Threads]}
 })
}
export type SeasonOutfit=Outfit&{season:number,grade:number,accent:number,second:number,hat:string,coat:string}
export const seasonClothes:readonly SeasonOutfit[]=lines.flatMap((list,season)=>{
 let grade=0,start=0
 return list.map(([id,name,note,dyes,hat,coat],n)=>{
  if(n-start>=gradeSizes[grade]!){start=n;grade++}
  const [color,trim,accent,second]=dyes!.split(',').map(v=>parseInt(v,16)) as [number,number,number,number]
  return {id:id!,name:name!,note:note!,color,trim,accent,second,hat:hat!,coat:coat!,season,grade,...cost(season,n,grade,n-start)}
 })
})
// Paid for in rubies alone. Season 4 is the ruby rail beside the four seasons.
export const rubyClothes:readonly SeasonOutfit[]=[
 {id:'rubyrose',name:'루비 장미 드레스',note:'걸을 때마다 장미 치마가 살랑, 루비가 빙글빙글 따라와.',color:0xd62a4c,trim:0xffe3e6,accent:0x9c1535,second:0xf0bd45,hat:'tiara gems:a pearls:t side.rose:c',coat:'gown lace:t hem.rose:c gems:b backbow:a',season:4,grade:4,miles:0,wood:0,stock:[0,0,0,0],ruby:10}
]
export const seasonOf=(month:number)=>Math.floor(((month+9)%12)/3)
export function cutting(o:SeasonOutfit):Cutting{
 const thread={c:o.color,t:o.trim,a:o.accent,b:o.second}
 return {hat:sew(o.hat,thread),coat:sew(o.coat,thread)}
}
