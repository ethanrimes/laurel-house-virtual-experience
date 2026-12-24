// Shared world-space finishes. The WebGL and Unreal paths sample the same atlas.
vec3 p=Pos*.01;
vec3 n=normalize(Norm);
vec3 v=normalize(Eye);
vec3 c=Tint.rgb;
int style=int(Surface.x+.5);
vec2 q=abs(n.z)>.65?p.xy:vec2(abs(n.x)>.7?p.y:p.x,p.z);
float grit=fract(sin(dot(floor(q*435.),vec2(12.9898,78.233)))*43758.5453)-.5;
float rim=pow(clamp(1.-abs(dot(n,v)),0.,1.),3.);
vec2 uv=abs(fract(q*.21)*2.-1.)*.491+.004;
vec3 tex=atlas(uv);
bool hall=p.x>17.16&&p.x<40.42&&p.y>13.12&&p.y<26.68;
// Architectural whites keep neutral diffuse light. Keep the baked occlusion,
// stone relief and whitewashed timber grain without applying the warm grade.
if(style>=16&&style<=18){
 float whiteValue=.235+.705*c.r;
 if(style==17)whiteValue*=.76+.31*tex.r;
 if(style==18)whiteValue*=.85+.23*atlas(.004+abs(fract(q*vec2(.14,.38))*2.-1.)*.49+vec2(0.,.5)).r;
 c=vec3(whiteValue,whiteValue,whiteValue)*(1.+.027*grit);
}
if(style==19)c=vec3(.71,1.,.83)*c.g*1.12*(1.+.025*grit);
if(style==1||style==9||style==15){
 vec2 fine=abs(fract(q*.53)*2.-1.)*.491+.004;
 float textureMix=style==9?.39:(style==15?.77:(hall?.68:.12));
 c*=mix(vec3(1.,1.,1.),tex*vec3(1.21,1.30,1.44),textureMix);
 c*=.91+.22*atlas(fine).r+.045*grit;
 if(style==9&&n.z>.6){
  vec2 tile=abs(fract(q/vec2(1.04,.78))-.5);
  c*=1.-.22*smoothstep(.495,.5,max(tile.x,tile.y));
 }
}
if(style==2||style==8){
 if(style==8){
  q=vec2(q.x+q.y,q.y-q.x)*.7071;
  vec2 plank=floor(q/.16);
  if(fract((plank.x+plank.y)*.125)<.5)q=q.yx;
  c*=.89+.18*fract(sin(floor(q.y/.16)*13.)*235.61);
  c*=1.-.22*step(.986,fract(q.y/.16));
 }
 vec3 wood=atlas(.004+abs(fract(q*vec2(.14,.38))*2.-1.)*.49+vec2(0.,.5));
 if(style==8){
  // Pale unfinished white oak. Keep plank shading and a fine open grain.
  float oakLight=(.095+.90*c.r)*(.81+.37*wood.r+.022*grit);
  c=vec3(1.,.899,.748)*oakLight;
 }else c*=.51+wood*vec3(.73,1.,1.55);
}
if(style==3){
 vec3 refl=reflect(-v,n);
 float metal=pow(abs(sin(5.*refl.x+refl.z*5.)),9.);
 c*=.81+.46*metal;
 c+=.15*rim+.72*pow(max(0.,dot(refl,normalize(vec3(.3,-.67,.8)))),12.);
}
if(style==4)return pow(c,vec3(3.,3.,3.))*2.7;
if(style==6)c*=1.+.115*grit+.07*rim;
if(style==7){
 vec2 garden=vec2(.502+.49*abs(fract((p.x+v.x*.57)*.071)*2.-1.),.494-.48*clamp(p.z*.19,0.,1.));
 vec3 foliage=atlas(garden);
 return pow(foliage,vec3(2.,2.,2.))*1.62+vec3(.075,.081,.058);
}
if(style==10){
 vec2 art=vec2(.506+.485*clamp((q.x-2.*floor((q.x+1.)*.5))*.5+.5,0.,1.),.99-.48*clamp((p.z-1.55)/1.49,0.,1.));
 c=atlas(art)*.96;
}
if(style==11){
 float x=p.x-(p.x>47.?50.:44.);
 vec2 woodFire=clamp(vec2(.25+x*.302,.495-(p.z-.21)*.393),.004,.495);
 vec3 flame=decor(woodFire);
 float flicker=1.+.14*sin(5.9*Seconds+3.*x)+.12*sin(11.1*Seconds-4.*x);
 return pow(flame,vec3(2.2,2.2,2.2))*1.84*flicker;
}
if(style==12){
 vec2 carpet=clamp((p.xy-vec2(41.16,13.07))/vec2(6.38,6.17),.0,1.);
 c*=decor(vec2(.504,.005)+carpet*.49)*1.27;
}
if(style==13){
 float x=p.x-(p.x>47.?50.:44.);
 vec2 painting=clamp(vec2(.5+x/1.44,1.-(p.z-2.15)/1.04),.0,1.);
 c=decor(vec2(.005,.505)+painting*.49)*.98;
}
if(style==14)c*=decor(.507+.485*fract(q*1.9))*1.3;
if(style==5){
 float t=Seconds*.73;
 float a=sin(18.*q.y+3.*sin(4.*q.x-t)+t)+.56*sin(q.x*22.+q.y*26.-t)+.28*sin(q.y*63.+2.*t);
 float b=sin(23.*q.x+5.*sin(2.*q.y-t))+sin(q.x*12.-q.y*10.+t);
 vec2 disturb=vec2(b*.0035,a*.011);
 vec2 screen=vec2(ScreenUV.x,1.-ScreenUV.y);
 vec3 reflected=reflection(clamp(screen+disturb,.001,.999));
 float caustic=pow(clamp(1.-abs(a+b*.4)*1.8,0.,1.),4.);
 vec3 base=vec3(.019,.118,.084)*(.85+.18*b)+caustic*vec3(.078,.092,.034);
 return mix(base,reflected*vec3(.68,.78,.68),.075+.56*rim);
}
if(style<16&&style!=8)c=pow(max(c,vec3(.001,.001,.001)),vec3(1.29,1.30,1.32))*vec3(.95,.918,.87);
if(hall){
 float d=p.y-13.34;
 float rayX=p.x+d*.42;
 float rayZ=p.z+.52*d;
 float pane=abs(fract((rayX-17.65)/4.46)-.5)*4.46;
 float sun=(1.-smoothstep(1.59,1.76,pane))*(1.-smoothstep(4.54,4.78,rayZ+.34*pane*pane));
 sun*=smoothstep(20.,20.32,rayX)*(1.-smoothstep(37.24,37.48,rayX));
 sun*=.3+.7*smoothstep(.02,.106,abs(pane-.58));
 sun*=.41+.59*smoothstep(.014,.12,abs(fract((rayZ-.25)/.664)-.5));
 sun*=clamp(dot(n,normalize(vec3(.42,-1.,.52)))*1.8,0.,1.);
 float leaf=atlas(vec2(.505,.006)+abs(fract(vec2(rayX*.087,rayZ*.118))*2.-1.)*.48).g;
 if(style>=16)c*=.87+sun*(.36+leaf)*.51;
 else c*=vec3(.87,.798,.72)+sun*(.36+leaf)*vec3(.87,.89,.85);
 c+=.015*rim;
}
return pow(max(c,vec3(.001,.001,.001)),vec3(2.2,2.2,2.2));
