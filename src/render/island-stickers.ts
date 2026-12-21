// Small enamel charms. Each SVG can be drawn as a background or inline without IDs.
const ink='#593f32',cream='#fff5d8',white='#ffffff',coral='#ed7258',red='#c14542',sun='#ffc559',orange='#ea913d'
const mint='#319e89',green='#24766b',sky='#85d9ea',blue='#419ec2',wood='#cd7848',tan='#f3ae6d'
const svg=(body:string,angle=0)=>`<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"><g transform="rotate(${angle} 24 24)">${body}</g></svg>`
const path=(color:string,d:string,stroke=ink,width=2.3)=>`<path d="${d}" fill="${color}" stroke="${stroke}" stroke-width="${width}"/>`
const paint=(color:string,d:string)=>path(color,d,'none')
const line=(d:string,color=ink,width=2)=>path('none',d,color,width)
const dot=(x:number,y:number,r:number,c=ink,edge=false)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge?ink:'none'}"/>`
const glint=(x:number,y:number)=>`<path transform="translate(${x} ${y})" fill="${cream}" stroke="none" d="M0-4Q.6-.6 4 0Q.6.6 0 4Q-.6.6-4 0Q-.6-.6 0-4"/>`
const heart=(fill:string,shadow:string)=>path(fill,'M0-5C7-17 24-5 0 10C-24-5-7-17 0-5Z')+
 paint(shadow,'M-8 1Q5 7 9-6Q12 0 0 8.6Z')+line('M-7-4Q-6-7-4-6',cream,2.2)
const badge=(x:number,y:number,scale:number,angle=0,fill=coral,shadow=red)=>
 `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${heart(fill,shadow)}</g>`
function lens(x:number,y:number){
 return dot(x,y,10.4,tan,true)+dot(x,y,7,blue,true)+paint(sky,`M${x-5.5} ${y+2}q7 1 10-5q-6-7-10 1`)+dot(x-2,y-2,2.1,white)
}
function cat(fill:string,shade:string){
 return path(fill,'M5 14Q4 6 7 5Q9 4 14 10Q17 9 19 10Q24 4 26 6Q27 8 26 15C34 34 3 35 4 19Q4 16 5 14Z')+
 paint(shade,'M5 19Q8 28 20 26L19 29Q5 30 5 19M7 12L7.5 8L11 11M21.5 11L24.5 9L24.5 13')+
 dot(11,18,1.6)+dot(22,18,1.6)+dot(9,21,1.8,'#f7987f')+
 line('M15 21q1 3 3 0q2 3 3 0',ink,1.5)
}

export const stickerArt:Record<string,string>={
 tools:svg(
  path(tan,'M33 11L6 37Q3 41 7 43Q9 44 12 41L37 15Z')+
  path(blue,'M21 6Q29 0 37 8L44 15L37 22L30 15L32 12Q28 7 21 6Z')+
  paint(sky,'M25 5Q31 3 36 9L42 15L39 18L34 12Q33 8 25 5')+
  path(tan,'M17 12L37 32L32 36L12 16Z')+
  path(coral,'M5 12L13 4Q20 7 18 14L15 17Q8 20 5 12Z')+
  path(cream,'M10 12L13 9Q16 12 14 13Q12 15 10 12Z',ink,1.6)+
  path(mint,'M23 34L35 22Q45 28 43 42Q31 46 23 34Z')+
  paint(green,'M25 34Q34 41 41 36L42 41Q32 44 25 34')+
  line('M31 30L37 36')+line('M35 26L38 29',cream,2)
 ),
 satchel:svg(
  path(tan,'M16 11Q16 0 25 3Q33 4 32 11L27 12Q27 4 21 9L21 12Z')+
  path(wood,'M10 22Q3 21 4 27L5 37Q6 40 11 39H38Q44 39 44 33V26Q44 21 38 22Z')+
  path(coral,'M10 14Q10 9 24 9Q38 9 38 15L40 38Q40 44 25 44Q8 44 8 39Z')+
  paint(red,'M10 19Q18 35 38 26L37 20ZM10 37Q23 43 38 36Q43 43 24 43Q10 43 10 37')+
  path(tan,'M8 15Q8 9 18 8Q38 5 40 15L39 21Q24 29 9 21Z')+
  paint(wood,'M10 18Q23 24 39 16L38 20Q24 27 10 20')+
  path(cream,'M15 32Q15 29 18 29H30Q33 29 33 33V37Q24 39 15 37Z',ink,1.9)+
  path(sun,'M20 20H28V26Q24 30 20 26Z',ink,1.9)+dot(24,24,1.3)+line('M14 14Q16 12 22 12',cream,2.5)
 ,-7),
 fish:svg(
  path(sun,'M21 15Q22 5 30 8L29 16M16 29Q16 41 25 37L25 32M34 22Q44 12 45 17L43 24Q49 36 36 30L32 26Z')+
  path(sky,'M3 25Q5 11 19 11Q30 11 38 24Q33 35 18 35Q6 35 3 25Z')+
  paint(blue,'M6 19Q20 16 27 30Q34 28 37 24Q24 3 6 19')+
  paint(cream,'M5 26Q19 35 35 27Q20 41 5 26')+
  line('M17 17Q23 26 16 32',ink,1.8)+path(coral,'M22 23Q33 19 29 28Q26 30 22 23Z',ink,1.8)+
  dot(11,22,3.2)+dot(10,21,1,white)+line('M4 26Q8 29 10 27',ink,1.5)+line('M13 16L17 15',white,2.4)+dot(7,9,2.3,sky,true)
 ,13),
 wave:svg(
  line('M5 12L2 17M8 7L6 5M40 12Q45 15 45 20')+
  path(coral,'M12 35C10 31 0 24 5 20Q8 18 12 22V12Q12 6 16 8L19 15V7C19 1 25 1 26 7V14L28 8C29 3 35 5 34 11L33 18L36 14C40 11 43 16 40 20L37 30L33 36Z')+
  paint(red,'M12 32Q29 35 39 19L36 30L33 35Z')+line('M12 22Q18 22 19 28')+
  badge(26,24,.54,7,cream,sun)+path(cream,'M11 35Q11 32 15 32H33Q38 33 36 40Q35 43 31 43H14Q10 42 11 35Z')+
  line('M17 36V39M23 36V39M29 36V39',orange,2)
 ,-12),
 leave:svg(
  path(tan,'M6 40L7 10Q7 6 11 6H32Q37 6 37 10V40Z')+
  path(green,'M12 40V12H32V40Z')+path(wood,'M11 9L26 4V44L11 40Z')+
  paint(tan,'M12 10L24 6V35L12 37')+line('M16 11V20M19 29V34',wood,1.75)+
  dot(21,24,2.6,sun,true)+path(sun,'M29 22H36V16L46 25L36 34V28H29Z')+
  line('M31 24H37',cream,1.7)
 ),
 play:svg(
  path(wood,'M4 23Q36 14 36 24L38 32Q35 44 20 44Q6 44 5 35Z')+
  path(sun,'M4 24C4 11 35 9 36 23C37 37 4 39 4 24Z')+
  path(cream,'M9 24C8 15 30 14 31 22C31 31 9 33 9 24Z',ink,1.6)+
  dot(10,34,3.6,sky,true)+dot(22,39,3.6,sky,true)+dot(34,34,3.6,sky,true)+
  path(coral,'M25 8L42 3V20C42 26 32 27 32 21Q32 17 38 17V11L29 14V24C29 30 18 31 18 25Q18 20 25 21Z')+
  line('M28 10L38 7',cream,1.6)
 ,4),
 mapBtn:svg(
  path(cream,'M3 10L17 5L30 10L43 6L45 37L31 42L18 37L4 42Z')+
  paint('#f6d79d','M17 6L30 11L31 41L18 36Z')+
  paint(sky,'M5 14L17 8L22 14L12 28L5 33M31 41L37 30L43 29L44 36Z')+
  paint('#88c674','M6 16L12 12L16 17L11 21L5 22M23 20L29 12L42 9L41 19L34 23L27 19')+
  line('M17 6L18 36M30 11L31 40',wood,1.35)+
  line('M13 33L14 30M17 26L20 26M25 28L28 28M32 25L34 22')+
  dot(12,34,3.1,sun,true)+line('M30 12L39 20M39 12L30 20',red,3.5)
 ,7),
 zoom:svg(
  path(wood,'M4 29L11 10Q14 5 20 9L23 17H25L28 9Q33 5 38 11L44 29L34 36L24 29L13 36Z')+
  path(mint,'M4 28L9 16Q17 12 21 19L24 28H25L27 19Q34 12 40 16L44 28Z')+
  line('M13 12L16 11M31 12L34 11',cream,2.4)+lens(13,30)+lens(35,30)+dot(24,23,3.2,sun,true)
 ,-10),
 openAtlas:svg(
  line('M23 5V35',ink,3)+path(coral,'M23 3L36 6L23 10Z')+
  path(cream,'M20 8Q9 14 5 28L20 27Q17 19 20 8Z')+
  paint(sun,'M17 15L11 21L17 21ZM16 23L9 24L7 27L17 26')+
  path(coral,'M26 12Q39 19 41 29L26 27Q31 22 26 12Z')+
  paint(cream,'M30 18L36 23H30Z')+
  path(wood,'M3 31Q28 34 45 30L37 41H12Z')+dot(18,36,1.8,cream)+dot(26,36,1.8,cream)+dot(34,36,1.8,cream)+
  path(sky,'M4 42Q9 37 14 40Q19 44 24 40Q29 36 34 40Q39 43 44 40Q39 47 28 44Q22 47 14 44Q8 46 4 42Z',ink,1.8)
 ,-4),
 residents:svg(
  path(wood,'M31 18V6H38V21Z')+path(cream,'M8 20L24 7L40 21V39Q39 42 36 42H11Q8 42 8 39Z')+
  paint('#efc28d','M9 24L23 10L39 23V30L24 19L9 30M9 37H39V41H9Z')+
  path(coral,'M3 20Q1 22 5 25Q7 27 10 24L24 14L39 25Q44 28 45 21L27 5Q24 2 21 5Z')+
  line('M10 18L21 9',cream,2.5)+path(mint,'M14 42V31C14 23 25 23 25 31V42Z')+
  dot(22,34,1.5,cream)+path(sun,'M30 28H36V35H30Z',ink,1.7)+badge(24,20,.46)
 ,5),
 chatToggle:svg(
  path('#f9d99e','M4 21Q4 6 24 6Q44 6 44 21Q45 37 24 37L12 44L13 35Q3 32 4 21Z')+
  paint(cream,'M5 20Q6 7 24 7T43 20Q38 34 22 32L15 38L16 31Q4 28 5 20Z')+
  badge(24,22,1.01,-7)+line('M10 17Q11 13 16 12',white,2.85)
 ,-5),
 switch:svg(
  '<g transform="translate(0 2) rotate(-9 15 17) scale(.94)">'+cat(cream,'#edb67c')+'</g>'+
  '<g transform="translate(47 14) scale(-1 1) rotate(-7 15 17)">'+cat(tan,wood)+'</g>'+
  badge(36,9,.52,10)+line('M4 34Q6 40 14 40M10 35L15 40L10 44',green,2.7)
 ),
 score:svg(
  path(coral,'M21 15C-2 6 16-5 24 13C33-4 49 9 27 15Z')+
  path(coral,'M7 20H41V39Q41 43 36 43H11Q7 43 7 39Z')+
  paint(red,'M8 22H40V29L8 26M8 36Q22 42 40 36V40Q40 42 34 42H11Q8 42 8 36')+
  path(sun,'M19 19H29V43H19Z',ink,1.8)+path(coral,'M4 17Q4 14 8 14H40Q44 14 44 17V24H4Z')+
  path(sun,'M18 14H30V24H18Z',ink,1.8)+dot(24,13,4.2,sun,true)+line('M9 18H14M22 28V36',cream,2.3)
 ,-8),
 place:svg(
  path(sky,'M3 35C3 25 45 24 45 35C45 46 3 46 3 35Z')+
  path(sun,'M7 34Q9 26 22 26Q39 26 41 34C37 39 11 39 7 34Z')+
  path(tan,'M17 33Q23 24 18 14L22 12Q29 21 23 33Z')+
  line('M21 22L25 21M21 27L24 27',wood,1.7)+
  path(mint,'M19 13Q11 7 5 18L13 17Q8 20 11 26L20 17L30 23Q33 18 26 15L37 16Q34 7 23 12Q24 6 16 4Q14 9 19 13Z')+
  dot(20,17,3,wood,true)+dot(25,17,2.8,tan,true)+dot(37,7,4.3,sun,true)+line('M30 33H35M9 38H15',cream)
 ),
 quick:svg(
  path(sun,'M26 3L41 5L29 19L41 20L13 45L19 29L6 27Z')+
  paint(orange,'M18 39L36 22L24 24L33 10L19 26L26 27Z')+
  line('M14 23L27 8',cream,3)+line('M8 8L12 12M4 15L9 17M35 36L39 40M39 32L44 34',orange,2.8)
 ),
 use:svg(
  path(tan,'M7 36Q7 32 13 28C17 25 16 21 24 21Q30 20 34 28C47 39 38 46 30 43Q24 41 17 43Q8 45 7 36Z')+
  paint(wood,'M9 35Q13 41 21 38T39 36Q38 44 30 42Q25 40 18 42Q10 44 9 35')+
  badge(24,32,.58,-5,cream,sun)+
  [[7,21,-26],[17,11,-10],[30,11,13],[41,21,27]].map(([x,y,a])=>
   `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse rx="5" ry="6.7" fill="${tan}"/>${dot(-1.3,-2,1.6,cream)}</g>`).join('')
 ,3),
 friends:svg(
  badge(17,20,1.22,-17,mint,green)+badge(30,29,1.32,13)+
  line('M34 11L35 5M39 14L44 10M6 34L4 40M11 37L12 43',orange,2.8)
 ),
 help:svg(
  path(tan,'M9 5H36Q41 5 41 11V41Q41 44 37 44H10Q7 43 7 39V10Z')+
  path(cream,'M9 37H39V41H9Z')+
  path(mint,'M8 4H36Q41 4 41 9V34Q41 38 37 38H8Z')+
  paint(green,'M9 5H15V37H9M15 37Q33 35 40 18V33Q40 37 36 37')+
  path(coral,'M29 37H36V46L32 43L29 46Z',ink,1.75)+
  line('M5 11H12M5 21H12M5 31H12',ink,4.5)+line('M5 11H12M5 21H12M5 31H12',sun,2.1)+
  line('M22 16C22 9 33 9 33 15C33 20 27 19 27 24',cream,4.5)+dot(27,30,2.5,cream)+glint(18,9)
 ,4)
}
