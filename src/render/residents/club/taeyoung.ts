import * as T from 'three'
import type {Build} from '../../folk-spec.ts'
import {cloth} from '../../folk-materials.ts'
import {sculpture} from '../visual/neighbor-model.ts'
import type {Mood,Pen,Sheet} from '../family/ink.ts'

// The owner's revised individual drawing: broad soft head, asymmetric fringe,
// peach cheeks and a plain forest-green summer outfit. Same animated rig.
export const taeSkin=0xffefd7,taeHair=0x493928,taeGreen=0x32583b,taeShorts=0x293b2c
export const taeBuild:Build={top:taeGreen,bottom:taeShorts,shoe:0xf3dfbc,style:'tee',legs:'shorts',pose:'free',girth:1,sleeve:taeGreen}
export const taeSheet:Sheet={cx:1060,cy:563,k:.92,turn:.10,head:[1.02,1.02],skin:'#ffefd7',tone:taeSkin}
export const taeFringe=[[792,580],[839,580],[862,591],[878,520],[905,474],[940,450],[974,443],[995,462],[1004,510],[1018,548],[1051,568],[1084,570],[1119,557],[1154,551],[1185,557],[1215,552],[1249,548],[1290,532],[1338,545],[1360,535]] as const
export const taeNape=[[104,.07],[122,-.13],[150,-.23],[180,-.25],[-150,-.23],[-124,-.12],[-104,.05]] as const
export function taeFace(p:Pen,mood:Mood){
 const ink='#20191a'
 // A slightly raised brow on the open forehead, and narrowed eyes with
 // visible irises underneath (as in the drawing), not cartoon stripes.
 p.stroke('M888 534Q930 550 971 563',9,ink)
 if(mood==='shut')p.stroke('M866 630Q921 626 973 602M1125 576Q1180 595 1262 578',10,ink)
 else{
  p.fill('M868 632Q912 611 957 598Q986 590 980 610Q972 632 951 639Q925 650 921 628Z',ink)
  p.fill('M1118 573Q1190 568 1262 575Q1267 584 1255 585L1180 584Q1180 605 1155 609Q1122 611 1126 584Z',ink)
  p.fill('M944 620Q952 621 961 615Q956 625 944 625Z','#fffefa')
  p.fill('M1138 584Q1154 585 1163 583Q1160 596 1148 593Z','#fffefa')
 }
 p.stroke('M1039 654Q1058 626 1078 646',9,ink)
 p.spot(903,671,22,15,-.24,'#f7b966');p.spot(1218,635,23,15,-.18,'#f7b966')
 if(mood==='talk'){
  const d='M972 693Q1017 713 1049 686Q1071 675 1094 687Q1138 681 1167 663Q1141 725 1081 731Q1016 735 972 693Z'
  p.fill(d,'#a95355');p.stroke(d,9,ink)
 }else p.stroke('M973 691Q1014 712 1045 688Q1057 679 1073 684Q1106 699 1167 663M1055 720Q1073 718 1092 715',9,ink)
}
// Sandal sole, visible toes and two real curved ivory straps. Use the same
// sole envelope/ankle as the rig; no changes to planted-foot locomotion.
export function taeSandal(parent:T.Group,name:string){
 const f=sculpture(cloth)
 const sole=0xdac5a3,strap=0xf4e6ce
 f.rings(sole,[[0,.104,.145,0,.044],[.027,.115,.163,0,.041],[.039,.11,.156,0,.042]],18,.76)
 f.rings(taeSkin,[[.039,.10,.142,0,.046],[.065,.103,.15,0,.045],[.10,.084,.12,0,.025],[.141,.071,.077]],18,.8)
 f.rings(strap,[[.043,.11,.05,0,.124],[.074,.112,.052,0,.124],[.095,.093,.046,0,.12]],16,.8)
 f.rings(strap,[[.064,.033,.087,0,.046],[.10,.031,.074,0,.044],[.151,.023,.055,0,.012]],12,.8)
 return f.mesh(parent,name)
}
