import { spaces } from '../public/rooms.js'
import {box,ball,tube,rod,vault,solid,light,random,pi,material,shade,write} from './mesh.mjs'

const cream=material('f3e8d3',1), stone=material('dec5a6',1), pale=material('f9edd7',1)
const oak=material('b48253',2), walnut=material('694833',2), lightwood=material('d6ac7e',2)
const gold=material('c7964d',3), iron=material('302e24',3), porcelain=material('fcf5e6',3)
const green=material('475440',1), moss=material('617151',6), velvet=material('354837',6)
const linen=material('f4e7d4',6), sage=material('b9c1a5',6), water=material('579081',5)
const glow=material('ffdf9f',4), daylight=material('fff7dc',7), fire=material('ff7432',4)
const bronze=material('8b6b3a',3), dark=material('28281f'), leaves=material('576233')
const mirror=material('b2bcae',3), silk=material('ddd0b2',6)
const sides=[-1,1]
const repeat=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
function cabinet(x,y,z,w,d,h,c){
 box(x,y,z,w,d,h,c)
 solid(x,y,w,d)
}
function frame(x,y,z,w,h,t,c,vertical=false){
 for(const s of sides){
  box(x+(vertical?0:s*w/2),y+(vertical?s*w/2:0),z,t,t,h+t,c)
  box(x,y,z+s*h/2,vertical?t:w,vertical?w:t,t,c)
 }
}
function sconce(x,y,z=2.05){
 tube(x,y,z,.072,.36,glow)
 for(const s of sides)tube(x,y,z+s*.195,.085,.035,gold)
 tube(x,y,z-.27,.021,.15,gold)
 light(x,y,z,.96,1.85)
}
function pendant(x,y,z=2.8,ceiling=3.85,r=.34){
 tube(x,y,(z+ceiling)/2,.016,ceiling-z,gold)
 tube(x,y,z,r,.29,glow,r*.9,24)
 for(let s of sides)tube(x,y,z+s*.15,r*(s<0?1:.91),.022,gold)
 ball(x,y,z-.18,.05,.05,.06,gold)
 light(x,y,z-.23,6,6)
}
function lantern(x,y,z=2.8){
 tube(x,y,(z+3.85)/2,.014,3.85-z,bronze)
 for(const s of sides){
  for(const t of sides){
   box(x+.24*s,y+.24*t,z,.019,.019,.57,bronze)
   rod([x+.24*s,y+.24*t,z+.28],[x,y,z+.53],.019,bronze)
   tube(x+s*.11,y+t*.11,z,.025,.23,glow)
  }
  frame(x,y+s*.24,z,.48,.56,.02,bronze)
  frame(x+s*.24,y,z,.48,.56,.02,bronze,true)
 }
 light(x,y,z-.12,6.4,6.8)
}
function bouquet(x,y,z,size=1){
 const k=size
 tube(x,y,z+.14*k,.115*k,.28*k,gold,.17*k)
 tube(x,y,z+.025*k,.15*k,.05*k,bronze)
 ball(x,y,z+.4*k,.295*k,.16*k,.145*k,leaves)
 repeat(13,i=>{
  const a=i*2.4,r=.24*k*Math.sqrt(i/13)
  const u=x+r*Math.cos(a),v=y+r*Math.sin(a),w=z+(.6-i*.014)*k
  ball(u,v,w,.105*k,.1*k,.10*k,shade(cream,.93+random()*.14),7)
  if(size>1)repeat(6,j=>ball(u+Math.sin(j)*.092*k,v+Math.cos(j)*.092*k,w+.05*k,.052*k,.05*k,.049*k,pale,5))
 })
}
function tree(x,y,k=1){
 solid(x,y,.54*k,.54*k)
 tube(x,y,.31*k,.25*k,.62*k,stone,.4*k,24)
 tube(x,y,.59*k,.42*k,.08*k,pale,.418*k,24)
 tube(x,y,.643*k,.36*k,.025*k,walnut)
 rod([x,y,.62*k],[x-.1,y,1.95*k],.065*k,walnut)
 repeat(12,i=>{
  const a=i*2.4,r=(.42+random()*.25)*k,z=(1.45+i*.098)*k
  const u=x+Math.cos(a)*r,v=y+Math.sin(a)*r
  rod([x-.05,y,z-.53*k],[u,v,z],.026*k,walnut)
  repeat(38,()=>{
   const b=random()*pi*2,f=random()*.37*k
   ball(u+Math.cos(b)*f,v+Math.sin(b)*f,z+(random()-.42)*.55*k,.139*k,.059*k,.047*k,shade(leaves,.52+random()*.8),5,b)
  })
 })
}
function windowBay(x,y,width,dir,arch=false){
 const h=arch?3.32:3.15
 const depth=dir*.07
 box(x,y,.25+h/2,width,.054,h,daylight)
 const r=width/2
 if(arch){
  for(let i=0;i<30;i++){
   const a=pi*(i+.5)/30
   box(x+Math.cos(a)*r,y,.25+h+.67*Math.sin(a),Math.abs(Math.sin(a))*r*pi/30+.01,.05,1.34*Math.sin(a),daylight)
  }
  vault(x,y,.25+h,.16,1.34,r,.065,iron,false)
  for(const s of sides)rod([x,y+depth,h+.25],[x+s*r*.74,y+depth,h+1.13],.04,iron)
 }
 frame(x,y+depth,h/2+.25,width,h,.075,iron)
 for(const s of sides){
  box(x+s*width*.172,y+depth,h/2+.25,.039,.055,h,iron)
  box(x+s*(width*.5+.065),y,.25+h/2,.135,.22,h+.22,pale)
 }
 repeat(4,i=>box(x,y+depth,.25+(i+1)*h/5,width,.06,.034,iron))
 box(x,y,.2,width+.3,.35,.12,pale)
 light(x,y+dir*.42,2.3,9,6.8,1)
}
// Continuous partitions. Gaps correspond to the walkable connections in the plan.
function wall(vertical,fixed,from,to,doors=[],c=cream,height=3.9,panel=true){
 const part=(u,z,len,d,h,color,off=0)=>vertical?box(fixed+off,u,z,d,len,h,color):box(u,fixed+off,z,len,d,h,color)
 function span(a,b){
  const len=b-a,u=(a+b)/2
  if(len<=.001)return
  part(u,height/2,len,.15,height,c)
  solid(vertical?fixed:u,vertical?u:fixed,vertical?.15:len,vertical?len:.15)
  part(u,.105,len,.22,.21,shade(c,.87))
  part(u,height-.17,len,.28,.18,shade(c,1.09))
  part(u,height-.31,len,.215,.07,shade(c,1.04))
  if(!panel||len<.7)return
  part(u,.99,len,.21,.07,shade(c,1.08))
  const n=Math.max(1,Math.round(len/1.48))
  repeat(n,i=>{
   const center=a+(i+.5)*len/n
   for(const [z,h] of [[.59,.56],[2.29,2.06]]){
    for(const s of sides){
     part(center+s*(len/n-.21)/2,z,.031,.19,h,shade(c,1.07))
     part(center,z+s*h/2,len/n-.18,.19,.031,shade(c,1.07))
    }
   }
  })
 }
 let prev=from
 for(const [at,width=1.5] of doors){
  span(prev,at-width/2)
  const rise=Math.min(.77,width*.5)
  part(at,(height+2.24+rise)/2,width,.15,height-2.24-rise,c)
  vault(vertical?fixed:at,vertical?at:fixed,2.24,.235,rise,width/2,.11,c,vertical)
  repeat(30,i=>{
   const t=(i+.5)/15-1
   const gap=rise*(1-Math.sqrt(1-t*t))
   part(at+t*width/2,2.24+rise-gap*.5,width/30+.001,.149,gap+.02,c)
  })
  for(const s of sides){
   part(at+s*(width/2+.045),1.12,.116,.24,2.24,c)
   part(at+s*(width/2+.045),2.24,.18,.29,.12,shade(c,1.08))
  }
  prev=at+width/2
 }
 span(prev,to)
}
const east=(x,y1,y2,...opts)=>wall(true,x,y1,y2,...opts)
const north=(y,x1,x2,...opts)=>wall(false,y,x1,x2,...opts)
function shell(){
 north(0,0,54)
 north(41.3,0,54)
 east(0,0,41.3)
 east(54,0,41.3)
 north(7.2,0,54,[[7,1.9],[15.4],[27],[37.2]])
 for(const x of [14,25.7,35.7])east(x,0,7.2,x===25.7?[[3.6,1.8]]:[])
 north(8.9,0,54,[[12],[16.35,1.65],[22],[46.2],[53.1,1.35]])
 east(15.4,8.9,33.9,[[12],[17.9],[21],[28.1]])
 east(17.3,8.9,33.9,[[11],[16.2,1.9],[24,1.9],[32.2]],stone,4.2)
 for(const y of [16,19.6,22.3])north(y,0,15.4)
 east(7.7,16,19.6,[[17.9]])
 for(const y of [27.24,29.04]){
  const count=y===27.24?4:3
  north(y,0,15.4,Array.from({length:count},(_,i)=>[(i+.5)*15.4/count,1.26]))
  for(let i=1;i<count;i++)east(i*15.4/count,y===27.24?22.3:y,y===27.24?y:33.9)
 }
 north(13.2,17.3,40.3,[[19],[38.4]],stone,5.5,false)
 north(26.6,17.3,40.3,Array.from({length:5},(_,i)=>[19.6+i*4.6,1.82]),stone,5.5,false)
 north(30.5,17.3,40.3,[],stone)
 for(let i=1;i<5;i++)east(17.3+i*4.6,26.6,30.5,[],i===1?lightwood:stone)
 east(40.3,8.9,33.9,[[11.95,1.4],[16.4,2],[24.6,2.1],[32.2]],cream,4.3)
 east(52.2,8.9,33.9,[[14],[29.5]])
 north(11.1,40.3,52.2,[[46.25,1.8]])
 north(21.5,40.3,52.2,[[46.25,3.5]],green)
 north(33.9,0,54,[[16.35,1.6],[28.8,1.65],[46.25,2.2],[53.1,1.3]])
 north(35.6,0,54,[[12],[28.85],[37],[53.1,1.25]])
 east(24,35.6,41.3,[[38,2.1]])
 east(30,35.6,41.3,[[38,2.1]])
 for(const room of spaces){
  const {x,y,w,h,id}=room
  const wood=[1,2,7,9,17,18,19,22,23,24].includes(id)
  const cols=Math.ceil(w/3.5),rows=Math.ceil(h/3.6)
  box(x+w/2,y+h/2,-.085,w,h,.16,wood?material('c0946a',8):material('e2ceb3',9),0,0,.19)
  if(id===15)continue
  box(x+w/2,y+h/2,3.98,w,h,.2,cream)
  repeat(cols,i=>repeat(rows,j=>{
   const cx=x+(i+.5)*w/cols,cy=y+(j+.5)*h/rows
   if([1,18,22].includes(id))lantern(cx,cy)
   else if([0,2,7,9,16,17,19,23,24].includes(id))pendant(cx,cy,2.92,3.88,id===17?.54:.31)
   else {
    tube(cx,cy,3.836,.095,.028,glow)
    light(cx,cy,3.45,5.1,6)
   }
  }))
  if([0,1,2,17,18,22,23,24].includes(id)){
   for(let i=1;i<cols;i++)box(x+i*w/cols,y+h/2,3.74,.21,h,.28,cream)
   for(let j=1;j<rows;j++)box(x+w/2,y+j*h/rows,3.74,w,.2,.27,cream)
  }
 }
 for(const x of [2,5.3,8.6,11.9,16,19.7,23.4,27.6,30.75,33.9,38.5,43,47,51])windowBay(x,.125,2.18,1)
 for(const x of [2,5.4,8.8,12.2,15.6,19,22.1,27,32,35.5,39,42.5,46])windowBay(x,41.17,2.32,-1)
 for(let x=2;x<54;x+=5){
  if(Math.abs(x-27)>3) sconce(x,35.34)
  sconce(x,7.48)
 }
}

function cushion(x,y,z,w,d,h,c){
 box(x,y,z,w-.04,d-.04,h,c)
 for(const s of sides){
  ball(x,y+s*(d/2-.028),z,w*.49,.046,h*.495,c,10)
  ball(x+s*(w/2-.028),y,z,.046,d*.49,h*.495,c,10)
 }
}
function chaise(x,y){
 solid(x,y,2.05,.89)
 for(const i of sides)for(const j of sides)tube(x+i*.86,y+j*.34,.14,.029,.28,bronze)
 box(x,y,.275,2,.84,.095,walnut)
 cushion(x,y,.426,2,.86,.22,linen)
 box(x-.8,y,.695,.8,.24,.66,linen,pi/2,.13)
 ball(x-.58,y,.74,.16,.31,.265,velvet,18)
 for(const s of sides)ball(x-.44,y+.29*s,.62,.25,.105,.11,cream,12)
}
function poolHall(){
 vault(28.8,19.9,4.18,23.2,3.92,6.61,.3,stone)
 for(const x of [17.3,40.3])box(x,19.9,6.25,.16,13.4,4.2,stone)
 for(let i=0;i<=5;i++){
  const x=17.65+i*4.46
  vault(x,19.9,4.18,.34,3.72,6.36,.32,shade(stone,1.07))
  for(const s of sides){
   const y=19.9+s*6.36
   box(x,y,2.1,.65,.84,4.2,stone)
   for(const z of [3.12,3.22,3.35])box(x,y,z,.81,.96,.075,pale)
   for(const z of [.19,.42,3.96,4.12])box(x,y,z,.68,.68,z==.19?.38:.11,cream)
   sconce(x,y-s*.53,2.63)
   light(x,y-s*.64,2.67,2.25,2.65)
  }
  if(i<5){
   const center=x+2.23
   if(i>0&&i<4)windowBay(center,13.34,3.42,1,true)
   for(const s of sides)vault(center,19.9+s*6.23,3.22,.48,1.68,1.95,.22,stone,false)
   light(center,19.9,5.5,13,9,1)
   light(center,19.9,2.68,3,7,1)
  }
 }
 // Pool coping and brass stair rails
 const cx=28.8,cy=19.9
 box(cx,cy,.03,13.2,4.23,.05,water,0,0,.16)
 solid(cx,cy,13.2,4.23)
 for(const s of sides){
  box(cx,cy+s*2.21,.047,13.62,.2,.102,pale)
  box(cx+s*6.70,cy,.047,.2,4.24,.102,pale)
  box(cx,cy+s*2.1,.05,13.2,.04,.078,green)
  const y=cy+s*1.5
  rod([35.97,y,.08],[35.97,y,.88],.061,gold)
  rod([35.97,y,.88],[35.45,y,.88],.061,gold)
  rod([35.45,y,.88],[34.56,y,.29],.061,gold)
  rod([34.56,y,.29],[34.56,y,.04],.061,gold)
 }
 for(const x of [22,26.62,31.16,35.67]){
  chaise(x,14.83)
  chaise(x,25.12)
  for(const y of [15.15,24.84]){
   tube(x+1.41,y,.25,.05,.5,bronze)
   tube(x+1.41,y,.485,.34,.046,gold)
   bouquet(x+1.41,y,.51,.58)
  }
 }
 for(const y of [17.44,22.36]){
  tree(18.82,y,1.39)
  tree(39.12,y,1.01)
  for(const x of [20.42,36.93]){
   tube(x,y,.24,.12,.42,glow)
   for(const s of sides){
    frame(x,y+s*.165,.32,.33,.6,.025,bronze)
    frame(x+s*.165,y,.32,.33,.6,.025,bronze,true)
   }
   light(x,y,.56,.68,1.7)
  }
 }
 vault(17.84,cy,3.1,.56,2.36,2.42,.26,pale)
 for(const s of sides){
  box(17.84,cy+s*2.56,1.55,.56,.32,3.1,pale)
  sconce(18.22,cy+s*2.56)
 }
 tube(18.88,cy,.155,.8,.31,pale,.8,32)
 tube(18.88,cy,.45,.27,.35,stone,.19,24)
 bouquet(18.88,cy,.61,2.1)
 solid(18.88,cy,1.54,1.54)
 light(19.5,cy,2.72,3,4)
 for(const s of sides){
  tube(20.21,cy+s*1.72,.3,.105,.55,glow)
  sconce(18,cy+s*1.67,1.81)
  light(18.33,cy+s*1.67,1.75,1.6,2.42)
 }
 for(let i=0;i<2;i++){
  const x=19.6+i*4.6,c=i?stone:lightwood
  box(x,30.35,1.86,4.42,.12,3.69,c)
  if(!i)repeat(46,j=>box(x-2.12+j*.094,30.23,1.82,.078,.16,3.64,shade(oak,1+random()*.24)))
  for(let j=0;j<2;j++){
   const y=29.22+j*.68,z=.22+j*.23
   cabinet(x,y,z,4.26,.69,z*2,c)
   box(x,y-.34,z*2-.09,4.21,.024,.04,glow)
   if(!i)repeat(8,t=>box(x,y-.28+t*.08,z*2+.026,4.18,.068,.055,oak))
  }
  for(const s of sides){
   sconce(x+s*1.56,30)
   for(let j=0;j<3;j++)box(x+s*1.37,29.85,1.03+j*.09,.56,.35,.078,linen)
  }
 }
 // Rain and cold stations
 tube(28.8,28.7,3.27,.53,.09,gold,.53,32)
 tube(28.8,28.7,3.64,.04,.72,gold)
 repeat(58,i=>box(28.8+.465*Math.cos(i*2.4),28.7+.465*Math.sin(i*2.4),1.68,.006,.006,3.1,mirror))
 cabinet(33.4,29.04,.32,3.29,2.18,.64,pale)
 box(33.4,29.04,.654,2.88,1.8,.034,water)
 for(const s of sides)sconce(33.4+s*1.27,30.22)
 tube(38,28.84,.44,.36,.88,stone,.23)
 tube(38,28.84,.94,.23,.38,porcelain,.65,32)
 repeat(65,()=>ball(38+random()*.75-.38,28.84+random()*.7-.35,1.13+random()*.09,.09,.1,.09,cream,5))
 solid(38,28.84,1.22,1.22)
}


function chair(x,y,dir=1,c=linen,wide=.55){
 solid(x,y,wide,.58)
 for(const i of sides)for(const j of sides)box(x+i*(wide*.41),y+j*.21,.22,.036,.036,.45,walnut)
 box(x,y,.46,wide,.55,.125,c)
 box(x,y+dir*.25,.76,wide,.108,.63,c,0,-dir*.09)
 for(const i of sides)box(x+i*wide*.47,y+dir*.25,.766,.018,.117,.57,gold)
}
function table(x,y,z,w,d,finish=walnut){
 cabinet(x,y,z-.044,w,d,.088,finish)
 for(const s of sides)for(const t of sides){
  tube(x+s*(w*.5-.12),y+t*(d*.5-.12),z*.47,.034,z*.94,walnut,.062,8)
  tube(x+s*(w*.5-.12),y+t*(d*.5-.12),.046,.04,.092,gold,.04,8)
 }
}
function bottles(x,y,z,n){
 repeat(n,i=>{
  const u=x+i*.14,h=.085+random()*.14
  tube(u,y,z+h*.5,.05,h,[cream,green,bronze,porcelain][i%4],.048,8)
  tube(u,y,z+h+.023,.033,.047,gold,.034,8)
  box(u,y+.05,z+h*.5,.07,.005,.052,linen)
 })
}
function bookcase(x,y,w,retail=false,c=green){
 cabinet(x,y,1.6,w,.36,3.2,c)
 for(const s of sides)box(x+s*(w/2-.044),y+.19,1.59,.08,.39,3.18,shade(c,1.12))
 for(let row=0;row<6;row++){
  const z=.72+row*.414
  box(x,y+.12,z,w,.55,.042,shade(c,1.26))
  if(retail)bottles(x-w/2+.24,y+.275,z+.022,Math.floor((w-.38)/.14))
  else{
   for(let u=x-w/2+.15;u<x+w/2-.14;u+=.098){
    const h=.24+random()*.13
    const color=[cream,oak,walnut,green,linen,sage,bronze,velvet][Math.floor(random()*8)]
    box(u,y+.209,z+h/2+.02,.089,.24,h,color)
    box(u,y+.333,z+h*.68,.074,.008,.014,gold)
   }
  }
 }
 box(x,y,3.22,w+.14,.53,.13,shade(c,1.15))
 frame(x,y+.19,.377,w-.16,.51,.028,shade(c,1.33))
}
function art(x,y,z=2.3){
 box(x,y,z,2,.064,1.5,material('ffffff',10))
 frame(x,y+.04,z,2.06,1.56,.09,gold)
 frame(x,y-.04,z,2.06,1.56,.09,gold)
}
function tableLamp(x,y,z){
 tube(x,y,z+.25,.021,.5,gold)
 tube(x,y,z+.034,.127,.068,bronze)
 tube(x,y,z+.51,.22,.26,glow,.106)
 light(x,y,z+.43,.8,2.4)
}
function arrival(){
 cabinet(26.45,37.22,.515,3.25,.78,1.03,green)
 box(26.45,37.22,.085,3.32,.82,.16,gold)
 box(26.45,37.22,1.052,3.46,.93,.09,pale)
 for(let i=0;i<4;i++)frame(25.28+i*.78,37.627,.55,.663,.655,.028,shade(green,1.27))
 for(const s of sides){
  tableLamp(26.45+s*1.34,37.34,1.1)
  sconce(26+s*1.56,35.89)
 }
 bouquet(25.84,37.24,1.1,1.18)
 art(26,35.77)
 box(27.02,37.19,1.155,.55,.2,.107,velvet)
 tree(24.84,40.32,.94)
 tree(29.13,40.32,.94)
 for(const x of [1.75,4.7,7.65,15.4,18.4,21.5])bookcase(x,35.89,2.72,true)
 for(const x of [3,7.7,13,18.7]){
  table(x,38.64,.89,2.7,1.12,oak)
  bouquet(x,38.64,.9,1.35)
  for(const s of sides)repeat(3,j=>{
   const u=x+s*.92,v=38.28+j*.35
   box(u,v,1.056,.37,.3,.305,j===1?green:cream)
   box(u,v,1.217,.39,.32,.036,gold)
   box(u,v,1.237,.058,.32,.009,sage)
  })
 }
 tree(1,40)
 cabinet(21.26,36.98,.51,2.7,.68,1.02,green)
 box(21.26,36.98,1.043,2.82,.8,.074,cream)
 // Bistro banquette, marble service island and pâtisserie
 for(const x of [33,36,39,42,45]){
  cabinet(x,40.76,.285,2.95,.71,.57,velvet)
  box(x,41,1.01,2.95,.21,.95,velvet)
  for(let j=0;j<11;j++)box(x-1.33+j*.266,40.86,1.01,.024,.028,.9,moss)
  for(const s of sides){
   const u=x+s*.66
   tube(u,39.83,.4,.09,.8,bronze)
   tube(u,39.83,.8,.48,.055,pale,.48,22)
   solid(u,39.83,.92,.92)
   chair(u,39.02,-1,sage)
   bouquet(u+.22,39.92,.84,.42)
   if(s===1){
    for(let k=0;k<3;k++){
     tube(u-.08,39.8,.87+k*.125,.19-k*.033,.017,porcelain)
     repeat(5,j=>ball(u-.08+Math.cos(j*1.257)*(.119-.018*k),39.8+Math.sin(j*1.257)*(.119-.018*k),.911+k*.125,.046,.043,.037,k===2?material('ac3830'):lightwood,6))
    }
    tube(u-.08,39.8,1.046,.011,.42,gold)
   }else tube(u,39.7,.894,.075,.132,porcelain)
  }
 }
 cabinet(40.8,36.94,.51,6.3,.86,1.02,green)
 box(40.8,36.94,1.05,6.45,1,.085,pale)
 for(let j=0;j<7;j++){
  frame(38.12+j*.89,37.383,.55,.77,.77,.029,moss)
  tube(38.12+j*.89,37.86,.36,.048,.72,bronze)
  tube(38.12+j*.89,37.86,.74,.22,.11,velvet)
 }
 box(39.3,36.97,1.38,1.03,.47,.6,iron)
 for(const x of [40.8,42,43.2]){
  tube(x,36.98,1.2,.032,.24,gold)
  tube(x,36.98,1.339,.38,.033,porcelain)
  repeat(8,i=>ball(x+Math.sin(i*.8)*.21,36.98+Math.cos(i*.8)*.21,1.43,.104,.074,.062,oak,8,i))
 }
 east(47.34,35.6,41.3,[[38.4]],cream)
 cabinet(50.9,40.77,.49,5.85,.75,.98,mirror)
 cabinet(51,36.26,.5,3.2,.8,1,mirror)
 box(50.9,40.71,2.38,3.24,1.13,.42,mirror)
 for(let i=0;i<6;i++)tube(49.62+i*.5,40.72,1,.19,.036,iron)
}

function hearth(x,y){
 cabinet(x,y,1.7,3.34,.53,3.4,green)
 box(x,y,1.32,3.7,.91,.15,pale)
 box(x,y,.68,2.52,.56,1.24,iron)
 box(x,y,.069,3.34,1.06,.14,stone)
 for(const s of sides){
  box(x+s*1.4,y,.737,.35,.73,1.13,pale)
  box(x+s*1.4,y,1.19,.45,.83,.16,stone)
  sconce(x+s*1.44,y+.53)
 }
 repeat(18,i=>{
  const h=.12+random()*.39
  ball(x-.99+i*.115,y+.34,h/2+.15,.081,.056,h/2,i%2?fire:glow,7)
 })
 art(x,y+.33)
 light(x,y+.72,.46,1.46,2.77)
}
function lounge(x,y,dir){
 cabinet(x,y,.28,2.26,.93,.31,velvet)
 box(x,y+dir*.423,.66,2.31,.19,.81,velvet)
 for(const s of sides){
  cushion(x+s*.51,y,.49,1,.77,.185,moss)
  cushion(x+s*1.07,y,.59,.19,.94,.346,velvet)
  ball(x+s*.76,y+dir*.18,.79,.293,.137,.29,s===1?linen:sage,14,s*.25)
 }
}
function club(){
 // Hearth wall, built-ins, game table and pocket doors
 hearth(44,11.54)
 for(const x of [41.5,48.3,50.78])bookcase(x,11.42,x===41.5?1.55:2.26)
 for(const x of [41.6,50.8])tree(x,19.95)
 box(44.32,16.6,.009,6.47,5.46,.023,material('c0a680',6))
 frame(44,12.04,2.35,2.15,1.63,.04,bronze)
 lounge(44.4,18.46,1)
 for(const x of [43.16,45.65])chair(x,14.62,-1,silk,.86)
 table(44.38,16.55,.462,2.22,1.02,walnut)
 bouquet(44.48,16.55,.475,.73)
 table(49,16.8,.76,2.07,1.4)
 for(const s of sides)for(const t of sides)chair(49+t*.47,16.8+s*1.04,s,sage)
 repeat(32,i=>box(48.54+(i%8)*.126,16.55+Math.floor(i/8)*.132,.788,.094,.109,.04,i%2?porcelain:green))
 for(const s of sides){
  const x=46.25+s*2.82
  box(x,21.5,1.59,1.97,.34,3.18,green)
  for(const y of [21.31,21.69]){
   frame(x,y,2.11,1.55,1.63,.052,moss)
   frame(x,y,.66,1.55,.79,.052,moss)
   box(x-s*.75,y,1.07,.058,.078,.38,gold)
  }
 }
 // Salon table for twenty
 hearth(50,21.95)
 table(46.28,27.56,.793,1.53,7.4,walnut)
 for(let i=0;i<10;i++){
  const y=24.31+i*.723
  for(const s of sides){
   const x=46.28+s*.51
   const seat=46.28+s*1.13
   solid(seat,y,.58,.59)
   for(const a of sides)for(const b of sides)box(seat+.23*a,y+.21*b,.219,.039,.039,.438,walnut)
   box(seat,y,.467,.58,.59,.126,linen)
   box(seat+s*.24,y,.788,.1,.59,.72,linen)
   tube(x,y,.822,.176,.04,gold)
   tube(x,y,.85,.154,.02,porcelain)
   box(x,y,.872,.21,.086,.018,sage)
   for(const a of sides)box(x,y+a*.207,.81,.19,.021,.014,gold)
   tube(x-s*.164,y+.176,.918,.008,.227,bronze)
   tube(x-s*.164,y+.176,1.01,.044,.11,porcelain,.055,9)
  }
  if(i%2)bouquet(46.28,y,.813,.86)
  else {
   tube(46.28,y,.98,.027,.36,gold)
   tube(46.28,y,1.23,.026,.24,glow)
   light(46.28,y,1.41,.32,1.42)
  }
 }
 for(const y of [23.35,27.5,31.92]){
  tree(41.34,y,.96)
  sconce(51.97,y)
 }
 for(const x of [43.18,49.34])east(x,8.9,11.1,[[10,1.16]])
 table(46.26,9.79,.76,2.8,.77)
 for(const x of [41.76,50.7]){
  table(x,9.34,.73,1.66,.46)
  chair(x,10.21)
 }
 for(const y of [12,19,24,32])cabinet(53.69,y,.49,.43,2.85,.98,mirror)
}
function therapy(x,y,kind){
 const ritual=kind==='vichy'||kind==='head'
 const facing=y<27?1:-1
 const back=ritual?16.4:y-2.04*facing
 const cx=ritual?x-1.65:x
 cabinet(cx,back,.426,2.7,.56,.85,lightwood)
 box(cx,back,.889,2.8,.653,.088,cream)
 for(const s of sides){
  sconce(cx+s*1.16,back+.41*facing)
  frame(cx+s*.628,back+.29*facing,.44,1.08,.636,.031,oak)
 }
 box(cx,back+.11*facing,1.96,1.45,.084,1.84,kind==='vichy'?green:mirror)
 vault(cx,back+.22*facing,2.28,.22,.65,.78,.08,gold,false)
 bottles(cx-.41,back+.12*facing,.946,6)
 bouquet(cx+.82,back,.936,.78)
 // Padded therapy table with layered linen and a blanket
 cabinet(x,y,.379,.81,1.87,.44,oak)
 cushion(x,y,.72,1.02,2.13,.29,kind==='vichy'?velvet:linen)
 if(kind!=='vichy'){
  box(x,y+facing*.415,.882,1.045,.67,.044,moss)
  for(const s of sides)box(x+s*.514,y+facing*.415,.662,.054,.67,.47,moss)
 }
 ball(x,y-facing*.78,.914,.383,.217,.107,cream,14)
 if(kind==='aesthetic'){
  cabinet(x+.91,y-.36,.55,.41,.53,1.1,porcelain)
  box(x+.91,y-.36,1.36,.47,.114,.42,iron)
  box(x+.91,y-.296,1.36,.374,.023,.303,mirror)
  tube(x+.91,y-.36,1.1,.046,.41,gold)
 }
 if(kind==='vichy'){
  tube(x+.7,y,1.07,.054,2.14,gold)
  rod([x+.7,y,2.09],[x,y,2.09],.078,gold)
  box(x,y,2.09,.078,2,.078,gold)
  repeat(7,i=>tube(x,y-.83+i*.28,1.99,.082,.105,gold,.047))
 }
 if(kind==='head'){
  tube(x,y-.929,.91,.387,.24,porcelain,.428,26)
  vault(x,y-.9,1.09,.05,.33,.35,.036,gold,false)
 }
}
function wellness(){
 repeat(4,i=>therapy((i+.5)*3.85,24.97,i===3?'aesthetic':'signature'))
 repeat(3,i=>therapy((i+.5)*15.4/3,31.33,i===2?'aesthetic':'signature'))
 therapy(4.33,17.87,'head')
 therapy(11.54,17.87,'vichy')
 for(let i=0;i<6;i++){
  let x=18.5+1.48*i
  chair(x,30.99,-1,linen,.924)
  for(const s of sides)box(x+s*.449,31,.61,.136,.62,.29,silk)
  tube(x,31.67,.171,.25,.311,porcelain,.37,22)
  tube(x,31.67,.34,.284,.018,mirror)
  solid(x,31.67,.65,.65)
  x=30.96+1.46*i
  table(x,31.87,.76,1.16,.51,lightwood)
  bottles(x-.36,31.84,.777,5)
  for(const s of sides)chair(x,31.87+s*.63,s,linen)
 }
 tree(39.52,31.16,.69)
 repeat(24,i=>{
  const x=23.7+i*.55
  cabinet(x,9.32,1.29,.526,.61,2.58,i%2?sage:green)
  box(x+.155,9.645,1.23,.041,.08,.234,gold)
 })
 for(const x of [23,28,33]){
  cabinet(x,12.67,.465,3.46,.79,.93,shade(oak,1.15))
  box(x,13.01,1.935,3.15,.062,1.64,mirror)
  for(const s of sides){
   tube(x+s*.83,12.63,.984,.207,.145,porcelain,.27)
   sconce(x+s*1.64,12.91)
  }
 }
 for(const x of [2,5,8,11]){
  cabinet(x,20.13,1.16,2.79,.68,2.32,lightwood)
  cabinet(x,21.92,.5,2.79,.5,1,mirror)
 }
}
function movement(){
 for(let row=0;row<2;row++){
  for(let j=0;j<6;j++){
   const x=1.27+j*2.28,y=1.86+row*3.21
   solid(x,y,.85,2.26)
   for(const s of sides){
    box(x+.39*s,y,.351,.081,2.28,.161,lightwood)
    box(x,y+1.1*s,.351,.84,.089,.165,lightwood)
    for(const t of sides)box(x+.36*s,y+.97*t,.184,.118,.12,.364,oak)
    tube(x+s*.306,y-.98,.674,.023,.604,iron)
    rod([x+s*.306,y-.98,.951],[x+s*.19,y+.41,.526],.016,walnut)
    box(x+s*.17,y-.406,.56,.126,.188,.19,velvet)
    rod([x+s*.354,y+.73,.462],[x+s*.354,y+.94,.798],.038,iron)
   }
   box(x,y+.054,.446,.72,1.23,.114,velvet)
   box(x,y+.94,.798,.781,.066,.073,iron)
  }
 }
 for(const [a,b] of [[14,25.7],[25.7,35.7]]){
  for(const y of [1.79,4.53])repeat(5,i=>{
   const x=a+1.93+(i+.3)*(b-a-2.4)/5
   box(x,y,.025,.73,1.88,.04,i%2?sage:moss)
   tube(x+.22,y-.74,.165,.047,.277,bronze)
   box(x-.11,y-.76,.103,.21,.28,.15,oak)
  })
  box((a+b)/2+.96,7.065,1.68,b-a-2.44,.073,2.955,mirror)
  box((a+b)/2+.96,6.76,1.14,b-a-2.41,.071,.075,oak)
  for(const y of [1.67,5.5])box(b-.122,y,1.71,.06,3.097,3.26,mirror)
 }
 // Rowing and cable equipment, light bed and dry float
 for(const x of [2,4.12,6.24]){
  cabinet(x,9.53,1.237,.85,.46,2.475,oak)
  repeat(9,j=>box(x,9.82,.44+j*.22,.761,.091,.058,lightwood))
  box(x,10.57,.44,.57,1.09,.196,iron)
  solid(x,10.57,.6,1.11)
 }
 cabinet(4.49,13.19,.249,3.09,.536,.26,oak)
 ball(3.43,13.19,.511,.43,.38,.32,mirror)
 box(5.24,13.19,.45,.41,.56,.196,velvet)
 cabinet(9.04,14.38,.41,2.84,1.19,.83,porcelain)
 box(9.04,14.38,.845,2.58,1,.053,fire)
 box(9.04,14.83,1.44,2.8,.28,1.17,oak)
 repeat(11,i=>box(9.04,14.669,1+i*.082,2.54,.025,.042,fire))
 cabinet(12.63,14.43,.345,2.88,1.23,.69,porcelain)
 box(12.63,14.43,.712,2.54,1.04,.065,mirror)
 tree(14.41,9.98)
 for(const x of [39.65,44.53,49.41]){
  table(x,2,.76,3.26,.91,oak)
  chair(x,2.83)
  box(x,2,1.133,.813,.08,.511,iron)
  cabinet(x,6.68,1.1,2.84,.51,2.2,green)
 }
}

shell()
poolHall()
arrival()
wellness()
club()
movement()
write()
