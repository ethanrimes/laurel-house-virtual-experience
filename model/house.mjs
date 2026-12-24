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
  repeat(16,()=>{
   const b=random()*pi*2,f=random()*.37*k
   ball(u+Math.cos(b)*f,v+Math.sin(b)*f,z+(random()-.42)*.41*k,.13*k,.046*k,.038*k,shade(leaves,.65+random()*.85),5,b)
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
 box(x-.8,y,.695,.24,.8,.66,linen,pi/2,-.13)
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
   box(x,y,2.1,.53,.5,4.2,stone)
   for(const z of [.19,.42,3.96,4.12])box(x,y,z,.68,.68,z==.19?.38:.11,cream)
   sconce(x,y-s*.35,2.63)
  }
  if(i<5){
   const center=x+2.23
   if(i>0&&i<4)windowBay(center,13.34,3.42,1,true)
   for(const s of sides)vault(center,19.9+s*6.23,3.22,.48,1.68,1.95,.22,stone,false)
   light(center,19.9,5.5,24,10,1)
   light(center,19.9,2.68,5,8,1)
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
  tree(18.82,y,1.21)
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
 light(19.5,cy,2.72,6,4)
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

shell()
poolHall()
write()
