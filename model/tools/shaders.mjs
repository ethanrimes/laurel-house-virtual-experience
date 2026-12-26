import fs from 'node:fs'
const translate = (code) => code
  .replaceAll('vec2', 'float2')
  .replaceAll('vec3', 'float3')
  .replaceAll('fract(', 'frac(')
  .replaceAll('mix(', 'lerp(')
  .replaceAll('atlas(', 'SampleSheet(')
  .replaceAll('reflection(', 'SampleWater(')
  .replaceAll('decor(', 'SampleDecor(')
  .replaceAll('mural(', 'SampleMural(')
const unreal = translate(fs.readFileSync('public/shaders/surface.glsl', 'utf8'))
fs.writeFileSync('unreal/project/Glass.hlsl', translate(fs.readFileSync('public/shaders/glass.glsl', 'utf8')))
const macros = `#define SampleSheet(Q) pow(max(Texture2DSampleLevel(Sheet,SheetSampler,(Q)*float2(.5,.309019),0).rgb,.001),.454545)
#define SampleDecor(Q) pow(max(Texture2DSampleLevel(Sheet,SheetSampler,(Q)*float2(.5,.309019)+float2(.5,0.),0).rgb,.001),.454545)
#define SampleMural(Q) pow(max(Texture2DSampleLevel(Sheet,SheetSampler,Q,0).rgb,.001),.454545)
#define SampleWater(Q) Texture2DSampleLevel(Pool,PoolSampler,Q,0).rgb
`
fs.writeFileSync(
  'unreal/project/House.hlsl',
  macros + unreal + '\n#undef SampleSheet\n#undef SampleWater\n#undef SampleDecor\n#undef SampleMural\n',
)
