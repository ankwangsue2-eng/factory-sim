#include <queue>
#include <utility>
#include <cmath>
using namespace std;
extern "C" void trace(int N,int W,unsigned char *c,int start,int *parent){
 vector<int>d(N,1<<29);priority_queue<pair<int,int>>q;
 d[start]=0;parent[start]=start;q.emplace(0,start);
 while(!q.empty()){
 auto [v,p]=q.top();q.pop();if(-v!=d[p])continue;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
 int j=p+y*W+x;
 if(!c[j]||!c[p+x]||!c[p+y*W])continue;
 int z=-v+(c[j]+c[p])*(x*y?14:10);
 if(z<d[j]){parent[j]=p;d[j]=z;q.emplace(-z,j);}
 }
 }
}
