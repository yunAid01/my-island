import type {YardKind} from '../world/yard.ts'

const art:Record<YardKind,string>={
 fir:`<path fill="#a8644a" d="M18 32H30L29 44H19Z"/><path fill="#178568" d="M24 4L10 21H15L6 30H14L4 39H44L34 30H42L33 21H38Z"/><path fill="#ffd35b" d="M24 1L26 6L32 7L27 11L28 16L24 13L19 16L20 11L16 7L22 6Z"/><circle cx="18" cy="26" r="3" fill="#ed4a50"/><circle cx="31" cy="31" r="3" fill="#ffcd51"/>`,
 snowman:`<circle cx="24" cy="33" r="13" fill="white"/><circle cx="24" cy="17" r="10" fill="white"/><path fill="#de4150" d="M14 12L25 2L36 7L31 8L34 12ZM13 25H35V30H21V37H16V30H13Z"/><path d="M20 17V18M28 17V18"/><path d="M24 20L31 21L24 23Z" fill="#fa8c40"/>`,
 gifts:`<path fill="#ef5855" d="M6 17H42V42H6Z"/><path fill="#ffd662" d="M4 15H44V22H4ZM20 15H28V42H20ZM24 14Q2 13 12 5Q19 1 24 14Q32 0 37 6Q42 15 24 14Z"/>`,
 cane:`<path stroke-width="10" d="M11 41L24 12Q29 2 37 9Q42 14 37 21"/><path stroke="#fff6d6" stroke-width="6" d="M11 41L24 12Q29 2 37 9Q42 14 37 21"/><path stroke="#e54649" stroke-width="6" stroke-dasharray="4 7" d="M11 41L24 12Q29 2 37 9Q42 14 37 21"/>`,
 wreath:`<circle cx="24" cy="25" r="15" stroke="#287b4b" stroke-width="11"/><path fill="#f85253" d="M12 3L24 8L36 3V16L24 12L12 16Z"/><path fill="#ffcf46" d="M18 29L21 20H27L30 29Z"/><circle cx="11" cy="31" r="3" fill="#e75652"/><circle cx="37" cy="31" r="3" fill="#e75652"/>`,
 brazier:`<path fill="#897575" d="M3 34L13 30L25 33L36 30L45 34L40 42H8Z"/><path fill="#fb6c29" d="M22 35Q3 32 14 14Q14 24 19 20Q26 15 21 3Q35 13 32 20L37 15Q43 37 22 35Z"/><path fill="#ffde71" d="M20 33L25 20L30 33Z"/>`,
 bench:`
  <path fill="#ffce82" d="M8 27V13Q24 3 40 13V27Z"/>
  <path stroke="#d68a4e" d="M14 12V25M20 10V25M28 10V25M34 12V25"/>
  <path fill="#c67c44" d="M7 15V11Q24 1 41 11V15Q24 6 7 15ZM7 26H41V40H36V34H12V40H7Z"/>
  <path fill="#7bd7bd" d="M6 28L10 23H38L42 28V31H6Z"/>
  <path stroke="#40877e" d="M24 24V30"/>
  <path fill="#f4a753" d="M4 30V23L7 20H11L9 24V30ZM44 30V23L41 20H37L39 24V30Z"/>
  <path fill="white" stroke="none" d="M24 12L26 16L30 17L26 19L24 23L22 19L18 17L22 16Z"/>`,
 bloom:`
  <path stroke="#46794a" stroke-width="2.5" d="M24 29V15M15 31L11 20M33 30L37 20"/>
  <path fill="#94c95c" d="M24 30Q13 31 16 19Q23 21 24 30Q25 22 31 20Q33 30 24 30ZM13 30Q4 32 4 23Q11 24 13 30ZM36 30Q36 24 44 22Q43 31 36 30Z"/>
  <path fill="#ff7858" d="M5 11L10 14L11 9Q19 19 12 21Q4 23 5 11Z"/>
  <path fill="#ffca57" d="M18 6L24 10L29 5Q32 17 24 17Q17 17 18 6Z"/>
  <path fill="#ff90aa" d="M34 10L37 15L42 11Q43 22 35 21Q29 20 34 10Z"/>
  <path fill="#efa257" d="M7 31H41L39 42H9Z"/>
  <path stroke="#ffdb9d" d="M12 36H36"/>
  <rect x="4" y="27" width="40" height="5" rx="2" fill="#66c7ac"/>`,
 post:`
  <path fill="#bd7048" d="M19 44V31H26V44Z"/>
  <path fill="#368b85" d="M6 30V20Q6 10 17 10H27Q38 10 38 21V30Z"/>
  <path fill="#82d8b9" d="M5 29V17L6 5L15 11Q18 10 20 11L28 5L29 17V29Z"/>
  <path stroke="#4d332d" stroke-width="3" d="M12 17H12.1M22 17H22.1"/>
  <path d="M16 19H18L17 20Z"/>
  <rect x="5" y="22" width="24" height="8" rx="2" fill="#ffefcf"/>
  <path d="M10 26H24"/>
  <path fill="#f25948" d="M35 22V6H44V13H35"/>
  <circle cx="35" cy="22" r="2" fill="#ffc04a"/>
  <rect x="4" y="30" width="35" height="4" rx="1" fill="#e8a05c"/>`,
 mill:`
  <path fill="#ffeccc" d="M15 18H33L37 42H11Z"/>
  <path fill="#58b5a8" d="M10 39H38V43H10Z"/>
  <path fill="#ffb847" d="M21 41V35Q24 31 27 35V41Z"/>
  <path fill="#ef735c" d="M10 21L24 5L38 21Z"/>
  <g transform="rotate(-34 24 21)">
   <path fill="#ef715b" d="M24 21V3H31L28 15H24ZM24 21V39H17L20 27H24Z"/>
   <path fill="#74d6bc" d="M24 21H6V14L18 17V21ZM24 21H42V28L30 25V21Z"/>
   <circle cx="24" cy="21" r="4" fill="#ffd060"/>
  </g>`,
 table:`
  <path fill="#449789" d="M20 25H28V36L35 39V43H13V39L20 36Z"/>
  <path fill="#c28250" d="M4 22H44V27C44 35 4 35 4 27Z"/>
  <ellipse cx="24" cy="22" rx="20" ry="7" fill="#ffce8a"/>
  <path stroke="none" fill="#ed6656" d="M21 16H27L30 28H18Z"/>
  <path stroke-width="2.5" d="M12 14C3 12 5 21 12 19M36 14C45 12 43 21 36 19"/>
  <path fill="#fa785b" d="M10 12H21L20 20Q16 24 11 20Z"/>
  <path fill="#6ac8ac" d="M27 12H38L37 20Q32 24 28 20Z"/>
  <path stroke="#b28668" d="M15 8Q13 6 16 4M33 8Q31 6 34 4"/>`,
 light:`
  <path fill="#499e94" d="M10 41V7H38V12H15V41Z"/>
  <path fill="#6ecdb3" d="M5 44L7 38H18L20 44Z"/>
  <path fill="#ffbd4d" d="M9 12H16V16H9ZM9 33H16V37H9Z"/>
  <circle cx="12.5" cy="6" r="3.5" fill="#ffcb55"/>
  <path d="M31 12V19"/>
  <path fill="#ffbf30" d="M31 17L35 25L44 26L37 32L39 41L31 37L23 41L25 32L18 26L27 25Z"/>
  <path stroke="none" fill="#fff5a3" d="M31 23L33 28L38 29L34 31L35 36L31 33L27 36L28 31L24 29L29 28Z"/>`
}
export function yardIcon(kind:YardKind){
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#674437" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+art[kind]+'</svg>'
}
