#include <cmath>
#include <algorithm>
using namespace std;
struct V {
 double x,y,z;
 V operator-(V p)const{return {x-p.x,y-p.y,z-p.z};}
 double dot(V p)const{return x*p.x+y*p.y+z*p.z;}
 V cross(V p)const{return {y*p.z-z*p.y,z*p.x-x*p.z,x*p.y-y*p.x};}
};
struct Tri{
 V p[3],l,h,e1,e2;
 void init(){e1=p[1]-p[0];e2=p[2]-p[0];l=p[0];h=p[0];
 for(int i=1;i<3;i++){auto t=p[i];l.x=min(l.x,t.x);l.y=min(l.y,t.y);l.z=min(l.z,t.z);h.x=max(h.x,t.x);h.y=max(h.y,t.y);h.z=max(h.z,t.z);}}
 bool box(const Tri& b)const{
 return !(h.x<b.l.x||h.y<b.l.y||h.z<b.l.z||l.x>b.h.x||l.y>b.h.y||l.z>b.h.z);}
 bool poke(V a,V b)const{
 auto d=b-a,q=d.cross(e2);double det=q.dot(e1);if(fabs(det)<1e-12)return false;
 auto t=a-p[0];double u=t.dot(q)/det;if(u<1.e-6||u>1-1.e-6)return false;
 auto r=t.cross(e1);double v=d.dot(r)/det;if(v<1.e-6||u+v>1-1.e-6)return false;
 double z=e2.dot(r)/det;return z>1.e-5&&z<1-1.e-5;
 }
 bool hit(const Tri& t)const{
 for(int i=0;i<3;i++)if(poke(t.p[i],t.p[(i+1)%3])||t.poke(p[i],p[(i+1)%3]))return true;
 return false;}
};
extern "C" int test(int n,V* a,int m,V* b){
 Tri A,B;
 for(int i=0;i<n;i++){
 copy(a+3*i,a+3*i+3,A.p);A.init();
 for(int j=0;j<m;j++){
 copy(b+3*j,b+3*j+3,B.p);B.init();
 if(A.box(B)&&A.hit(B))return i+1;
 }}
 return 0;
}
