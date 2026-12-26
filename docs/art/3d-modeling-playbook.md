# 코드로 만드는 고품질 3D 모델링: 실제 작업 순서

꾸익섬의 캐릭터, 펫, 건물, 등대, 바다를 만들 때 실제로 밟은 순서를 어느 AI나 따라 할 수 있게 정리한 문서다. 3D 프로그램 없이 **three.js 코드만으로** 모양을 만들고, **렌더링한 사진을 직접 보면서** 고친다.

**쓰는 법:** 이 파일을 통째로 AI에게 주고 맨 아래 [주문서](#10-복사해서-쓰는-주문서)를 채워 보낸다. AI가 코드를 실행하고 **이미지를 볼 수 있어야** 제 품질이 나온다. 볼 수 없는 AI라면 사람이 캡처를 찍어 다시 보여 줘야 한다.

---

## 0. 품질을 가르는 다섯 가지

1. **안 보고 끝내지 않는다.** 코드를 쓰면 반드시 렌더링해서 눈으로 본다. 첫 결과는 거의 항상 어딘가 틀려 있다.
2. **큰 것부터 작은 것으로.** 실루엣 → 구조 → 표면 → 생활감. 실루엣이 틀린 채로 디테일을 올리지 않는다.
3. **기본 도형을 그대로 두지 않는다.** 생물은 녹여 붙이고, 건물은 널과 돌을 한 장씩 쌓고, 모서리는 모두 깎는다.
4. **모든 부품에 이유가 있다.** 기둥은 주춧돌에 서고, 보는 까치발이 받치고, 등은 줄에 매달린다. 떠 있는 것이 없다.
5. **규칙적인 불규칙.** 조각마다 밝기, 크기, 각도를 조금씩 바꾸되 시드 난수로 정해 매번 같은 결과가 나오게 한다.

## 1. 전체 순서

| 단계 | 하는 일 | 다음으로 넘어가는 조건 |
|---|---|---|
| ① 관찰 | 원화를 보고 특징을 글과 숫자로 적는다 | "이게 없으면 그 캐릭터가 아니다" 3~5개를 적었다 |
| ② 설계 | 크기, 원점, 방향, 부품, 재질, 색을 정한다 | 움직일 부품과 고정된 부품이 나뉘었다 |
| ③ 실루엣 | 큰 덩어리만 만들고 검은 그림자로 본다 | 그림자만 봐도 무엇인지 안다 |
| ④ 구조 | 이음새, 지지대, 접지를 만들고 무채색으로 본다 | 뜬 것, 뚫린 것, 받침 없는 것이 없다 |
| ⑤ 표면 | 색, 무늬, 거칠기, 얼굴을 입힌다 | 원화 옆에 두고 봐도 닮았다 |
| ⑥ 생활감 | 꽃, 등, 손잡이, 흔적을 얹는다 | 시선이 머무는 곳과 쉬는 곳이 나뉜다 |
| ⑦ 빛 | 해, 하늘빛, 뒷빛, 그림자, 밤 | 낮과 밤에 모두 읽힌다 |
| ⑧ 움직임 | 숨, 눈 깜빡임, 걸음, 흔들림 | 가만히 있어도 살아 있다 |
| ⑨ 검수 | 4방향 사진과 실제 화면을 보고 고친다 | 고칠 점을 더 못 찾는다(보통 2~3바퀴) |
| ⑩ 최적화 | 한 덩어리로 굽고 수치를 잰다 | 겉모습은 같고 드로우콜이 적다 |

③, ④, ⑤가 끝날 때마다 사진을 찍는다. 마지막에 한 번만 찍지 않는다.

## 2. ① 관찰: 그림을 숫자로 바꾸기

"귀여운 곰"처럼 뭉뚱그리지 않는다. 그림을 보고 아래를 적는다.

- **비례:** 머리와 몸의 비, 머리의 가로세로 비, 눈 높이, 눈 사이 거리, 다리 길이
- **특징 3~5개:** 예) 한쪽 귀만 보임, 가운데 가르마, 볼 옆으로 내려온 한 가닥, 지퍼를 끝까지 올린 집업
- **비대칭:** 기울어진 고개, 한쪽만 올라간 입꼬리, 한쪽으로 넘긴 머리. 닮음은 대개 여기서 나온다.
- **색:** 밑색, 그늘색, 밝은색, 포인트색을 `0xRRGGBB`로 적는다.
- **안 보이는 면:** 옆과 뒤가 어떨지 정하고, 추측이라고 표시한다.

**얼굴은 원화의 픽셀 좌표를 그대로 옮긴다.** 눈대중으로 다시 그리는 것보다 훨씬 닮는다. 그림에서 얼굴 중심 `cx, cy`, 배율 `k`, 기울기 `turn`을 재고, 512×512 캔버스에 같은 좌표로 눈, 입, 볼을 그려 얼굴 텍스처로 쓴다.

```text
p.translate(256,256); p.scale(k,k); p.rotate(turn); p.translate(-cx,-cy)
// 이 뒤로는 원화에서 읽은 픽셀 좌표를 그대로 쓴다
p.stroke(new Path2D('M560 430Q592 414 642 411'))   // 눈썹
p.ellipse(620,492, 38,34, -.15, 0,7); p.fill()     // 눈동자
```

표정은 `뜬 눈 / 감은 눈 / 말하는 입` 세 장을 만들어 바꿔 끼운다.

## 3. ② 설계: 만들기 전에 정할 것

- **단위와 축:** 1 = 1미터, Y가 위, +Z가 앞. 바닥에 놓는 물체의 원점은 **바닥 중심(y=0)**.
- **기준 크기:** 캐릭터 키, 문 높이, 난간 높이를 먼저 정하고 나머지를 맞춘다.
- **부품 나누기:** 따로 움직일 것(머리, 눈, 팔, 발, 꼬리)만 별도 그룹으로 두고 **관절 자리를 원점**으로 삼는다. 움직이지 않는 것은 모두 한 메시로 합친다.
- **재질은 적게:** 정점 색을 쓰면 색이 100개여도 재질은 하나로 끝난다.

| 재질 | 거칠기(roughness) |
|---|---|
| 털, 천 | 0.85~0.98 |
| 돌 | 0.80~0.95 |
| 나무 | 0.65~0.85 |
| 금속 | 0.25~0.45 |
| 눈동자, 유약, 젖은 것 | 0.2 안팎 |

- **색:** 큰 면은 채도를 낮추고 포인트만 진하게 쓴다. 검정은 `#000`이 아니라 `0x2c2024`처럼, 흰색은 `0xfff8ec`처럼 살짝 따뜻하게 쓴다. 한 재료에 비슷한 색 3~4개를 준비해 섞는다.

## 4. ③~⑤ 만들기: 물체에 맞는 방법 고르기

| 만들 것 | 방법 | 도구 |
|---|---|---|
| 동물, 캐릭터 몸, 말랑한 것 | 공과 팔다리를 **녹여 붙여** 한 번에 피부를 씌운다 | `soft.js` |
| 옷, 무늬, 볼터치 | 몸을 살짝 **부풀린 뒤 영역만 잘라** 쓴다 | `patch` |
| 집, 다리, 가구 | 널, 돌, 기와를 **한 장씩** 놓고 굽는다 | `kit.js` |
| 탑, 화분, 등, 양동이 | 옆모습 선을 그려 **돌린다** | `lathe` |
| 난간, 손잡이, 넝쿨, 밧줄 | 점 몇 개를 지나는 **곡선 관** | `tube` |
| 긴 머리 | 뒤를 덮는 큰 덩어리 + **가닥 10여 개**를 S자로 | `tube`(끝은 가늘게) |
| 하늘, 물결, 빛줄기 | 셰이더 | 6장 |

### 말랑한 생물의 순서

1. **머리:** 두개골 + 양쪽 볼 + 주둥이를 `melt(.17, …)`로 섞는다. 귀는 더 작은 값(.08)으로 붙여 경계를 조금 남긴다.
2. **몸:** 아래가 넓은 서양배 모양. 공 두 개면 된다.
3. **팔다리:** 짧고 통통하게. 끝에 공을 하나 녹여 손발을 만든다.
4. **무늬:** 주둥이, 배, 귀 안쪽을 `patch`로 몸 위 .01에 얹는다.
5. **코, 입, 눈:** 깊이(z)를 눈대중하지 않고 `front()`로 **표면을 찾아서** 놓는다.
6. **눈:** 거칠기 .22의 반짝이는 재질로 따로 만든다. 큰 하이라이트와 작은 하이라이트를 **두 눈의 같은 쪽**에 둔다. 좌우 대칭으로 두면 사시처럼 보인다.
7. **털색:** 단색으로 두지 않고 밝은 색을 위치에 따라 살짝 섞는다.

귀여움은 비례에서 나온다. 머리가 키의 절반쯤, 눈은 머리 중간이나 그 아래, 눈 사이는 넓게, 팔다리는 짧게 한다.

### 건물의 순서

1. **받침부터 위로:** 바닥돌 → 주춧돌 → 기둥 → 까치발 → 보 → 지붕.
2. **벽은 한 판이 아니다.** 어두운 심을 먼저 놓고 그 앞에 널이나 돌을 틈을 두고 붙인다. 틈으로 보이는 어두운 색이 줄눈이 된다.
3. **돌과 벽돌은 줄마다 반 칸씩 엇갈리게** 쌓고 두께를 조금씩 다르게 한다.
4. **지붕은 기와를 겹쳐** 얹는다. 처마로 갈수록 완만하게 휘고, 용마루와 끝막음 널로 마무리한다.
5. **문과 창은 깊이를 준다.** 틀 → 문짝 → 유리 → 손잡이가 차례로 앞으로 나온다.
6. **가장자리마다 마감재를 둔다.** 벽 끝, 지붕 끝, 계단 끝이 그냥 잘려 있으면 싸 보인다.

## 5. ⑥ 생활감과 배치

- 장식은 **한쪽에 몰고 반대쪽은 비운다.** 고르게 뿌리면 지저분하다.
- 꽃은 2~5송이씩 무리로 놓고, 크기와 높이를 다르게 한다.
- "누가 여기서 무엇을 하다 갔나"를 한 가지 정한다. 감긴 밧줄, 켜 둔 등, 반쯤 열린 상자 같은 것.
- 길은 끊기지 않게 잇고, 사람이 지나갈 폭을 비워 둔다. 보이는 모양과 부딪히는 범위를 같은 값에서 계산한다.
- 랜드마크는 **멀리서 보이는 실루엣 하나**(탑, 돔, 아치)와 **가까이서 보이는 디테일**을 둘 다 갖춘다.

## 6. ⑦ 빛, 물, 하늘

**기본 조명 세 개:** 따뜻한 해(그림자 담당) + 위는 하늘색, 아래는 땅색인 반구광 + 뒤에서 비추는 약한 빛. 뒷빛이 윤곽을 배경에서 떼어 준다.

**접지 그림자:** 발밑에 부드럽고 어두운 원을 하나 깔면 떠 보이지 않는다.

**빛줄기(등대, 조명):** 반투명 원뿔을 그대로 쓰면 플라스틱처럼 보인다. 이렇게 바꾼다.

- 끝으로 갈수록 사라지게: `pow(1.-along, 2.1)`
- 옆 테두리를 부드럽게: `pow(abs(dot(normal, eye)), 2.2)`
- 굵은 빛과 가는 빛 두 겹 + 등불 둘레의 빛 번짐 스프라이트, 더하기 합성(`AdditiveBlending`), `depthWrite:false`

**바다와 하늘:**

- 하늘은 지평선, 중간, 꼭대기 세 색을 잇고 낮, 노을, 밤 값을 따로 둔다.
- 해나 달 아래로 **빛길**을 깐다. 넓은 물결과 잔물결 노이즈를 곱해 빛이 짧은 줄로 끊기게 한다.
- 가까운 물에는 반짝임을, 먼 물에는 옅은 안개색을 섞는다.

**밤:** 전체를 어둡게만 하지 않는다. 푸른 빛으로 바꾸고 창과 등에 따뜻한 빛을 켠다.

## 7. ⑧ 움직임

작은 사인파 몇 개면 충분하다. **주기를 서로 다르게** 해야 기계처럼 보이지 않는다.

```text
숨       몸 크기  1 + .011*sin(t*2.7)      위아래로 줄면 좌우로 는다
깜빡임   눈 높이  1 - .91*max(0,cos(t*1.7))**158     가끔, 아주 짧게
고개     좌우 .16*sin(t*1.8), 기울임 .07*sin(t*2.1)
걸음     양발은 반대로, 몸은 발을 디딜 때마다 살짝 위로
꼬리     빠르게 .3*sin(t*7)
```

## 8. ⑨ 검수: 가장 중요한 단계

**사진 네 종류를 찍는다.**

1. 검은 실루엣: 정면, 45도, 옆, 뒤
2. 무채색: 구조와 그림자만 본다
3. 색을 입힌 것: 원화와 나란히 둔다
4. **실제로 쓰이는 화면:** 진짜 카메라 거리, 낮과 밤, 휴대폰 크기

**사진을 보며 묻는다.**

- [ ] 그림자만 봐도 무엇인지 아는가?
- [ ] 처음 적은 특징 3~5개가 다 보이는가?
- [ ] 뜨거나 파묻히거나 서로 뚫고 나온 것이 있는가? (특히 옆모습의 코, 입, 눈)
- [ ] 45도와 뒤에서도 예쁜가? 정면만 맞춘 것은 아닌가?
- [ ] 무늬 가장자리에 톱니가 있는가?
- [ ] 받침 없이 떠 있거나 두께가 없는 판이 있는가?
- [ ] 크게 비어 심심한 면, 반대로 너무 빽빽한 곳이 있는가?
- [ ] 멀리서 봐도 색이 뭉개지지 않는가?

**고치는 법:** 가장 눈에 띄는 흠부터 1~3개만 고치고 같은 각도로 다시 찍어 비교한다. "좋아 보인다"가 아니라 "코가 .03 떠 있다"처럼 적는다.

**이 문서의 예제에서 실제로 있었던 일**

| 첫 사진에서 본 흠 | 원인 | 고친 방법 |
|---|---|---|
| 볼과 주둥이 가장자리가 톱니 | 격자 칸 단위로 무늬를 자름 | 윤곽선을 따라 삼각형을 정확히 자름(`within`) |
| 입이 거의 안 보임 | 깊이를 눈대중해 주둥이 속에 묻힘 | `front()`로 표면을 찾아 그 위에 놓음 |
| 목도리가 사라짐 | 큰 머리가 목을 덮음 | 머리 밑 둘레보다 넓게 두름 |
| 발밑 그림자가 떨어져 보임 | 그림자 보정값이 큼 | `normalBias`를 줄임 |

네 가지 모두 **코드만 읽어서는 알 수 없고 사진을 봐야 보였다.**

## 9. ⑩ 최적화

- 움직이지 않는 것은 한 메시로 굽는다(`bake`). 우물 예제는 조각 수백 개가 드로우콜 하나다.
- 같은 물체가 여럿이면 모양을 한 번만 만들어 나눠 쓴다.
- 곡면은 크기에 맞게 나눈다. 큰 몸은 `cell .05`, 눈 하이라이트는 `.012`.
- 삼각형 수의 출발점: 반복되는 풀과 돌 400, 소품 1,200, 캐릭터 3,500, 랜드마크 8,000. 넘으면 실패가 아니라 이유를 확인할 신호다. 아래 예제는 가까이서 보는 용도라 이보다 훨씬 촘촘하다. 여러 개를 놓을 때는 `cell`을 키우고 원통과 공의 분할을 줄인다.
- 줄인 뒤에는 같은 각도로 다시 찍어 겉모습이 그대로인지 본다.

## 10. 복사해서 쓰는 주문서

```text
첨부한 "코드로 만드는 고품질 3D 모델링" 문서의 순서를 그대로 따라 3D 모델을 만들어 줘.

만들 것: (예: 빨간 우체통 / 첨부한 그림 속 캐릭터)
분위기: (예: 동화 같고 따뜻한 장난감 느낌)
꼭 보여야 할 특징: 1) … 2) … 3) …
크기: (예: 키 1.6m 캐릭터 옆에 놓일 높이 1.2m)
쓰일 곳: (예: 웹 게임, 위에서 내려다보는 카메라, 휴대폰)
움직임: (없음 / 숨쉬기 / 걷기 …)

지켜 줘:
1. 코드를 쓰기 전에 관찰한 특징, 부품 목록, 색을 먼저 적어 줘.
2. 문서 11장의 soft.js, kit.js, stage.js를 그대로 시작점으로 써 줘.
3. 실루엣 → 무채색 구조 → 색 순서로 만들고, 단계마다 4방향 사진을 렌더링해서 네가 직접 봐 줘.
4. 사진마다 8장 체크리스트로 흠을 구체적으로 적고, 고친 뒤 같은 각도로 다시 찍어 줘. 최소 두 바퀴.
5. 렌더링하거나 보지 못했다면 했다고 하지 말고 그렇게 말해 줘.
6. 끝나면 최종 사진, 코드, 삼각형 수, 드로우콜 수, 남은 아쉬운 점을 알려 줘.
```

그림과 다르게 나왔을 때는 "더 예쁘게"보다 **부위와 방향**으로 말하면 빨리 닮는다. 예) "머리를 조금 더 길게", "입꼬리를 왼쪽만 올려 줘", "등대 빛이 플라스틱 같아. 끝이 사라지게 해 줘".

## 11. 시작 코드

아래 여섯 파일을 한 폴더에 같은 이름으로 저장하고 실행하면 `sheet.png`가 나온다. 곰의 실루엣과 색, 우물의 무채색과 색이 네 방향씩 찍힌다.

```bash
npm init -y && npm pkg set type=module && npm install three esbuild playwright && npx playwright install chromium
```

```bash
node shoot.mjs
```

새 물체를 만들 때는 `soft.js`, `kit.js`, `stage.js`, `shoot.mjs`는 그대로 두고 `example.js`와 `main.js`만 바꾼다.

### `soft.js`: 말랑한 생물용 조각 도구

```js
import * as T from 'three'
// 물체를 "표면까지의 거리"를 돌려주는 함수로 적는다. 안쪽은 음수, 바깥은 양수.
const len=(...a)=>Math.sqrt(a.reduce((s,v)=>s+v*v,0))
export const ball=(x,y,z,rx,ry=rx,rz=rx,tilt=0)=>{const c=Math.cos(tilt),s=Math.sin(tilt)
 return (px,py,pz)=>{const a=px-x,b=py-y,w=pz-z,u=a*c+b*s,v=b*c-a*s,k=len(u/rx,v/ry,w/rz)
  return k<.001?-Math.min(rx,ry,rz):k*(k-1)/len(u/rx**2,v/ry**2,w/rz**2)}}
// 점마다 굵기가 다른 팔·다리·꼬리
export const limb=(pts,r)=>(x,y,z)=>{let best=Infinity
 for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],d=[0,1,2].map(k=>b[k]-a[k])
  const t=Math.min(1,Math.max(0,((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/(d[0]**2+d[1]**2+d[2]**2)))
  best=Math.min(best,len(x-a[0]-d[0]*t,y-a[1]-d[1]*t,z-a[2]-d[2]*t)-r[i]*(1-t)-r[i+1]*t)}
 return best}
// 이음새 없이 녹여 붙이기. k가 클수록 찰흙처럼 넓게 섞인다.
const blend=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
export const melt=(k,...f)=>(x,y,z)=>f.slice(1).reduce((d,g)=>blend(d,g(x,y,z),k),f[0](x,y,z))
export const both=f=>(x,y,z)=>f(Math.abs(x),y,z)      // 좌우 대칭
export const grow=(f,by)=>(x,y,z)=>f(x,y,z)-by          // 한 겹 부풀리기 = 옷
// 정면에서 본 (x,y) 자리의 표면 깊이. 눈·코·입을 눈대중으로 놓으면 파묻히거나 뜬다.
export const front=(f,x,y)=>{let a=0,b=2;for(let i=0;i<24;i++){const m=(a+b)/2;if(f(x,y,m)<0)a=m;else b=m}return a}
// 몸 위에 얹는 무늬(lift .01 안팎)와 옷(lift .03 안팎). 몸을 부풀려 자르므로 늘 몸에 맞는다.
export const patch=(on,area,paint,lift=.012,cell=.03)=>({form:grow(on,lift),within:area,paint,cell})
export const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),Math.min(1,Math.max(0,t))).getHex()

// 조각들을 한 메시로 굽는다. piece = {form, paint: 색 또는 (x,y,z)=>색, cell: 촘촘함, within: 이 영역만 남김}
export function sculpt(pieces,reach=1.6){
 const pos=[],nor=[],col=[],idx=[],shade=new T.Color()
 for(const {form,paint,cell:h=.05,within} of pieces){
  const from=idx.length
  const N=4,ids=new Map(),found=[],key=(i,j,k)=>i+','+j+','+k,at=i=>-reach+i*h
  const slope=(x,y,z)=>{const e=h*.25,g=[form(x+e,y,z)-form(x-e,y,z),form(x,y+e,z)-form(x,y-e,z),form(x,y,z+e)-form(x,y,z-e)],l=len(...g)||1;return [g.map(v=>v/l),l/(2*e)]}
  const visit=(i,j,k,n)=>{
   const half=n*h/2,mid=[at(i)+half,at(j)+half,at(k)+half];if(Math.abs(form(...mid))>half*2.6||within&&within(...mid)>half*2.6+h)return // 빈 곳은 건너뛴다
   if(n>N){const s=n/2;for(let c=0;c<8;c++)visit(i+(c&1)*s,j+(c>>1&1)*s,k+(c>>2)*s,s);return}
   for(let c=0;c<n;c++)for(let b=0;b<n;b++)for(let a=0;a<n;a++){
    const v=[],I=i+a,J=j+b,K=k+c;let mask=0
    for(let m=0;m<8;m++){v[m]=form(at(I+(m&1)),at(J+(m>>1&1)),at(K+(m>>2)));if(v[m]<0)mask|=1<<m}
    if(!mask||mask===255)continue
    let p=[0,0,0],q=0
    for(let s=0;s<8;s++)for(const bit of [1,2,4])if(!(s&bit)&&(v[s]<0)!==(v[s|bit]<0)){const t=v[s]/(v[s]-v[s|bit]);[1,2,4].forEach((w,d)=>p[d]+=(s&w?1:0)+(w===bit?t:0));q++}
    p=[at(I+p[0]/q),at(J+p[1]/q),at(K+p[2]/q)]
    for(let r=0;r<3;r++){const [g,l]=slope(...p),d=Math.max(-h*.45,Math.min(h*.45,form(...p)/Math.max(l,.3)));p=p.map((x,d2)=>x-g[d2]*d)} // 진짜 표면으로 끌어온다
    ids.set(key(I,J,K),pos.length/3);found.push([I,J,K,mask]);pos.push(...p);nor.push(...slope(...p)[0])
    shade.setHex(typeof paint==='number'?paint:paint(...p));col.push(shade.r,shade.g,shade.b)
   }
  }
  let whole=N;while(whole*h<reach*2)whole*=2
  visit(0,0,0,whole)
  for(const [i,j,k,mask] of found){
   const c=(a,b,d)=>ids.get(key(i-a,j-b,k-d)),o=c(0,0,0),deep=!!(mask&1)
   const quad=(a,b,d,flip)=>{if(a===undefined||b===undefined||d===undefined)return;idx.push(...(flip?[a,o,b,a,d,o]:[a,b,o,a,o,d]))}
   if(deep!==!!(mask&2))quad(c(0,1,1),c(0,0,1),c(0,1,0),!deep)
   if(deep!==!!(mask&4))quad(c(1,0,1),c(1,0,0),c(0,0,1),!deep)
   if(deep!==!!(mask&16))quad(c(1,1,0),c(0,1,0),c(1,0,0),!deep)
  }
  // 영역의 윤곽선을 따라 삼각형을 정확히 자른다. 그래서 무늬 가장자리에 톱니가 없다.
  if(within){
   const tris=idx.splice(from),side=i=>within(pos[i*3],pos[i*3+1],pos[i*3+2]),made=new Map()
   const cut=(a,b)=>{if(a>b)[a,b]=[b,a];const id=a+'_'+b;if(made.has(id))return made.get(id)
    const p=(A,t)=>[0,1,2].map(d=>A[a*3+d]+(A[b*3+d]-A[a*3+d])*t);let lo=0,hi=1;const low=side(a)<0
    for(let i=0;i<12;i++){const t=(lo+hi)/2;if(within(...p(pos,t))<0===low)lo=t;else hi=t}
    made.set(id,pos.length/3);pos.push(...p(pos,lo));nor.push(...p(nor,lo));col.push(...p(col,lo));return made.get(id)}
   for(let f=0;f<tris.length;f+=3){const t=[tris[f],tris[f+1],tris[f+2]],ring=[]
    t.forEach((a,e)=>{const b=t[(e+1)%3],A=side(a)<0;if(A)ring.push(a);if(A!==side(b)<0)ring.push(cut(a,b))})
    for(let q=1;q<ring.length-1;q++)idx.push(ring[0],ring[q],ring[q+1])}
  }
 }
 const g=new T.BufferGeometry();g.setIndex(idx)
 for(const [n,a] of [['position',pos],['normal',nor],['color',col]])g.setAttribute(n,new T.Float32BufferAttribute(a,3))
 return g
}
```

### `kit.js`: 건물과 소품용 목수 도구

```js
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
// 목수 도구: 널·돌·기와를 하나씩 놓고, 마지막에 한 덩어리로 굽는다(드로우콜 1).
export function joiner(seed=1){
 let n=(seed*7919+17)%2147483647
 const roll=()=>(n=n*16807%2147483647)/2147483647       // Math.random 금지: 매번 같은 모양이 나와야 한다
 const parts=[],frames=[new T.Matrix4()],V=(...a)=>new T.Vector3(...a)
 const matrix=(x,y,z,{rx=0,ry=0,rz=0}={},s=[1,1,1])=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(...s))
 function put(geo,color,m,vary=.05,shade){
  const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(m.premultiply(frames.at(-1)));for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k)
  const p=g.attributes.position,c=[],base=new T.Color(color),tone=1+(roll()-.5)*2*vary // 조각마다 밝기가 조금씩 다르다
  for(let i=0;i<p.count;i++){const l=tone*(shade?shade(V(p.getX(i),p.getY(i),p.getZ(i))):1);c.push(base.r*l,base.g*l,base.b*l)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));parts.push(g)
 }
 const k={roll,put:(g,c,x=0,y=0,z=0,r,vary,shade)=>put(g,c,matrix(x,y,z,r),vary,shade),
  within(x,y,z,r,build){frames.push(matrix(x,y,z,r).premultiply(frames.at(-1)));build();frames.pop()}, // 부분을 따로 짓고 통째로 놓기
  box(c,x,y,z,w,h,d,r,vary){put(new RoundedBoxGeometry(w,h,d,1,Math.min(.03,Math.min(w,h,d)*.24)),c,matrix(x,y,z,r),vary)}, // 모서리는 늘 깎는다
  pole(c,x,y,z,r,l,turn,vary){put(new T.CylinderGeometry(r,r,l,14),c,matrix(x,y,z,turn),vary)},
  ball(c,x,y,z,w,h=w,d=w,turn){put(new T.SphereGeometry(1,14,10),c,matrix(x,y,z,turn,[w,h,d]))},
  cone(c,x,y,z,r,h,turn){put(new T.ConeGeometry(r,h,14),c,matrix(x,y,z,turn))},
  tube(c,r,pts,n=8){put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),pts.length*5,r,n),c,new T.Matrix4())},
  lathe(c,x,y,z,profile,n=40){put(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),c,matrix(x,y,z),0)},
  bake(name){const m=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.86}));m.name=name;m.castShadow=m.receiveShadow=true;return m}}
 return k
}
```

### `stage.js`: 4방향 검수 사진관

```js
import * as T from 'three'
// 검수용 사진관: 정면·45도·옆·뒤를 한 장에. mode 'clay'는 무채색, 'shape'는 검은 실루엣.
export function contactSheet(subject,{size=2,height=size*.45,mode='color',W=480,H=520,time='day'}={}){
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(W,H);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
 const s=new T.Scene(),dusk=time==='dusk';s.background=new T.Color(mode==='shape'?0xffffff:dusk?0x3a4470:0xdfeaf0)
 const sun=new T.DirectionalLight(dusk?0xffb37a:0xfff0dc,dusk?1.5:2.3);sun.position.set(-3,6,6).multiplyScalar(size);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.008*size
 Object.assign(sun.shadow.camera,{left:-size*2,right:size*2,top:size*2,bottom:-size*2,far:size*24})
 const rim=new T.DirectionalLight(0xffedbe,.7);rim.position.set(4,4,-6)
 s.add(sun,rim,new T.HemisphereLight(dusk?0x8fa0e0:0xf4faff,dusk?0x5a4a6a:0xffdfc7,dusk?1.2:1.55),subject)
 const floor=new T.Mesh(new T.CircleGeometry(size*3,48).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:dusk?0x55628a:0xb9d8a0,roughness:1}));floor.receiveShadow=true;if(mode!=='shape')s.add(floor)
 if(mode!=='color')subject.traverse(o=>{if(o.isMesh)o.material=mode==='shape'?new T.MeshBasicMaterial({color:0x111111}):new T.MeshStandardMaterial({color:0xb8b4ae,roughness:.9})})
 const strip=document.createElement('canvas');strip.width=W*4;strip.height=H
 ;[0,.75,1.57,3.14].forEach((yaw,i)=>{const c=new T.PerspectiveCamera(26,W/H,.1,size*40);c.position.set(Math.sin(yaw)*size*2.9,height+size*.45,Math.cos(yaw)*size*2.9);c.lookAt(0,height,0);gl.render(s,c);strip.getContext('2d').drawImage(gl.domElement,i*W,0)})
 document.body.append(strip);console.log(subject.name,mode,'tri',gl.info.render.triangles,'calls',gl.info.render.calls);gl.dispose();return strip
}
```

### `example.js`: 예제: 아기 곰과 우물

```js
import * as T from 'three'
import {ball,both,front,limb,melt,mix,patch,sculpt} from './soft.js'
import {joiner} from './kit.js'

// 예시 1. 말랑한 생물: 아기 곰
const fur=0xc98d5a,light=0xe0aa74,cream=0xfff0d8,ink=0x2c2024
export function bear(){
 const skull=melt(.17,ball(0,.03,0,.52,.46,.45),both(ball(.26,-.15,.1,.26,.21,.25)),ball(0,-.13,.32,.18,.13,.16))
 const head=melt(.08,skull,both(ball(.36,.37,-.02,.15,.15,.09)))
 const muzzle=melt(.1,ball(0,-.17,.42,.21,.16,.28)),Z=(x,y)=>front(head,x,y)
 const body=melt(.16,ball(0,.4,0,.4,.34,.36),ball(0,.64,0,.29,.24,.26))
 const fuzz=(x,y,z)=>.5+.5*Math.sin(x*9+y*13)*Math.sin(z*11-y*7)
 const coat=(x,y,z)=>mix(fur,light,.3*fuzz(x,y,z)+Math.max(0,y-.1)*.5)
 const root=new T.Group();root.name='bear'
 const mat=(r)=>new T.MeshStandardMaterial({vertexColors:true,roughness:r})
 const add=(on,pieces,m,x=0,y=0,z=0)=>{const o=new T.Mesh(sculpt(pieces),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;on.add(o);return o}
 const soft=mat(.93),wet=mat(.22),face=new T.Group();face.position.set(0,1.07,.03);face.rotation.x=-.08
 add(root,[{form:body,paint:coat,cell:.05},patch(body,ball(0,.42,.38,.26,.29,.28),cream)],soft)
 // 목도리: 머리가 목을 덮으므로 머리 밑 둘레보다 넓게 두른다
 const scarf=(x,y)=>mix(0xc8443f,0xf07a68,(y-.62)*6)
 add(root,[{form:melt(.07,...Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;return ball(.33*Math.sin(a),.69+.012*Math.sin(i*2.4),.02+.32*Math.cos(a),.095,.075,.095)})),paint:scarf,cell:.035},
  {form:limb([[.13,.68,.4],[.17,.55,.43],[.17,.42,.43]],[.055,.07,.075]),paint:(x,y)=>y<.42?cream:scarf(x,y),cell:.028}],soft)
 add(face,[{form:head,paint:coat,cell:.045},
  patch(head,muzzle,cream,.014),patch(head,both(ball(.36,.37,.08,.09,.09,.1)),0xf2b79a),
  patch(head,both(ball(.36,-.1,.33,.085,.052,.2)),0xffab9c,.01),
  {form:melt(.04,ball(0,-.07,Z(0,-.07),.06,.042,.034),ball(0,-.095,Z(0,-.095),.027,.025,.025)),paint:ink,cell:.02},
  {form:both(limb([[0,-.145],[.035,-.175],[.075,-.17],[.105,-.14]].map(([x,y])=>[x,y,Z(x,y)+.02]),[.01,.012,.011,.008])),paint:0x6e3b2c,cell:.016}],soft)
 // 눈은 반짝이는 재질로 따로. 하이라이트는 양쪽 눈의 같은 쪽에 둔다(거울 대칭 아님).
 add(face,[{form:both(ball(.2,.035,Z(.2,.035)-.012,.07,.086,.045)),paint:ink,cell:.024},
  ...[-.222,.178].map(x=>({form:ball(x,.068,Z(x,.068)+.026,.026,.03,.015),paint:0xffffff,cell:.012})),
  ...[-.178,.222].map(x=>({form:ball(x,.002,Z(x,.002)+.028,.012,.013,.01),paint:0xffffff,cell:.009}))],wet)
 root.add(face)
 for(const s of [-1,1]){
  add(root,[{form:melt(.05,limb([[0,.03,0],[s*.02,-.1,.02],[s*.03,-.2,.045]],[.1,.1,.095]),ball(s*.032,-.235,.06,.1,.085,.1)),paint:coat,cell:.04}],soft,s*.3,.68,.05).rotation.set(-.3,0,s*.36)
  add(root,[{form:melt(.06,ball(0,.085,.045,.125,.085,.16),limb([[0,.1,-.01],[0,.24,-.03]],[.098,.1])),paint:(x,y)=>mix(cream,fur,(y-.1)*14),cell:.04}],soft,s*.185,0,.05)
 }
 return root
}

// 예시 2. 단단한 건축: 꽃 핀 우물 정자
export function well(){
 const k=joiner(7),stone=[0xe6dcc8,0xd2c6b2,0xcbbfae,0xddd1bb],oak=0xb9814f,dark=0x8a5a36,roof=[0x3f8f84,0x4a9f92,0x377f78]
 for(let r=0;r<2;r++)for(let i=0;i<16;i++){const a=(i+r*.5)/16*Math.PI*2,R=1.75+r*.42;k.box(stone[(i*3+r)%4],R*Math.sin(a),.05,R*Math.cos(a),.62+r*.12,.1,.4,{ry:a})}
 for(let row=0;row<4;row++)for(let i=0;i<14;i++){const a=(i+row%2*.5)/14*Math.PI*2;k.box(stone[(i*3+row*5)%4],Math.sin(a),.2+row*.22,Math.cos(a),.44,.205,.3+.05*k.roll(),{ry:a},.1)}
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;k.box(0xf6eedd,1.01*Math.sin(a),1.03,1.01*Math.cos(a),.49,.12,.44,{ry:a})}
 k.pole(0x3f8fb0,0,.72,0,.86,.02,undefined,0);k.pole(0x4a4148,0,.4,0,.9,.6,undefined,0)
 for(const s of [-1,1]){
  k.box(stone[2],s*1.3,.1,0,.44,.2,.44);k.box(oak,s*1.3,1.4,0,.2,2.5,.2)                      // 주춧돌 → 기둥
  k.tube(oak,.05,[[s*1.3,2.1,0],[s*1.12,2.42,0],[s*.75,2.6,0]])                               // 휜 까치발이 보를 받친다
  k.tube(oak,.045,[[s*1.3,2.1,0],[s*1.3,2.38,.3],[s*1.3,2.5,.62]]);k.tube(oak,.045,[[s*1.3,2.1,0],[s*1.3,2.38,-.3],[s*1.3,2.5,-.62]])
  k.box(oak,s*1.3,2.58,0,.16,.16,1.9);k.pole(dark,s*1.42,1.75,0,.12,.08,{rz:Math.PI/2})
 }
 k.box(oak,0,2.66,0,3,.16,.18);k.pole(dark,0,1.75,0,.09,2.7,{rz:Math.PI/2})
 for(let i=0;i<9;i++)k.pole(0xe8d3a6,-.2+i*.05,1.75,0,.115,.045,{rz:Math.PI/2+.08})            // 감긴 밧줄
 k.tube(0xe8d3a6,.022,[[.12,1.66,.1],[.13,1.4,.1],[.12,1.32,.1]]);k.tube(0x4c5a66,.018,[[-.05,1.12,.1],[.03,1.3,.1],[.12,1.34,.1],[.21,1.3,.1],[.29,1.12,.1]])
 k.lathe(oak,.12,.86,.1,[[0,0],[.15,0],[.19,.28],[.165,.28],[.14,.05],[0,.05]],18);for(const y of [.92,1.07])k.lathe(0x4c5a66,.12,y,.1,[[.17,0],[.186,0],[.19,.03],[.172,.03]],18)
 k.tube(dark,.035,[[1.46,1.75,0],[1.58,1.75,0],[1.6,1.5,.02],[1.74,1.48,.02]])                  // 손잡이
 // 지붕: 처마로 갈수록 휘는 줄에 기와를 겹쳐 얹는다
 for(const s of [-1,1])for(let r=0;r<7;r++){const t=r/7,z=s*(.1+1.12*t),y=3.62-1.0*Math.pow(t,.8),lean=s*(.72-.3*t)
  for(let i=0;i<13;i++)k.box(roof[(i*2+r*5)%3],(i-6+(r%2?.25:-.25))*.27,y,z,.262,.055,.3,{rx:lean+.12*s},.09)}
 for(let i=0;i<13;i++)k.ball(roof[0],(i-6)*.27,3.7,0,.15,.09,.11)
 for(const s of [-1,1]){k.ball(0xeab54c,s*1.86,3.74,0,.1);k.within(s*1.72,0,0,{},()=>{for(const q of [-1,1])k.box(oak,0,3.13,q*.56,.09,.13,1.5,{rx:q*.72})})}
 // 생활감: 처마 등, 화분, 넝쿨. 한쪽에 몰아 두고 반대쪽은 비운다.
 for(const s of [-1,1]){k.pole(0x4c5a66,s*.8,2.45,.62,.012,.3);k.lathe(0xffe2a0,s*.8,2.1,.62,[[0,0],[.08,.01],[.11,.1],[.08,.2],[0,.21]],12);k.cone(0x33505e,s*.8,2.36,.62,.13,.1)}
 for(let i=0;i<34;i++){const t=i/33,a=t*7;k.ball([0x4f9150,0x6cab5a,0x5d9e52][i%3],-1.3+.15*Math.sin(a),.25+2.2*t,.15*Math.cos(a),.11,.07,.09,{rz:a});if(i%4===1)k.ball([0xff8fab,0xfff4ea,0xffb3c4][i%3],-1.3+.23*Math.sin(a),.3+2.2*t,.23*Math.cos(a),.065)}
 for(const [x,z,h] of [[-1.5,1.05,1],[-1.05,1.42,.78]])k.within(x,0,z,{},()=>{k.lathe(0xd98f5a,0,.1,0,[[0,0],[.17*h,0],[.23*h,.3*h],[.26*h,.3*h],[.26*h,.37*h],[.2*h,.37*h],[.19*h,.3*h],[0,.3*h]],20)
  for(let i=0;i<16;i++){const a=i*2.4,r=.2*h*Math.sqrt(i/16);k.ball(i%2?0x4f9150:0x6cab5a,r*Math.sin(a),.46*h+.05*Math.cos(i),r*Math.cos(a),.1*h);if(i%2)k.ball([0xffd04f,0xff8fab,0xfff4ea][i%3],r*1.1*Math.sin(a),.57*h+.05*Math.sin(i),r*1.1*Math.cos(a),.055*h)}})
 const g=new T.Group();g.name='well';g.add(k.bake('well-body'));return g
}
```

### `main.js`: 무엇을 찍을지

```js
import {contactSheet} from './stage.js'
import {bear,well} from './example.js'
document.body.style.cssText='margin:0;display:flex;flex-direction:column;width:1920px'
contactSheet(bear(),{size:1.65,height:.82,mode:'shape'})
contactSheet(bear(),{size:1.65,height:.82})
contactSheet(well(),{size:4,height:1.8,mode:'clay'})
contactSheet(well(),{size:4,height:1.8})
```

### `shoot.mjs`: 사진으로 저장

```js
import {build} from 'esbuild'
import {chromium} from 'playwright'
const {outputFiles}=await build({entryPoints:[new URL('main.js',import.meta.url).pathname],bundle:true,format:'iife',write:false})
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1920,height:2080}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text().slice(0,200)))
await p.setContent('<!doctype html><body></body>');await p.addScriptTag({content:outputFiles[0].text})
await p.waitForTimeout(500);await p.screenshot({path:'sheet.png'});await b.close()
```
