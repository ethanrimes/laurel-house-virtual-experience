// Opacity of clear glass (finish 22). Edges, soft streaks and a small highlight show; the rest is see-through.
float3 n=normalize(Norm);
float3 v=normalize(Eye);
float facing=abs(dot(n,v));
float edge=pow(clamp(1.-facing,0.,1.),2.4);
float3 r=2.*dot(n,v)*n-v;
float spark=pow(max(dot(r,normalize(float3(-.35,.62,.62))),0.),46.)+.6*pow(max(dot(r,normalize(float3(-.8,-.35,.5))),0.),60.);
float band=abs(frac(dot(Pos,float3(.0052,.0052,.0066)))-.5);
float streak=smoothstep(.10,.03,band)+.6*smoothstep(.012,.004,abs(band-.16));
return clamp(.045+.52*edge+.62*spark+.085*streak,0.,.85);
