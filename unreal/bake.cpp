// Offline, deterministic light bake. The two renderers share the same mesh, contact shadows and bounce tint.
#include <embree4/rtcore.h>
#include <vector>
#include <algorithm>
#include <cmath>
#include <fstream>
#include <iostream>
using namespace std;
struct Vec {
    float x,y,z;
    Vec operator+(Vec b) const { return {x+b.x,y+b.y,z+b.z}; }
    Vec operator-(Vec b) const { return {x-b.x,y-b.y,z-b.z}; }
    Vec operator*(float s) const { return {x*s,y*s,z*s}; }
    float dot(Vec b) const { return x*b.x+y*b.y+z*b.z; }
};
struct Light { Vec p; float power, radius, cool; };
#pragma pack(push,1)
struct Vertex {
    int16_t x,y,z;
    int8_t nx,ny,nz;
    uint8_t r,g,b,style;
    Vec point() const { return {(x+27000)*.001f,(y+20000)*.001f,z*.001f}; }
    Vec normal() const {return {nx/127.f,ny/127.f,nz/127.f};}
};
#pragma pack(pop)

RTCScene scene;
bool shadow(Vec p, Vec d, float distance){
    RTCRay ray{};
    ray.org_x=p.x; ray.org_y=p.y; ray.org_z=p.z;
    ray.dir_x=d.x; ray.dir_y=d.y; ray.dir_z=d.z;
    ray.tnear=.003f; ray.tfar=distance; ray.mask=~0u;
    rtcOccluded1(scene,&ray);
    return ray.tfar<0;
}
int main(){
    ifstream in("raw.bin",ios::binary);
    unsigned count, indices;
    in.read((char*)&count,4);
    in.read((char*)&indices,4);
    if(!in || !count || !indices) return 1;
    vector<Vertex> vertices(count);
    vector<unsigned> triangles(indices);
    in.read((char*)vertices.data(),count*sizeof(Vertex));
    in.read((char*)triangles.data(),indices*4);
    if(!in) return 1;
    ifstream lamps("lights.txt");
    vector<Light> lights;
    Light l;
    while(lamps>>l.p.x>>l.p.y>>l.p.z>>l.power>>l.radius>>l.cool) lights.push_back(l);
    RTCDevice device=rtcNewDevice(nullptr);
    scene=rtcNewScene(device);
    RTCGeometry geo=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
    Vec* points=(Vec*)rtcSetNewGeometryBuffer(geo,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,count);
    for(unsigned i=0;i<count;i++) points[i]=vertices[i].point();
    rtcSetSharedGeometryBuffer(geo,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,triangles.data(),0,12,indices/3);
    rtcCommitGeometry(geo);
    rtcAttachGeometry(scene,geo);
    rtcCommitScene(scene);
    vector<Vec> rays;
    for(int i=0;i<48;i++){
        float z=(i+.5f)/48.f, a=2.39996f*i, r=sqrtf(1-z*z);
        rays.push_back({cosf(a)*r,sinf(a)*r,z});
    }
    cout<<count<<" vertices, "<<lights.size()<<" emitters"<<endl;
    #pragma omp parallel for schedule(dynamic,2048)
    for(unsigned i=0;i<count;i++){
        Vertex& v=vertices[i];
        if(v.style==4 || v.style==5 || v.style==7) continue;
        Vec n=v.normal(), p=points[i]+n*.009f;
        float occ=0;
        for(auto ray:rays){
            float f=n.dot(ray);
            if(shadow(p,f>0?ray:ray*(-1),.72f)) occ+=fabsf(f)/24;
        }
        float ambient=(.60f+.10f*n.z+.045f*n.y-.04f*n.x)*(1-.81f*min(1.f,occ));
        Vec c{ambient,ambient*.974f,ambient*.932f};
        for(auto light:lights){
            Vec delta=light.p-p;
            float dist2=delta.dot(delta);
            if(dist2>light.radius*light.radius || n.dot(delta)<=0) continue;
            float dist=sqrtf(dist2);
            Vec d=delta*(1/dist);
            float gain=light.power*n.dot(d)*powf(1-dist/light.radius,2)/(.36f+dist2);
            if(gain<.003f || shadow(p,d,dist-.04f)) continue;
            Vec tone=light.cool>.5f ? Vec{1,1,1.01f}: Vec{1,.76f,.44f};
            c=c+tone*gain;
        }
        auto apply=[](int col,float intensity){
            float value=col*sqrtf(max(.025f,intensity));
            if(value>215) value=215+40*(1-expf((215-value)/40));
            return (uint8_t)min(255.f,value);
        };
        v.r=apply(v.r,c.x); v.g=apply(v.g,c.y); v.b=apply(v.b,c.z);
    }
    ofstream out("house.bin",ios::binary);
    out.write((char*)&count,4);
    out.write((char*)&indices,4);
    out.write((char*)vertices.data(),count*sizeof(Vertex));
    out.write((char*)triangles.data(),indices*4);
}
