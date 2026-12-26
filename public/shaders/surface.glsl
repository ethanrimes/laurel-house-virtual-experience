// Shared world-space finishes. The WebGL and Unreal paths sample the same atlas.
vec3 p=Pos*.01;
float across=p.y;
// Rooms with no outside wall keep the warm colour of their lamps.
bool inner=(p.y>8.9&&p.y<33.)||(p.y<8.9&&(p.x<35.7||p.y>7.2));
// Finishes in the spa wing follow the first plan. See plan() in rooms.js.
if(p.y>8.9&&p.y<33.)p.y=8.9+(p.y-8.9)/.964;
vec3 n=normalize(Norm);
vec3 v=normalize(Eye);
vec3 c=Tint.rgb;
int style=int(Surface.x+.5);
vec2 q=abs(n.z)>.65?p.xy:vec2(abs(n.x)>.7?p.y:p.x,p.z);
// Joinery oak: the same timber with its grain running upright.
// Pale oak for the built-in cabinets: the same upright grain in a lighter finish.
bool pale=style==33;
if(style==24||pale){q=q.yx;style=2;}
// Cedar boards for the sauna, lapped along the wall and across the ceiling.
float board=1.;
if(style==27){
 float run=q.y/.112;
 board=.95+.09*fract(sin(floor(run)*17.31)*4375.85);
 board*=1.-.30*smoothstep(.470,.495,abs(fract(run)-.5));
 q.x+=1.7*floor(run);
 style=2;
 board*=1.22;
}
float grit=fract(sin(dot(floor(q*435.),vec2(12.9898,78.233)))*43758.5453)-.5;
float rim=pow(clamp(1.-abs(dot(n,v)),0.,1.),3.);
vec2 uv=abs(fract(q*.21)*2.-1.)*.491+.004;
vec3 tex=atlas(uv);
bool hall=p.x>17.16&&p.x<40.42&&p.y>13.12&&p.y<26.68;
// Architectural whites keep neutral diffuse light. Keep the baked occlusion,
// stone relief and whitewashed timber grain without applying the warm grade.
if(style>=16&&style<=18){
 float whiteValue=.40+.575*c.r;
 if(style==17)whiteValue*=.90+.13*tex.r;
 if(style==18)whiteValue*=.85+.23*atlas(.004+abs(fract(q*vec2(.14,.38))*2.-1.)*.49+vec2(0.,.5)).r;
 vec3 softWhite=c/max(c.r,.01);
 if(inner&&style==16){
  // Millwork and ceilings read as a soft white in lamplit rooms too, not as beige.
  whiteValue=(whiteValue-.40)*.99+.42;
  c=whiteValue*mix(vec3(1.,.99,.96),softWhite,.42)*vec3(1.005,.982,.932)*(1.+.014*grit);
 }else if(inner){
  whiteValue=whiteValue-.40+.17+.24*c.r;
  c=whiteValue*mix(vec3(1.,.996,.986),c/max(c.r,.01),.8)*vec3(1.,.978,.93)*(1.+.014*grit);
 }else c=vec3(whiteValue,whiteValue*.996,whiteValue*.986)*(1.+.014*grit);
 // Millwork paint is a soft white in the manner of White Dove, never a stark one.
 if(style==16&&!inner)c*=vec3(1.015,.977,.90);
}
// Warm hidden light on the ceiling of the Welcome Gallery, beside each crown.
if(style==16&&n.z<-.9&&p.z>3.85&&across>33.1&&across<35.5){
 float glow=1.-smoothstep(.0,.72,min(across-33.075,35.525-across)-.17);
 c=mix(c*vec3(.955,.945,.925),vec3(1.,.905,.715),glow*.82);
}
// Laurel House forest green, one paint for walls and all joinery.
if(style==19&&inner)c=vec3(.90,1.,.62)*(.05+c.g*1.32)*(1.+.02*grit);
else if(style==19)c=vec3(.93,1.,.57)*(.03+c.g*.98)*(1.+.02*grit);
// Honed limestone keeps its veining and loses the orange travertine cast.
tex=mix(vec3(1.,1.,1.)*dot(tex,vec3(.35,.45,.20)),tex,.22);
if(style==1||style==9||style==15){
 vec2 fine=abs(fract(q*.53)*2.-1.)*.491+.004;
 float textureMix=style==9?.39:(style==15?.46:(hall?.68:.12));
 c*=mix(vec3(1.,1.,1.),tex*1.36,textureMix*.72);
 c*=.91+.22*atlas(fine).r+.045*grit;
 // Large dressed blocks on the bath walls.
 if(style==15&&abs(n.z)<.5&&p.x>17.3&&p.x<40.3&&p.y>13.2&&p.y<30.5){
  vec2 course=q/vec2(1.24,.62);
  course.x+=fract(floor(course.y)*.5);
  vec2 joint=abs(fract(course)-.5);
  c*=.965+.06*fract(sin(dot(floor(course),vec2(12.9,78.2)))*4375.85);
  c*=1.-.13*smoothstep(.4955,.4985,max(joint.x*1.0015,joint.y));
 }
 if(style==9&&n.z>.6){
  vec2 tile=abs(fract(q/vec2(1.04,.78))-.5);
  c*=1.-.22*smoothstep(.495,.5,max(tile.x,tile.y));
  if(inner)c*=vec3(1.07,1.045,1.);
  // The caldarium floor stays a pale limestone under its candlelight.
  if(hall)c*=vec3(1.06,1.095,1.17);
 }
}
if(style==2||style==8||style==32){
 if(style==32){
  // Wide plank: nine inches across, long random lengths, with a fine eased joint.
  float row=floor(q.y/.23);
  float along=q.x/2.6+fract(sin(row*12.9898)*4375.85);
  float board=fract(sin(row*17.3+floor(along)*41.7)*2357.11);
  float near=clamp(1.3-length(Eye)*.0011,.15,1.);
  vec2 gap=abs(vec2(fract(along),fract(q.y/.23))-.5);
  float edge=min((.5-gap.x)*2.6,(.5-gap.y)*.23);
  c*=(.90+.17*board)*(1.-near*.30*(1.-smoothstep(.0010,.0034,edge)));
  q+=board*vec2(7.1,3.7);
 }
 if(style==8){
  q=vec2(q.x+q.y,q.y-q.x)*.7071;
  vec2 plank=floor(q/.16);
  if(fract((plank.x+plank.y)*.125)<.5)q=q.yx;
  c*=.89+.18*fract(sin(floor(q.y/.16)*13.)*235.61);
  c*=1.-.22*step(.986,fract(q.y/.16));
 }
 vec3 wood=atlas(.004+abs(fract(q*vec2(.14,.38))*2.-1.)*.49+vec2(0.,.5));
 if(style==8||style==32){
  // Keep plank shading and a fine open grain.
  float oakLight=(.095+.90*c.r)*(.81+.37*wood.r+.022*grit);
  // Natural oak, a touch warm.
  vec3 natural=vec3(.885,.752,.585);
  c=inner?natural*oakLight*mix(vec3(1.,1.,1.),c/max(c.r,.01)*vec3(1.,1.10,1.31),.85):natural*oakLight;
 }else if(pale)c=vec3(1.,.925,.815)*(.10+.93*c.r)*(.84+.32*wood.r+.018*grit)*mix(vec3(1.,1.,1.),c/max(c.r,.01)*vec3(1.,1.07,1.18),.8);
 else c*=mix(vec3(1.04,1.02,.99),.56+wood*vec3(.66,.96,1.50),.30+.70*smoothstep(.86,.40,c.r));
}
// Small stone mosaic. The joints soften with distance so they never shimmer.
// Limestone and marble mosaic stay pale and neutral under warm lamps.
if(inner&&(style==15||style==9||style==25))c*=vec3(1.13,1.18,1.28);
if(style==25){
 vec2 m=q/.036;
 float nearby=clamp(1.25-length(Eye)*.0019,0.,1.);
 vec2 joint=abs(fract(m)-.5);
 c*=1.+nearby*(.20*fract(sin(dot(floor(m),vec2(12.9,78.2)))*4375.85)-.10);
 c*=1.-nearby*.30*smoothstep(.41,.47,max(joint.x,joint.y));
 c+=c*rim*.22;
}
// Tall glazed tile in house green with fine gilded joints.
if(style==26){
 vec2 m=q/vec2(.078,.30);
 float light=c.g*2.15;
 float each=fract(sin(dot(floor(m),vec2(12.9,78.2)))*4375.85);
 vec2 f=fract(m);
 float bow=f.x-.42+.10*sin(q.y*2.6+each*6.);
 c=vec3(.250,.276,.136)*light*(.80+.40*each);
 c+=vec3(1.,.92,.74)*light*(.055*exp(-bow*bow*60.)+.30*rim);
 float joint=min(min(f.x,1.-f.x)*.078,min(f.y,1.-f.y)*.30);
 c=mix(vec3(.62,.49,.29)*light,c,smoothstep(.0012,.0030,joint));
}
// Soft camel leather: a fine pebbled grain, a little unevenness in the dye, and a low sheen.
if(style==47){
 float nearby=clamp(1.5-length(Eye)*.0022,0.,1.);
 vec2 m=q/.0052;
 float grain=sin(m.x*2.1+1.7*sin(m.y*1.3))*sin(m.y*2.3+1.5*sin(m.x*1.1));
 float dye=sin(q.x*9.+2.*sin(q.y*7.))*sin(q.y*11.+1.6*sin(q.x*5.));
 c*=vec3(1.01,.985,.945)*(1.+.055*grain*nearby+.045*dye);
 c+=c*vec3(1.,.93,.82)*(.75*rim);
}
// Baked goods brown unevenly, with a fine crumb. Fruit has a softer mottle and a little shine.
if(style==49||style==50){
 vec3 a=p*61.;
 float blotch=.5+.25*sin(a.x*2.3+2.1*sin(a.z*1.7+a.y))+.25*sin(a.y*2.9+1.9*sin(a.x*1.3-a.z*2.1));
 float speck=fract(sin(dot(floor(p*1100.),vec3(12.9,78.2,37.7)))*43758.5)-.5;
 float nearby=clamp(1.6-length(Eye)*.0032,0.,1.);
 if(style==49){
  c=mix(c*vec3(.84,.74,.62),c*vec3(1.07,1.05,1.),smoothstep(.10,.80,blotch));
  c*=1.+.20*speck*nearby;
  c+=c*(.35*rim)+.07*pow(max(0.,dot(reflect(-v,n),normalize(vec3(.2,-.4,.9)))),14.);
 }else{
  c*=.86+.20*blotch;
  c*=1.+.09*speck*nearby;
  c+=c*(.30*rim)+.16*pow(max(0.,dot(reflect(-v,n),normalize(vec3(.2,-.4,.9)))),26.);
 }
}
// Penny rounds in green glass, matched to the tall tile, with pale sage joints.
if(style==46||style==54){
 float light=c.g*2.15;
 vec2 g=q;
 // On the heated loungers the rows follow the curve of the seat, so every round stays round.
 if(n.z>.65&&p.z>.1&&p.y<15.7){
  float a=p.y-13.58;
  g.y=a+.274*clamp(a-.09,0.,.19)+.437*clamp(a-.28,0.,.30)+.136*clamp(a-.58,0.,.26)+.058*clamp(a-1.08,0.,.26)+.166*clamp(a-1.58,0.,.20)+1.16*clamp(a-1.78,0.,.12)+2.8*clamp(a-1.90,0.,.03);
 }
 g/=.030;
 vec2 m=vec2(g.x,g.y/1.7320508);
 vec2 cella=floor(m);
 vec2 cellb=floor(m+.5)+vec2(.37,.61);
 vec2 fa=(m-cella-.5)*vec2(1.,1.7320508);
 vec2 fb=(m+.5-floor(m+.5)-.5)*vec2(1.,1.7320508);
 bool first=dot(fa,fa)<dot(fb,fb);
 vec2 f=first?fa:fb;
 float each=fract(sin(dot(first?cella:cellb,vec2(12.9,78.2)))*4375.85);
 float r=length(f);
 float nearby=clamp(1.5-length(Eye)*.0016,0.,1.);
 vec3 glassy=vec3(.250,.276,.136)*light*(.84+.34*each);
 vec3 distant=vec3(.283,.310,.170);
 // The loungers mix three lighter greens: fern, sage and celadon.
 if(style==54){
  glassy=(each<.34?vec3(.40,.455,.265):(each<.70?vec3(.545,.60,.40):vec3(.72,.765,.565)))*light*(.92+.20*fract(each*7.3));
  distant=vec3(.545,.595,.405);
 }
 // Each round is slightly domed: a bright spot near the top and a deeper edge.
 vec2 spot=f-vec2(-.13,.15);
 glassy*=1.10-.55*r*r*2.;
 glassy+=vec3(1.,.95,.80)*light*(.16*exp(-dot(spot,spot)*75.)+.26*rim);
 vec3 joint=vec3(.47,.50,.36)*light*.82;
 vec3 tiles=mix(glassy,joint,smoothstep(.435,.475,r));
 c=mix(distant*light*(1.+.9*rim),tiles,nearby);
}
// Small square tiles in warm ivory, each hand painted with a green quatrefoil, for the Salon bar.
if(style==41){
 vec2 m=q/.106;
 float each=fract(sin(dot(floor(m),vec2(12.9,78.2)))*4375.85);
 vec2 a=abs(fract(m)-.5);
 vec2 d=vec2(a.x+a.y,a.x-a.y)*.7071;
 float ink=1.-smoothstep(.80,1.12,length(vec2((d.x-.165)/.115,d.y/.052)));
 ink=max(ink,1.-smoothstep(.80,1.15,length(vec2((max(a.x,a.y)-.285)/.062,min(a.x,a.y)/.027))));
 ink=max(ink,1.-smoothstep(.026,.040,length(a)));
 vec2 corner=vec2(.5,.5)-a;
 ink=max(ink,1.-smoothstep(.010,.024,abs(length(corner)-.175)));
 ink=max(ink,1.-smoothstep(.040,.062,length(corner-vec2(.055,.055))));
 c*=.93+.10*each+.14*rim;
 c*=mix(vec3(1.,1.,1.),vec3(.47,.455,.315),ink*(.72+.20*each));
 float joint=(.5-max(a.x,a.y))*.106;
 c*=mix(vec3(.80,.77,.71),vec3(1.,1.,1.),smoothstep(.0010,.0026,joint));
}
if(style==43){
 // Crushed ice: cloudy white pieces, pale blue where they are deep in shade, with glints.
 float lum=clamp(dot(c,vec3(.34,.42,.24)),0.,1.2);
 vec3 a=p*vec3(61.,61.,83.);
 float cloud=.5+.25*sin(a.x*2.1+3.*sin(a.y*1.3))+.25*sin(a.y*2.7+2.*sin(a.z*1.9+a.x));
 vec3 frost=mix(vec3(.50,.655,.70),vec3(.985,.995,.985),smoothstep(.12,.66,lum+.12*cloud));
 frost*=.90+.13*cloud;
 float edge=pow(clamp(1.-abs(dot(n,v)),0.,1.),2.2);
 frost+=edge*vec3(.10,.125,.13);
 vec3 g=floor(p*170.);
 float seed=fract(sin(dot(g,vec3(12.9,78.2,37.7)))*43758.5);
 vec3 turnd=normalize(n+vec3(fract(seed*17.)-.5,fract(seed*31.)-.5,fract(seed*47.)-.5)*1.3);
 float glint=pow(clamp(dot(reflect(-v,turnd),normalize(vec3(.12,.25,.96))),0.,1.),26.);
 frost+=glint*step(.55,seed)*vec3(.42,.42,.40)*(.35+lum);
 frost=min(frost,vec3(1.06,1.06,1.05));
 return pow(frost,vec3(2.2,2.2,2.2));
}
// Ivory tweed woven in a soft green herringbone, with thick and thin yarns.
if(style==42||style==48){
 float nearby=clamp(1.9-length(Eye)*.0022,0.,1.);
 float column=q.x/.034;
 float odd=2.*fract(floor(column)*.5);
 float slope=fract(column);
 slope=odd>.5?1.-slope:slope;
 float row=(q.y+slope*.034+odd*.0085)/.017;
 float stripe=smoothstep(.10,.27,abs(fract(row)-.5));
 vec2 m=vec2(floor(q.x/.0034),floor(row*2.));
 float yarn=fract(sin(dot(m,vec2(12.9,78.2)))*4375.85);
 float slub=fract(sin(dot(floor(q/.0042),vec2(39.3,11.1)))*2718.28);
 c*=vec3(1.15,1.11,1.035);
 // The green herringbone tweed, or a beige wool one for the Caldarium throws.
 vec3 dark=vec3(.735,.775,.625);
 if(style==48)dark=vec3(.870,.825,.750);
 vec3 weave=mix(dark,vec3(1.05,1.04,1.02),stripe);
 weave*=1.+.20*(yarn-.5)+.18*(slub-.5);
 c*=mix(vec3(.935,.94,.875),weave,nearby);
}
// Small floral wallpaper for the Salon: the front rooms' pattern at a finer scale, sage on ivory.
if(style==44){
 float nearby=clamp(1.7-length(Eye)*.0011,.45,1.);
 float level=dot(c,vec3(.34,.5,.16));
 c=mix(c,level*vec3(1.045,.995,.89),.8)*1.09;
 float figure=dot(decor(.507+.485*fract(q*4.1)),vec3(.35,.45,.20));
 vec3 print=mix(vec3(.80,.835,.70),vec3(1.05,1.035,1.),smoothstep(.20,.44,figure));
 c*=mix(vec3(.975,.975,.915),print,nearby);
}
// Climbing roses for the Nail Salon: blush blossoms and green leaves on a winding stem, on ivory.
if(style==51){
 float lane=floor(q.x/.34);
 float u=(fract(q.x/.34)-.5)*.34;
 float t=fract(q.y/.68+.5*fract(lane*.5)*2.);
 float swing=.055*sin(6.28319*t);
 vec3 print=vec3(.895,.878,.765);
 // A paler branch winds behind it, so the paper reads as one garden and not as stripes.
 float w=(fract(q.x/.34+.5)-.5)*.34;
 float s=fract(q.y/.68+.5*fract(floor(q.x/.34+.5)*.5)*2.+.46);
 print=mix(print,vec3(.80,.795,.655),1.-smoothstep(.0016,.0032,abs(w-.045*sin(6.28319*s))*.9));
 for(int g=0;g<12;g++){
  float tg=(float(g)+.5)/12.;
  float hand=fract(float(g)*.5)>.25?1.:-1.;
  vec2 pale=vec2((w-.045*sin(6.28319*tg))*hand-.030,(fract(s-tg+.5)-.5)*.68-.022);
  vec2 tilted=vec2(pale.x*.76+pale.y*.65,pale.y*.76-pale.x*.65);
  print=mix(print,vec3(.80,.80,.655),1.-smoothstep(.90,1.06,length(vec2(tilted.x/.036,tilted.y/(.013-.004*tilted.x/.036)))));
 }
 print=mix(print,vec3(.55,.58,.38),1.-smoothstep(.0018,.0034,abs(u-swing)*.9));
 for(int k=0;k<10;k++){
  float tk=(float(k)+.5)*.1;
  float side=fract(float(k)*.5)>.25?1.:-1.;
  vec2 leaf=vec2((u-.055*sin(6.28319*tk))*side-.040,(fract(t-tk+.5)-.5)*.68-.024);
  vec2 turned=vec2(leaf.x*.84+leaf.y*.54,leaf.y*.84-leaf.x*.54);
  float wide=.0155*(1.-.35*turned.x/.040);
  float body=length(vec2(turned.x/.040,turned.y/wide));
  vec3 green=mix(vec3(.50,.575,.375),vec3(.66,.71,.49),smoothstep(-.004,.006,turned.y));
  green=mix(vec3(.78,.81,.62),green,smoothstep(.0004,.0016,abs(turned.y)));
  print=mix(print,green,1.-smoothstep(.90,1.04,body));
 }
 for(int b=0;b<3;b++){
  float tb=b==0?.25:(b==1?.75:.505);
  float big=b==0?1.34:(b==1?1.06:.60);
  vec2 bloom=vec2(u-(b==0?.050:(b==1?-.052:.006)),(fract(t-tb+.5)-.5)*.68)/big;
  for(int j=0;j<10;j++){
   float outer=j<5?1.:0.;
   float a=float(j)*1.256637+(outer>.5?.3:.93)+tb*4.;
   vec2 dir=vec2(cos(a),sin(a));
   float reach=dot(bloom,dir);
   float across2=dot(bloom,vec2(-dir.y,dir.x));
   float mid=outer>.5?.027:.0135;
   float body=length(vec2((reach-mid)/(outer>.5?.0215:.0130),across2/(outer>.5?.0205:.0125)));
   vec3 petal=mix(vec3(.93,.83,.60),vec3(1.08,1.05,.96),smoothstep(.004,outer>.5?.046:.026,reach));
   petal=mix(petal,vec3(.80,.74,.55),.50*smoothstep(.84,.96,body));
   print=mix(print,petal,1.-smoothstep(.96,1.05,body));
  }
  print=mix(print,vec3(.86,.66,.30),1.-smoothstep(.0045,.0060,length(bloom)));
 }
 c*=print*(1.+.03*grit);
}
// Ivory marble octagons with green glass dots, for the tile rugs in the Nail Salon.
if(style==52){
 vec2 m=q/.104;
 vec2 a=.5-abs(fract(m)-.5);
 float each=fract(sin(dot(floor(m),vec2(12.9,78.2)))*4375.85);
 float slant=(a.x+a.y-.27)*.7071;
 float veins=sin(q.x*9.+each*6.+2.2*sin(q.y*13.+each*9.))*.5+.5;
 vec3 marbled=vec3(1.05,1.045,1.03)*(.93+.09*each)*(1.-.10*smoothstep(.90,1.,veins));
 float spark=fract(sin(dot(floor(m+.5),vec2(39.3,11.1)))*2718.28);
 vec3 dots=vec3(.45,.51,.335)*(.85+.35*spark);
 vec3 tiles=mix(dots,marbled,smoothstep(-.004,.004,slant));
 float joint=min(abs(slant),slant>0.?min(a.x,a.y):.5);
 tiles=mix(vec3(.80,.77,.70),tiles,smoothstep(.010,.020,joint));
 float nearby=clamp(1.75-.26/max(abs(v.z),.05),0.,1.);
 c*=mix(vec3(.90,.90,.855),tiles,nearby)*(1.+.25*rim);
}
// Oatmeal rug, handwoven in thick and thin loops with a low rib. The weave softens with distance.
if(style==56){
 float nearby=clamp(1.75-.40/max(abs(v.z),.05),0.,1.);
 float row=floor(q.y/.0085);
 float along=q.x/.031+fract(sin(row*12.9898)*4375.85);
 float loop=fract(sin(row*17.3+floor(along)*41.7)*2357.11);
 vec2 f=abs(vec2(fract(along),fract(q.y/.0085))-.5);
 float yarn=fract(sin(floor(q.y/.034)*39.3)*2718.28);
 float slub=fract(sin(row*7.7+floor(q.x/.19+yarn*3.)*23.1)*1931.7);
 c*=1.+nearby*(.15*(loop-.5)-.20*f.y*f.y*4.-.05*smoothstep(.34,.5,f.x)+.06);
 c*=1.+(.4+.6*nearby)*(.07*(yarn-.5)+.09*(slub-.5));
}
// A watercolor leaf print in three greens with a little honey. 58 is on cream, 60 on green.
if(style==58||style==60){
 bool night=style==60;
 vec3 motif=vec3(1.,1.,1.);
 for(int k=0;k<4;k++){
  float layer=float(k);
  float turn=.45+layer*1.9;
  float ct=cos(turn);
  float st=sin(turn);
  vec2 g=vec2(q.x*ct-q.y*st,q.x*st+q.y*ct)/(.060-.005*layer)+layer*vec2(.37,.71);
  vec2 cell=floor(g);
  vec2 f=fract(g)-.5;
  float each=fract(sin(dot(cell+layer*7.3,vec2(12.9,78.2)))*4375.85);
  float tone=fract(sin(dot(cell+layer*3.1,vec2(39.3,11.1)))*2718.28);
  vec3 dye=vec3(.50,.57,.38);
  if(tone>.40)dye=vec3(.72,.77,.61);
  if(tone>.68)dye=vec3(.34,.41,.25);
  if(tone>.86)dye=vec3(.88,.74,.52);
  if(night){dye=vec3(1.55,1.48,1.60);if(tone>.45)dye=vec3(2.25,1.80,1.95);if(tone>.8)dye=vec3(.70,.72,.70);}
  float mask=0.;
  for(int b=0;b<3;b++){
   float a=(each-.5)*2.6-turn+(float(b)-1.)*.60;
   float ca=cos(a);
   float sa=sin(a);
   float body=(each-.5)*2.6-turn;
   vec2 root=f-vec2(sin(body),-cos(body))*.36;
   vec2 l=vec2(root.x*ca+root.y*sa,root.y*ca-root.x*sa);
   float t=clamp(l.y/(b==1?.76:.58),0.,1.);
   float half_=.125*sin(3.14159*t)*(1.25-.5*t);
   mask=max(mask,1.-smoothstep(half_*.72,half_+.004,abs(l.x)+(l.y<0.||t>=1.?1.:0.)));
  }
  float wash=.86+.24*fract(sin(dot(cell,vec2(7.7,51.3)))*911.7)+.10*sin(q.x*210.+q.y*170.);
  motif=mix(motif,dye*wash,mask*(night?.62:.86));
 }
 c*=motif*(1.+.06*grit+.06*rim);
}
// Short velvet: soft clouds where the pile has been brushed, and a pale edge.
if(style==59){
 float cloud=sin(q.x*21.+2.2*sin(q.y*15.))*sin(q.y*18.+1.7*sin(q.x*12.));
 c*=(1.+.055*cloud+.05*grit)*(1.+.24*rim);
}
// A mosaic of penny rounds: about half soft white, the rest pale sage, leaf and deep green, on white grout.
if(style==57){
 vec2 g=q/.030;
 vec2 m=vec2(g.x,g.y/1.7320508);
 vec2 cella=floor(m);
 vec2 cellb=floor(m+.5)+vec2(.37,.61);
 vec2 fa=(m-cella-.5)*vec2(1.,1.7320508);
 vec2 fb=(m+.5-floor(m+.5)-.5)*vec2(1.,1.7320508);
 bool first=dot(fa,fa)<dot(fb,fb);
 vec2 f=first?fa:fb;
 vec2 id=first?cella:cellb;
 float each=fract(sin(dot(id,vec2(12.9,78.2)))*4375.85);
 float tone=fract(sin(dot(id,vec2(39.3,11.1)))*2718.28);
 float cloud=sin(q.x*61.+tone*6.+1.7*sin(q.y*83.+each*9.))*.5+.5;
 float r=length(f);
 vec3 round=vec3(1.02,1.01,.985)*(.93+.10*tone);
 if(each>.50)round=vec3(.66,.72,.585)*(.92+.16*tone);
 if(each>.68)round=vec3(.40,.485,.315)*(.86+.28*tone);
 if(each>.88)round=vec3(.190,.255,.150)*(.86+.34*tone);
 round*=each>.50?.93+.15*cloud:.98+.03*cloud;
 round*=1.03-.16*r*r*2.;
 vec3 tiles=mix(round,vec3(.94,.93,.89),smoothstep(.445,.480,r));
 // Far off the rounds blend into small irregular clusters of green and white.
 vec2 w=q/vec2(.075,.12);
 vec2 wi=floor(w);
 vec2 wf=fract(w);
 wf=wf*wf*(3.-2.*wf);
 float w00=fract(sin(dot(wi,vec2(12.9,78.2)))*4375.85);
 float w10=fract(sin(dot(wi+vec2(1.,0.),vec2(12.9,78.2)))*4375.85);
 float w01=fract(sin(dot(wi+vec2(0.,1.),vec2(12.9,78.2)))*4375.85);
 float w11=fract(sin(dot(wi+vec2(1.,1.),vec2(12.9,78.2)))*4375.85);
 float cluster=mix(mix(w00,w10,wf.x),mix(w01,w11,wf.x),wf.y)-.5;
 float nearby=clamp(1.60-.22/max(abs(v.z),.05),0.,1.);
 c*=mix(vec3(.735,.758,.680)*(1.+vec3(.34,.24,.38)*cluster),tiles,nearby)*(1.+.25*rim);
}
// White, sage and dark green lozenges laid as tumbling blocks, for the Bistro floor.
if(style==53){
 float side=.072;
 vec2 cell=vec2(1.7320508,3.)*side;
 vec2 m1=floor(q/cell+.5);
 vec2 m2=floor(q/cell);
 vec2 d1=q-cell*m1;
 vec2 d2=q-cell*(m2+.5);
 bool even=dot(d1,d1)<dot(d2,d2);
 vec2 d=even?d1:d2;
 float each=fract(sin(dot(even?m1:m2+.37,vec2(12.9,78.2)))*4375.85);
 float k1=dot(d,vec2(.8660254,.5));
 float k2=dot(d,vec2(-.8660254,.5));
 float k3=-d.y;
 float best=max(k1,max(k2,k3));
 float next=max(min(k1,k2),min(max(k1,k2),k3));
 float edge=min((best-next)*.57735,side*.8660254-max(abs(d.x),abs(d.x)*.5+abs(d.y)*.8660254));
 float veins=sin(q.x*9.+each*6.+2.2*sin(q.y*13.+each*9.))*.5+.5;
 vec3 pale=vec3(1.05,1.045,1.03)*(.95+.07*each)*(1.-.08*smoothstep(.90,1.,veins));
 vec3 deep=vec3(.205,.265,.150)*(.88+.30*each);
 vec3 middle=vec3(.765,.795,.665)*(.95+.08*each);
 vec3 tiles=best==k1?deep:(best==k2?middle:pale);
 tiles=mix(vec3(.80,.77,.70),tiles,smoothstep(.0006,.0018,edge));
 float nearby=clamp(1.9-.20/max(abs(v.z),.05),0.,1.);
 c*=mix(vec3(.675,.70,.615),tiles,nearby)*(1.+.25*rim);
}
// Moss green and cream check, with a fine honey line, for the Bistro.
if(style==45){
 float nearby=clamp(1.7-length(Eye)*.0017,0.,1.);
 vec2 m=abs(fract(q/.05)-.5);
 float band=.5*(smoothstep(.235,.265,m.x)+smoothstep(.235,.265,m.y));
 float thread=1.-smoothstep(.012,.026,min(m.x,m.y));
 vec3 check=mix(vec3(1.05,1.02,.93),vec3(.50,.55,.345),band);
 check=mix(check,vec3(.80,.62,.36),.55*thread);
 c*=mix(vec3(.775,.785,.64),check,nearby)*(1.+.06*grit*nearby);
}
// The Workroom damask in a softer sage, for walls and chair backs.
if(style==30){
 float figure=dot(decor(.507+.485*fract(q*1.9)),vec3(.35,.45,.20));
 c*=mix(vec3(.69,.74,.57),vec3(1.,.985,.95),smoothstep(.22,.56,figure));
}
// Cushion linen: a small printed sprig in light green on beige, set in a half drop.
if(style==37){
 vec2 m=q/.046;
 m.y+=.5*fract(floor(m.x)*.5)*2.;
 vec2 f=fract(m)-.5;
 float flip=fract((floor(m.x)+floor(m.y))*.5)>.25?-1.:1.;
 f.x*=flip;
 // A curved stem with two pairs of leaves and a bud.
 float bend=f.x-.10*sin(f.y*5.);
 float sprig=1.-smoothstep(.012,.035,max(abs(bend),abs(f.y)-.30));
 for(int k=0;k<4;k++){
  float side=fract(float(k)*.5)>.25?1.:-1.;
  float up=-.17+.115*float(k);
  vec2 leaf=vec2(f.x-.10*sin(up*5.)-side*.115,f.y-up-.055);
  vec2 turned=vec2(leaf.x*.82+side*leaf.y*.57,leaf.y*.82-side*leaf.x*.57);
  sprig=max(sprig,1.-smoothstep(.75,1.12,length(turned*vec2(8.6,17.))));
 }
 sprig=max(sprig,1.-smoothstep(.7,1.15,length(vec2(bend,f.y-.32)*vec2(17.,14.))));
 float nearby=clamp(1.5-length(Eye)*.0016,0.,1.);
 c*=mix(vec3(.87,.88,.81),mix(vec3(.96,.94,.90),vec3(.58,.66,.47),sprig),nearby)*(1.+.05*grit*nearby);
}
// Thick basket weave for rugs.
if(style==31){
 vec2 m=q/.034;
 vec2 f=abs(fract(m)-.5);
 float over=fract((floor(m.x)+floor(m.y))*.5);
 float strand=over>.25?f.x:f.y;
 // Rugs lie flat, so the viewing angle gives the distance along the floor.
 float nearby=abs(n.z)>.86?clamp(1.75-.52/max(abs(v.z),.05),0.,1.):1.;
 c*=1.+nearby*(.10-.34*strand*strand*4.+.10*(fract(sin(dot(floor(m),vec2(12.9,78.2)))*4375.85)-.5));
}
// Flat-woven runner in a small sage herringbone. The weave softens with distance.
if(style==28){
 float column=q.x/.046;
 float odd=2.*fract(floor(column)*.5);
 float slope=fract(column);
 slope=odd>.5?1.-slope:slope;
 float yarn=abs(fract((q.y+slope*.046+odd*.0115)/.023)-.5);
 // Seen from eye height, the viewing angle gives the distance along the floor.
 float nearby=clamp(1.75-.52/max(abs(v.z),.05),0.,1.);
 c*=mix(vec3(.95,.955,.91),mix(vec3(.69,.74,.55),vec3(1.08,1.06,1.05),smoothstep(.13,.21,yarn)),nearby)*(1.+.05*grit*nearby);
}
// White porcelain, hand painted with green leaves and blossom, for the ginger jars.
if(style==29){
 vec2 d=normalize(n.xy+vec2(.0001,.0));
 float turn=acos(clamp(d.x,-1.,1.))*(d.y<0.?-1.:1.);
 vec2 g=vec2(turn*1.9099,p.z*15.);
 g.x+=fract(floor(g.y)*.5);
 float pick=fract(sin(dot(floor(vec2(g.x+24.,g.y)),vec2(12.9,78.2)))*4375.85);
 vec2 f=fract(g)-.5;
 float t=pick*6.283;
 f=vec2(f.x*cos(t)-f.y*sin(t),f.x*sin(t)+f.y*cos(t));
 float r=length(f);
 float flower=smoothstep(.03,-.03,r-.17-.62*abs(f.x*f.x-f.y*f.y)/max(r,.01))*smoothstep(.05,.09,r);
 float leaf=smoothstep(.03,-.03,length(vec2(f.x,f.y*2.8))-.42)*smoothstep(.012,.035,abs(f.y));
 float vine=smoothstep(.16,.07,abs(sin(turn*2.+1.3*sin(p.z*21.))));
 float brush=abs(n.z)>.86?0.:max(pick<.36?flower:leaf,vine*.62);
 c=mix(c,c*vec3(.35,.45,.24),brush*.92);
 vec3 shine=reflect(-v,n);
 c+=.10*rim+.35*pow(max(0.,dot(shine,normalize(vec3(.3,-.5,.8)))),24.);
}
if(style==3){
 vec3 refl=reflect(-v,n);
 float metal=pow(abs(sin(2.1*refl.x+refl.z*2.3)),5.);
 c*=.81+.46*metal;
 c+=.15*rim+.72*pow(max(0.,dot(refl,normalize(vec3(.3,-.67,.8)))),12.);
}
// Polished brass for lanterns: a clear yellow gold that stays bright in low light, never brown.
 if(style==55){
  vec3 refl=reflect(-v,n);
  float shine=pow(abs(sin(2.1*refl.x+refl.z*2.3)),5.);
  float lit=smoothstep(.04,.85,dot(c,vec3(.34,.50,.16)));
  c=mix(vec3(.475,.372,.196),vec3(.925,.785,.505),lit)*(.74+.38*shine);
  c+=vec3(1.,.94,.76)*(.13*rim+.50*pow(max(0.,dot(refl,normalize(vec3(.3,-.67,.8)))),12.));
 }
// Clear glass. Its opacity comes from glass.glsl.
if(style==22)return mix(vec3(.86,.88,.86),vec3(.40,.47,.43),smoothstep(.25,.95,rim));
// Polished white marble with soft grey and honey veins, reflecting the street windows.
if(style==23){
 vec3 lit=c;
 vec2 m=q*2.15+vec2(.3*p.z,.21*p.x);
 for(int k=1;k<8;k++){
  float f=float(k);
  m+=vec2(sin(m.y*1.31*f+f*1.7),cos(m.x*1.17*f-f*2.3))*.50/f;
 }
 // Veins swell and fade along their length, with a soft grey wash around them.
 float cloud=.5+.5*sin(m.x*.9-m.y*.7);
 float broken=smoothstep(.15,.95,.5+.5*sin(q.x*5.3+m.y*1.9)*sin(q.y*4.1-m.x*1.6));
 float seam=1.-abs(sin(m.x*1.7+m.y*1.1));
 float vein=pow(seam,14.)*broken;
 float wash=pow(seam,3.)*(.35+.65*cloud);
 float fine=pow(1.-abs(sin(m.x*3.3-m.y*2.9+1.2)),18.)*(1.-broken);
 vec3 stoneTint=vec3(.970,.963,.948)-cloud*vec3(.03,.03,.028)-wash*vec3(.105,.105,.10)-vein*vec3(.20,.215,.24)-fine*vec3(.09,.115,.15);
 c=stoneTint*(.30+.76*lit);
 // In the Salon the marble is a creamy white, matched to the ceiling and the millwork.
 if(p.x>40.3&&p.x<52.2&&p.y>21.5&&p.y<33.9)c*=vec3(1.,.972,.905);
 vec3 r=2.*dot(v,n)*n-v;
 float fresnel=.045+.62*pow(clamp(1.-abs(dot(n,v)),0.,1.),4.);
 vec3 room=vec3(.90,.89,.87);
 if(r.y>.02&&p.y>35.6){
  float t=(41.1-p.y)/r.y;
  vec3 h=p+r*t;
  float d=min(min(abs(h.x-32.),abs(h.x-35.5)),min(abs(h.x-39.),min(abs(h.x-42.5),abs(h.x-45.87))));
  float top=2.272+1.023*sqrt(max(0.,1.-d*d/1.346));
  if(d<1.16&&h.z>.4&&h.z<top){
   float bar=min(abs(d-.387),min(abs(fract((h.z-.395)/.469+.5)-.5)*.469,abs(1.13-d)));
   room=mix(vec3(.24,.22,.17),vec3(1.42,1.52,1.30),smoothstep(.02,.05,bar));
   fresnel+=.10;
  }
 }
 return pow(max(mix(c,room,clamp(fresnel,0.,.7)),vec3(.001,.001,.001)),vec3(2.2,2.2,2.2));
}
if(style==4)return pow(c,vec3(3.,3.,3.))*1.22;
if(style==35)c*=(.985+.03*sin(q.x*1570.)*sin(q.y*1570.))*(1.+.05*grit);
if(style==36){
 // Cut crystal lit from inside: each face flashes as the view moves.
 vec3 r=reflect(-v,n);
 float cut=abs(sin(r.x*9.+r.y*7.+r.z*5.+p.z*7.));
 c*=mix(mix(vec3(.74,.67,.56),vec3(1.,.93,.79),smoothstep(.1,.7,cut)),vec3(1.1,1.09,1.05),cut*cut*cut);
 return pow(c,vec3(2.3,2.3,2.3))*1.08;
}
if(style==34){
 // Backlit alabaster: soft clouds and a few warm veins, brighter towards the middle of each panel.
 vec2 cloud=abs(fract(q*vec2(.31,.22)+floor(n.xy*4.)*.173)*2.-1.)*.491+.004;
 float milk=dot(atlas(cloud),vec3(.35,.45,.20));
 float vein=smoothstep(.10,.0,abs(milk-.62))*.5;
 // The lamps sit at the middle of the shade.
 float mid=(p.z-2.49)/.15;
 float lamp=exp(-mid*mid);
 c*=mix(vec3(.97,.87,.73),vec3(1.05,1.01,.94),clamp(lamp*1.05-(.72-milk)*.5-vein*.25,.0,1.));
 return pow(c,vec3(2.6,2.6,2.6))*1.14;
}
if(style==6)c*=1.05+.05*grit+.07*rim;
if(style==7){
 float along=abs(n.x)>.7?p.y*1.6+v.y*.57:p.x+v.x*.57;
 vec2 garden=vec2(.502+.49*abs(fract(along*.071)*2.-1.),.494-.48*clamp(p.z*.19,0.,1.));
 vec3 foliage=atlas(garden);
 foliage=mix(foliage,vec3(1.,1.,1.)*dot(foliage,vec3(.35,.5,.15)),.34);
 return pow(foliage,vec3(2.,2.,2.))*vec3(1.42,1.62,1.36)+vec3(.078,.084,.070);
}
if(style==10){
 // The pictures are 2 m wide and sit on even marks, except over the Concierge desk and in the Longevity Studio.
 float along=q.x+((p.y>35.5&&p.x>25.9&&p.x<28.1)?1.:(p.x>7.4&&p.x<8.4&&p.y>12.9&&p.y<16.)?-.44:(p.y>35.&&p.x>45.&&p.x<47.6)?-.25:0.);
 vec2 art=vec2(.506+.485*clamp((along-2.*floor((along+1.)*.5))*.5+.5,0.,1.),.99-.48*clamp((p.z-1.55)/1.49,0.,1.));
 if(p.x>15.3&&p.x<17.4&&p.y<34.){
  // Upright pictures down the Spa Gallery: the oak or the river, each shown both ways round.
  float mark=p.y<17.?14.95:p.y<22.?19.2:p.y<24.5?23.2:p.y<27.5?25.8:29.3;
  float side=clamp((p.y-mark)/.8+.5,0.,1.);
  if(mark<16.||mark>28.)side=1.-side;
  float start=(mark<16.||(mark>25.&&mark<27.))?.0:.455;
  art=vec2(.506+.485*(start+.545*side),.99-.48*clamp((p.z-1.43)/1.1,0.,1.));
 }
 if(p.y>15.6&&p.y<16.&&p.x>8.4&&p.x<10.1){
  // One view over the red-light bed.
  art=vec2(.506+.485*clamp((9.26-p.x)/1.5+.5,0.,1.),.99-.48*(.07+.86*clamp((p.z-1.98)/.96,0.,1.)));
 }
 if(p.y>8.&&p.y<8.95){
  // The same upright pictures along the Rear Gallery.
  float mark=p.x<15.?5.2:p.x<30.?25.9:p.x<39.?34.2:44.2;
  float side=clamp((p.x-mark)/.8+.5,0.,1.);
  if(mark>30.)side=1.-side;
  float start=(mark<10.||(mark>30.&&mark<40.))?.455:.0;
  art=vec2(.506+.485*(start+.545*side),.99-.48*clamp((p.z-1.43)/1.1,0.,1.));
 }
 if(p.y>30.&&p.y<34.&&p.x>17.4&&p.x<36.7){
  // One narrow landscape at every nail station: three parts of the view, each shown both ways round.
  bool first=p.x<30.3;
  float seat=floor(first?(p.x-18.35)/1.9:(p.x-30.445)/1.55);
  float mark=first?19.3+1.9*seat:31.22+1.55*seat;
  float side=clamp((p.x-mark)/.62+.5,0.,1.);
  if(fract(seat*.5)>.25)side=1.-side;
  float part=.2625*floor(fract(seat/3.+.01)*3.);
  art=vec2(.506+.485*(part+.475*side),.99-.48*clamp((p.z-1.57)/.98,0.,1.));
 }
 if(p.x>19.7&&p.x<28.4&&p.y>30.&&p.y<31.4){
  // One wide landscape across three panels above the pedicure chairs.
  float across=clamp((p.x-19.84)/8.42,0.,.99999)*2.;
  float down=.21+.57*clamp((2.77-p.z)/1.3,0.,1.);
  c=mural(vec2(.0006+.9988*fract(across),.309019+.345490*(floor(across)+.002+.996*down)))*vec3(1.09,1.075,1.01);
 }else{
  c=atlas(art);
  c=mix(vec3(1.,1.,1.)*dot(c,vec3(.33,.5,.17)),c,.72)*vec3(.95,1.02,.97);
 }
}
if(style==11){
 // The Library and Salon fires match, each on a raised hearth.
 // Both are open hearths: buff firebrick behind the flames, brightest near the logs.
 bool study=p.y<21.5;
 float x=p.y-(study?16.3:27.7);
 float rise=p.z-.48;
 vec2 woodFire=clamp(vec2(.25+x*.27,.495-rise*.31),.004,.495);
 vec3 flame=decor(woodFire);
 float flicker=1.+.14*sin(5.9*Seconds+3.*x)+.12*sin(11.1*Seconds-4.*x);
 float course=floor(q.y/.075);
 vec2 cell=vec2(q.x/.23+.5*course,q.y/.075);
 vec2 joint=abs(fract(cell)-.5);
 float tone=.86+.22*fract(sin(floor(cell.x)*12.9898+course*78.233)*4375.85);
 tone*=1.-.28*smoothstep(.455,.485,max(joint.y,.5-(.5-joint.x)*3.07));
 vec3 wall=vec3(.52,.36,.235)*tone*(.15+.62*exp(-2.4*x*x-1.5*rise*rise))*flicker;
 return pow(flame,vec3(2.2,2.2,2.2))*2.5*flicker+wall;
}
// Cast stone: greige, with a fine sandy grain.
if(style==39){
 // A sandy greige, warm beside the cream chairs and sage walls.
 c*=vec3(1.06,1.012,.925);
 float close=clamp(1.2-length(Eye)*.0016,0.,1.);
 vec2 g=floor(q*420.);
 c*=1.+close*.09*(fract(sin(dot(g,vec2(12.9898,78.233)))*4375.85)-.5);
}
// Firebrick for the sides and floor of the hearths.
if(style==38){
 float course=floor(q.y/.075);
 vec2 cell=vec2(q.x/.23+.5*course,q.y/.075);
 vec2 joint=abs(fract(cell)-.5);
 c*=.86+.22*fract(sin(floor(cell.x)*12.9898+course*78.233)*4375.85);
 c*=1.-.28*smoothstep(.455,.485,max(joint.y,.5-(.5-joint.x)*3.07));
}
if(style==12){
 // The rugs share the pattern: deep green by the Library fire, sage in the Salon, soft taupe for the games table.
 bool games=p.x<44.7,taupeRug=games;
 bool salon=p.y>21.5;
 vec2 carpet=clamp(salon?vec2((p.x-40.72)/9.82,(4.85-abs(p.y-27.75))/5.7):games?(p.xy-vec2(40.8,16.35))/vec2(3.4,3.5):(p.xy-vec2(45.7,p.y<16.3?12.33:16.45))/vec2(4.85,3.82),.0,1.);
 vec3 weave=decor(vec2(.504,.005)+carpet*.49);
 float pile=dot(weave,vec3(.35,.45,.20));
 // The border and vines in forest and sage on a parchment field.
 if(salon){
  // In the Salon the mural carries the pattern, so the rug is a plain ribbed wool with a green border.
  float edge=min(4.91-abs(p.x-45.63),4.85-abs(p.y-27.75));
  vec2 rib=abs(fract(vec2(p.x/.018,p.y/.036+.5*floor(p.x/.018)))-.5);
  float nearby=clamp(1.9-.75/max(abs(v.z),.05),0.,1.);
  float yarn=1.-nearby*nearby*.15*max(smoothstep(.26,.5,rib.x),smoothstep(.34,.5,rib.y));
  float band=max(1.-smoothstep(.17,.178,edge),smoothstep(.252,.258,edge)*(1.-smoothstep(.284,.29,edge)));
  c*=mix(vec3(1.10,1.11,1.09),vec3(.42,.45,.32),band)*yarn;
 }else c*=mix(mix(taupeRug?vec3(.52,.46,.38):vec3(.315,.37,.235),vec3(.93,.91,.86),smoothstep(.20,.66,pile)),weave*1.1,.16);
}
if(style==13){
 bool study=p.y<21.5;
 float x=p.y-(study?16.3:27.7);
 vec2 painting=clamp(vec2(.5+x/1.4,.5-(p.z-2.86)*.98),.0,1.);
 c=decor(vec2(.005,.505)+painting*.49)*.98;
}
if(style==40){
 // The Salon's landscape mural, 12.24 m long, painted in model/scenery.html. It fills the lower
 // part of the sheet in two halves, and is read four times so fine leaves stay calm from afar.
 float along=clamp((33.82-p.y)/12.24,0.,.99999)*2.;
 float down=clamp((3.62-p.z)/3.42,0.,1.);
 vec2 scene=vec2(.0006+.9988*fract(along),.309019+.345490*(floor(along)+.002+.996*down));
 vec2 near=vec2(.0003,.0003);
 vec3 view=mural(scene+near)+mural(scene-near)+mural(scene+vec2(near.x,-near.y))+mural(scene+vec2(-near.x,near.y));
 view*=.25;
 // The leaves share the olive green of the cabinets, deepest in the shade of the trees.
 float tone=dot(view,vec3(.34,.5,.16));
 view.y=min(view.y,view.x*mix(.985,1.03,smoothstep(.22,.60,tone)));
 view*=mix(.74,1.,smoothstep(.16,.50,tone));
 // Washed evenly by the lights in the crown, so the sky stays pale and airy.
 float wash=clamp(dot(c,vec3(.34,.5,.16)),0.,1.3);
 c=view*mix(vec3(1.02,1.005,.965),vec3(1.,.96,.88)*wash,.1);
}
if(style==14){
 float figure=dot(decor(.507+.485*fract(q*1.9)),vec3(.35,.45,.20));
 c*=mix(vec3(.360,.392,.236),vec3(.97,.95,.90),smoothstep(.22,.56,figure));
}
if(style==5){
 float t=Seconds*.73;
 float a=sin(18.*q.y+3.*sin(4.*q.x-t)+t)+.56*sin(q.x*22.+q.y*26.-t)+.28*sin(q.y*63.+2.*t);
 float b=sin(23.*q.x+5.*sin(2.*q.y-t))+sin(q.x*12.-q.y*10.+t);
 vec2 disturb=vec2(b*.0035,a*.011);
 vec2 screen=vec2(ScreenUV.x,1.-ScreenUV.y);
 vec3 reflected=reflection(clamp(screen+disturb,.001,.999));
 float caustic=pow(clamp(1.-abs(a+b*.4)*1.8,0.,1.),4.);
 vec3 deep=vec3(.105,.292,.238);
 vec3 shine=vec3(.115,.150,.108);
 // The cold plunge is a warm, soft blue beside its green tile.
 if(p.x>31.1&&p.x<35.7&&p.y>26.6&&p.y<30.5){deep=vec3(.128,.330,.385);shine=vec3(.190,.165,.110);}
 vec3 base=deep*(.88+.12*b)+caustic*shine;
 return mix(base,reflected*vec3(.68,.78,.68),.075+.56*rim);
}
// Silvered mirrors trace one ray into a simple box of the room they hang in,
// so the glass shows floor, ceiling, white panelling and the studio windows.
if(style==21){
 vec3 r=2.*dot(v,n)*n-v;
 r+=vec3(.0004,.0004,.0004);
 bool studio=p.y<7.2&&p.x>14.&&p.x<35.7;
 // The restrooms are small, with green walls above white panelling.
 bool bath=(p.x>36.9&&p.x<40.4&&p.y>29.6&&p.y<33.1)||(p.x>38.6&&p.x<42.2&&p.y<7.25)||(p.x>51.8&&p.y>5.&&p.y<7.25)||(p.x>47.3&&p.x<50.8&&p.y>36.9&&p.y<40.);
 float reach=bath?1.7:3.1;
 float x0=studio?(p.x<25.7?14.08:25.78):p.x-reach;
 float x1=studio?(p.x<25.7?25.62:35.62):p.x+reach;
 float y0=studio?.09:p.y-reach;
 float y1=studio?7.12:p.y+reach;
 float tx=((r.x>0.?x1:x0)-p.x)/r.x;
 float ty=((r.y>0.?y1:y0)-p.y)/r.y;
 float tz=((r.z>0.?3.88:0.)-p.z)/r.z;
 if(tx<.02)tx=99.;
 if(ty<.02)ty=99.;
 float t=min(tz,min(tx,ty));
 vec3 h=p+r*t;
 c=vec3(.905,.903,.892);
 if(t==tz){
  c=r.z>0.?vec3(.925,.925,.918):(studio?vec3(.80,.685,.535):p.y<8.9?vec3(.83,.755,.645):vec3(.84,.82,.775));
  if(r.z<0.)c*=.95+.07*fract(sin(floor(h.y/.16)*13.+floor(h.x/.9)*7.)*235.61);
 }else{
  float along=t==tx?h.y:h.x;
  float rail=smoothstep(.05,.03,abs(h.z-1.06))+smoothstep(.10,.08,abs(h.z-.14))+smoothstep(.10,.08,abs(h.z-3.62));
  bool panes=studio&&t==ty&&r.y<0.;
  float stile=panes?0.:smoothstep(.05,.03,abs(fract(along/1.95)-.5)*1.95);
  if(bath&&h.z>1.08)c=mix(vec3(.37,.405,.205),vec3(.56,.60,.33),smoothstep(1.2,3.7,h.z));
  else c*=1.-.055*clamp(rail+stile,0.,1.);
  if(panes){
   // White sashes with flax roman shades, and flax panels between them.
   float d=min(min(abs(h.x-16.),abs(h.x-19.7)),min(abs(h.x-23.4),min(abs(h.x-27.6),min(abs(h.x-30.75),abs(h.x-33.9)))));
   if(d>1.27&&h.z>1.22&&h.z<3.22&&h.x>x0+.2&&h.x<x1-.2)c=vec3(.86,.77,.65);
   if(d<1.09&&h.z>2.63&&h.z<3.24)c=vec3(.93,.865,.73)*(h.z<2.99?.93+.07*sin((h.z-2.63)*70.):1.);
   if(d<1.09&&h.z>.395&&h.z<=2.63){
    vec3 view=atlas(vec2(.502+.49*abs(fract(h.x*.071)*2.-1.),.494-.48*clamp(h.z*.19,0.,1.)));
    view=mix(view,vec3(1.,1.,1.)*dot(view,vec3(.35,.5,.15)),.34)*vec3(1.12,1.18,1.09);
    float bar=min(abs(d-.536),abs(fract((h.z-.505)/.527+.5)-.5)*.527)-.008;
    bar=min(bar,min(min(d-.08,.99-d),h.z-.505));
    c=mix(vec3(.94,.935,.92),view,smoothstep(.0,.012,bar));
   }
  }
 }
 if(studio&&r.z>0.){
  // The recessed lights and the three drum lights hang in the glass too.
  bool first=p.x<25.7;
  float wide=first?11.7:10.;
  if(t==tz){
   vec2 cell=vec2(wide/(first?8.:7.),1.8);
   vec2 g=(h.xy-vec2(first?14.:25.7,0.))/cell;
   float lamp=length((fract(g)-.5)*cell);
   c=mix(vec3(1.05,1.01,.90),c,smoothstep(.055,.075,lamp));
  }
  for(int i=0;i<3;i++){
   vec2 o=p.xy-vec2((first?14.:25.7)+(float(i)+.5)*wide/3.,3.6);
   float a=dot(r.xy,r.xy),b=dot(o,r.xy),e=dot(o,o)-.3025;
   float under=(3.12-p.z)/r.z;
   vec2 low=o+r.xy*under;
   float disc=b*b-a*e;
   if(under>.02&&under<t&&dot(low,low)<.3025){
    t=under;
    c=vec3(1.04,1.0,.85);
   }else if(disc>0.){
    float near=(-b-sqrt(disc))/a,z=p.z+r.z*near;
    if(near>.02&&near<t&&z>3.12&&z<3.38){
     t=near;
     c=mix(vec3(.62,.47,.25),vec3(1.02,.975,.86),smoothstep(.008,.014,min(z-3.12,3.38-z)));
    }
   }
  }
 }
 c=c*vec3(.955,.96,.945)+.05*rim;
 if(studio||bath)c*=vec3(.985,.95,.885);
 else if(inner)c*=vec3(.80,.73,.62);
}
c*=board;
if(style<16&&style!=8)c=pow(max(c,vec3(.001,.001,.001)),vec3(1.20,1.20,1.20))*vec3(.985,.968,.935);
if(hall&&p.z>3.4){
 // Light off the pool moves slowly over the vault.
 float t=Seconds*.45;
 float wave=sin(p.x*2.9+1.9*sin(p.y*2.1+t)+t)+sin(p.y*3.6-1.7*sin(p.x*1.7-t)-t*.8);
 c*=1.+.085*pow(clamp(1.-abs(wave)*.9,0.,1.),2.);
}
return pow(max(c,vec3(.001,.001,.001)),vec3(2.2,2.2,2.2));
