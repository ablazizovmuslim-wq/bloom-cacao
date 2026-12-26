// smooth union of tapered capsules + a wall of revolution + a puddle (gcc -O3 -march=native -ffast-math -shared -fPIC)
#include <math.h>
static inline float smin(float a,float b,float k){float h=fmaxf(k-fabsf(a-b),0.f)/k;return fminf(a,b)-h*h*k*.25f;}
static inline float seg(float px,float py,float pz,const float*c){float bx=c[3]-c[0],by=c[4]-c[1],bz=c[5]-c[2],ax=px-c[0],ay=py-c[1],az=pz-c[2];float t=(ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz+1e-9f);t=t<0?0:t>1?1:t;ax-=bx*t;ay-=by*t;az-=bz*t;return sqrtf(ax*ax+ay*ay+az*az)-(c[6]+(c[7]-c[6])*t);}
// w: R0,R1,H,thick0,thick1,Rp,hp,N,phase,amp,rip,on
void field(float*o,int nx,int ny,int nz,float x0,float y0,float z0,float d,const float*c,int nc,const float*w,float k){
 for(int i=0;i<nx;i++)for(int j=0;j<ny;j++){float x=x0+i*d,y=y0+j*d,r=sqrtf(x*x+y*y),a=atan2f(y,x);
  float sc=1.f+w[9]*cosf(w[7]*a+w[8])+w[9]*.5f*sinf(3*a+1.f)+w[9]*.35f*cosf(5*a+2.f),Rp=w[5]*(1.f+.040f*sinf(2*a+.6f)+.022f*cosf(3*a));
  for(int l=0;l<nz;l++){float z=z0+l*d,s=1e3f;
   for(int q=0;q<nc;q++){float e=seg(x,y,z,c+q*8);s=smin(s,e,k);}
   if(w[11]>0){float H=w[2]*sc,best=1e3f;int M=7;float pr=w[0],pz=0;for(int m=1;m<=M;m++){float t=(float)m/M,qr=w[0]+(w[1]-w[0])*t*t*.75f+(w[1]-w[0])*.25f*t,qz=H*t;float br=qr-pr,bz=qz-pz,ar=r-pr,az=z-pz,u=(ar*br+az*bz)/(br*br+bz*bz+1e-9f);u=u<0?0:u>1?1:u;float er=ar-br*u,ez=az-bz*u,th=w[3]+(w[4]-w[3])*((m-1+u)/M);float e=sqrtf(er*er+ez*ez)-th;if(e<best)best=e;pr=qr;pz=qz;}s=smin(s,best,k*1.4f);
    float zr=w[10]*sinf((r-w[0])*13.f)*expf(-fabsf(r-w[0])*1.6f),qx=r-Rp+w[6],qz=fabsf(z+.02f)-w[6]*.55f-zr*(z>0);float ax=qx>0?qx:0,az2=qz>0?qz:0;float e=sqrtf(ax*ax+az2*az2)+fminf(fmaxf(qx,qz),0.f)-w[6]*.45f;s=smin(s,e,k*1.8f);}
   o[(i*ny+j)*nz+l]=s;}}}
