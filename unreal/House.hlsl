// World-space finishes over the irradiance bake. Surface IDs are shared with the web viewer.
float3 p = Pos * .01;
float3 n = normalize(Norm);
float3 v = normalize(Eye);
float3 c = Tint.rgb;
int style = int(Surface.x + .5);
float2 q = abs(n.z)>.65 ? p.xy : float2(abs(n.x)>.7 ? p.y:p.x,p.z);
float grit = frac(sin(dot(floor(q*310.),float2(12.9898,78.233)))*43758.5453)-.5;
float grain = sin(q.x*3. + sin(q.y*7.)) + .4*sin(q.y*23.+q.x*9.) + .23*sin(q.y*67.);
float rim = pow(1.-saturate(abs(dot(n,v))),3.);
if (style==1 || style==9) {
 c *= 1.+.044*grit+.019*grain;
 if(style==9 && n.z>.6) {
    float2 tile = abs(frac(q/float2(1.04,.78))-.5);
    c*=1.-.14*smoothstep(.495,.5,max(tile.x,tile.y));
 }
}
if (style==2 || style==8) {
 if(style==8){
    q = float2(q.x+q.y,q.y-q.x)*.7071;
    float2 scale=floor(q/.16);
    if(frac((scale.x+scale.y)*.125)<.5) q=q.yx;
    c*=.93+.12*frac(sin(floor(q.y/.16)*13.)*235.61);
    c*=1.-.22*step(.986,frac(q.y/.16));
 }
 c*=1.+.052*grit+.036*sin(q.y*140.+4.*grain)+.021*sin(q.y*470.+grain);
}
if(style==3){
 float3 refl=reflect(-v,n);
 c+=.1*rim+.32*pow(saturate(dot(refl,normalize(float3(.3,-.67,.8)))),12.);
}
if(style==4) return pow(c,2.2)*2.8;
if(style==6) c*=1.+.077*grit+.09*rim;
if(style==7){
 float2 g=q+float2(.3*sin(q.y*11.),.17*sin(q.x*10.));
 float foliage=sin(g.x*12.)*sin(g.y*9.)+.65*sin(g.x*18.+g.y*14.)+.8*grit;
 c=lerp(float3(.56,.66,.35),c,smoothstep(-1.1,.63,foliage+(p.z-1.3)*.6));
 return pow(c,2.2)*1.6;
}
if(style==5){
 float t=Seconds*.68;
 float a=sin(18.*q.y+3.*sin(4.*q.x-t)+t)+.56*sin(q.x*22.+q.y*26.-t)+.28*sin(q.y*63.+2.*t);
 float b=sin(23.*q.x+5.*sin(2.*q.y-t))+sin(q.x*12.-q.y*10.+t);
 float3 ray=reflect(-v,normalize(float3(.034*a,.045*b,1.)));
 float2 side=p.xz+ray.xz*abs((p.y-13.3)/max(.01,abs(ray.y)));
 float window=smoothstep(.23,.32,abs(frac((side.x-17.65)/4.46)-.5));
 float sky=step(.0,-ray.y)*step(side.y,4.6)*(1.-window);
 float caustic=pow(saturate(1.-abs(a+b*.4)*1.8),4.);
 c=c*(.72+.11*b)+rim*float3(.34,.27,.19)+sky*(.28+.33*rim)+caustic*float3(.18,.17,.09);
}
return pow(max(c,.001),2.2);
