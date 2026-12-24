// Everything that grows: islands, grass, flowers, trees, clouds, water. All built in code.
import * as T from './three.module.min.js';
export const U={t:{value:0},m:{value:new T.Vector3(0,-999,0)},gust:{value:0}};
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,seg=(x,a,b)=>clamp((x-a)/(b-a)),io=x=>x*x*x*(x*(6*x-15)+10),ss=(a,b,x)=>{x=seg(x,a,b);return x*x*(3-2*x)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const PI=Math.PI,S=Math.sin,C=Math.cos,hy=Math.hypot;
const PM=(()=>{const r=rng(11),p=[...Array(256).keys()];for(let i=255;i;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}return[...p,...p]})(),GR=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
export function noise(x,y,z=0){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;const f=t=>t*t*t*(t*(t*6-15)+10),u=f(x),v=f(y),w=f(z),g=(i,j,k)=>{const q=GR[PM[PM[PM[X+i&255]+(Y+j&255)]+(Z+k&255)]%12];return q[0]*(x-i)+q[1]*(y-j)+q[2]*(z-k)};
 return mix(mix(mix(g(0,0,0),g(1,0,0),u),mix(g(0,1,0),g(1,1,0),u),v),mix(mix(g(0,0,1),g(1,0,1),u),mix(g(0,1,1),g(1,1,1),u),v),w)}
const lin=h=>new T.Color(h);
// ---------- materials
const WIND=`uniform float uT,uG;uniform vec3 uM;
vec3 sway(vec3 w,vec3 b,float h,float k){float a=sin(uT*1.3+b.x*.055+b.z*.04)+.5*sin(uT*2.7+b.x*.13-b.z*.1)+uG*1.6*sin(uT*7.+b.x*.2);float f=sin(uT*5.1+b.x*1.7+b.z*2.3)*.25;vec2 d=vec2(.9,.42)*(a*.55+.35+f)*h*h*k;w.xz+=d;w.y-=dot(d,d)*.12/max(h,.4);
 vec2 q=b.xz-uM.xz;float r=length(q);float p=smoothstep(11.,0.,r)*step(abs(b.y-uM.y),30.)*h*min(k*9.,1.)*.7;w.xz+=q/max(r,.1)*p;w.y-=p*.45;return w;}`;
export function windy(m,{k=.05,h='position.y',soft=true,add=''}={}){m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.uniforms.uG=U.gust;s.uniforms.uM=U.m;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+WIND)
 .replace('#include <project_vertex>',`vec4 wq=vec4(transformed,1.);vec4 b0=vec4(0.,0.,0.,1.);
#ifdef USE_INSTANCING
 wq=instanceMatrix*wq;b0=instanceMatrix*b0;float sc=length(instanceMatrix[1].xyz);
#else
 float sc=1.;b0=vec4(transformed.x,0.,transformed.z,1.);
#endif
 wq=modelMatrix*wq;b0=modelMatrix*b0;wq.xyz=sway(wq.xyz,b0.xyz,(${h})*sc,${k.toFixed(4)});${add}
 vec4 mvPosition=viewMatrix*wq;gl_Position=projectionMatrix*mvPosition;`);
 if(soft)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};m.customProgramCacheKey=()=>k+h+soft+add;return m}
export const leafy=o=>windy(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:o.em||'#000',emissiveIntensity:.22}),o);
export const plain=new T.MeshLambertMaterial({vertexColors:true}),flat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
// ---------- small mesh builder
export class G{constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 v(x,y,z,nx,ny,nz,c,k=1){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(c.r*k,c.g*k,c.b*k);return this.p.length/3-1}
 f(...a){this.i.push(...a)}
 // a leaf or petal from point o along d, bending, w wide
 leaf(o,d,up,L,w,c0,c1,{n=3,bend=0,shape=u=>S(PI*Math.min(1,u*.86+.1)),nup=.7,fold=.2}={}){const D=new T.Vector3(...d).normalize(),N=new T.Vector3(...up),B=new T.Vector3().crossVectors(D,N).normalize();N.crossVectors(B,D);const p=new T.Vector3(...o),b=this.p.length/3,q=D.clone(),c=new T.Color();
  for(let i=0;i<=n;i++){const u=i/n,W=w*shape(u);c.copy(c0).lerp(c1,u);const nn=N.clone().multiplyScalar(1-nup).add(new T.Vector3(0,nup,0)).normalize();for(const s of i<n||shape(1)>.05?[-1,1]:[0]){this.v(p.x+B.x*s*W+N.x*Math.abs(s)*W*fold,p.y+B.y*s*W+N.y*Math.abs(s)*W*fold,p.z+B.z*s*W+N.z*Math.abs(s)*W*fold,nn.x,nn.y,nn.z,c)}q.applyAxisAngle(B,bend/n);p.addScaledVector(q,L/n)}
  const two=shape(1)>.05;for(let i=0;i<n;i++){const a=b+i*2;if(i<n-1||two)this.f(a,a+1,a+2,a+1,a+3,a+2);else this.f(a,a+1,a+2)}}
 tube(P,R,c0,c1,m=6){const n=P.length,up=new T.Vector3(.3,.2,.93),b=this.p.length/3,c=new T.Color();for(let i=0;i<n;i++){const t=P[Math.min(n-1,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize(),x=new T.Vector3().crossVectors(t,up).normalize(),y=new T.Vector3().crossVectors(x,t);c.copy(c0).lerp(c1,i/(n-1));for(let j=0;j<m;j++){const a=2*PI*j/m,q=x.clone().multiplyScalar(C(a)).addScaledVector(y,S(a));this.v(P[i].x+q.x*R[i],P[i].y+q.y*R[i],P[i].z+q.z*R[i],q.x,q.y,q.z,c)}}
  for(let i=0;i<n-1;i++)for(let j=0;j<m;j++){const k=(j+1)%m;this.f(b+i*m+j,b+i*m+k,b+(i+1)*m+j,b+i*m+k,b+(i+1)*m+k,b+(i+1)*m+j)}}
 ball(o,r,c0,c1,n=5,sy=1){const b=this.p.length/3,m=n*2,c=new T.Color();for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=PI*i/n,a=2*PI*j/m,x=S(t)*C(a),y=C(t),z=S(t)*S(a);c.copy(c0).lerp(c1,.5+.5*y);this.v(o[0]+x*r,o[1]+y*r*sy,o[2]+z*r,x,y,z,c)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=b+i*(m+1)+j;this.f(a,a+1,a+m+1,a+1,a+m+2,a+m+1)}}
 geo(auto){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);if(auto)g.computeVertexNormals();return g}}
const M4=new T.Matrix4(),Q=new T.Quaternion(),Q2=new T.Quaternion(),V3=(x,y,z)=>new T.Vector3(x,y,z),UP=V3(0,1,0);
export function scatter(geo,mat,L,{cast=false,recv=true}={}){const m=new T.InstancedMesh(geo,mat,L.length),c=new T.Color();L.forEach((e,i)=>{Q.setFromAxisAngle(UP,e.r||0);if(e.n)Q.premultiply(Q2.setFromUnitVectors(UP,e.n));if(e.q)Q.copy(e.q);const s=e.s;M4.compose(V3(e.x,e.y,e.z),Q,Array.isArray(s)?V3(...s):V3(s,s,s));m.setMatrixAt(i,M4);if(e.c)m.setColorAt(i,c.copy(e.c))});m.castShadow=cast;m.receiveShadow=recv;m.frustumCulled=false;return m}
// ---------- prototypes
export function blade(){const g=new G,a=lin('#1f4a12'),b=lin('#a2c465');for(let i=0;i<=3;i++){const u=i/3,w=.075*(1-u**1.7)+.002,x=.34*u*u,c=a.clone().lerp(b,u**.85);if(i<3){g.v(x,u,-w,.25,.95,-.35,c);g.v(x,u,w,.25,.95,.35,c)}else g.v(x,u,0,.2,.98,0,c)}g.f(0,1,2,1,3,2,2,3,4,3,5,4,4,5,6);return g.geo()}
export function flower(kind,r){const g=new G,st=lin('#5d9632'),sd=lin('#3c6e1f'),h=1;const lean=(r()-.5)*.25,P=[0,.33,.66,1].map(u=>V3(lean*u*u,u*h,0));g.tube(P,[.018,.016,.014,.012],sd,st,4);const o=[lean,1,0];
 for(let i=0;i<3;i++){const a=r()*6.28;g.leaf([lean*.02,.04,0],[C(a),1.1,S(a)],[-C(a),.6,-S(a)],.42,.045,sd,st,{bend:.9})}
 if(kind==='daisy'||kind==='pink'){const c0=lin(kind==='pink'?'#ff9dbd':'#ffffff'),c1=lin(kind==='pink'?'#ffd3e0':'#fffaf0');for(let i=0;i<13;i++){const a=2*PI*i/13;g.leaf(o,[C(a),.22+.12*r(),S(a)],[0,1,0],.23,.042,c0,c1,{bend:-.35,n:2,shape:u=>.45+.55*S(PI*Math.min(1,u*.8+.1))})}g.ball([lean,1.015,0],.062,lin('#d98a00'),lin('#ffd21f'),4,.6)}
 if(kind==='poppy'){for(let k=0;k<2;k++)for(let i=0;i<4;i++){const a=PI/2*i+k*.78;g.leaf([lean,.98,0],[C(a),.42+k*.35,S(a)],[-C(a)*.3,1,-S(a)*.3],.24,.15,lin('#c81c0c'),lin('#ff6a3c'),{bend:.75,n:4,shape:u=>.25+.85*S(PI*Math.min(.93,u*.72+.06)),nup:.35})}g.ball([lean,1.04,0],.045,lin('#120a12'),lin('#3a2a36'),4)}
 if(kind==='lav'){for(let i=0;i<34;i++){const u=i/34,a=i*2.4,y=.42+.6*u,R=.085*(1-u*.7);g.leaf([lean*y*y,y,0],[C(a),.55,S(a)],[0,1,0],R*1.5,R*.62,lin('#5a3cc4'),lin('#b9a0ff'),{n:2,bend:-.2,nup:.4})}}
 if(kind==='corn'){for(let i=0;i<18;i++){const a=i*2.4;g.leaf(o,[C(a),.5+.6*(i/18),S(a)],[0,1,0],.17,.045,lin('#1c3fd0'),lin('#6e9bff'),{n:2,bend:-.3,shape:u=>.3+.9*u})}}
 return g.geo()}
export function blossom(){const g=new G,a=lin('#f08fb2'),b=lin('#fff1f5');for(let i=0;i<5;i++){const t=2*PI*i/5;g.leaf([0,0,0],[C(t),.35,S(t)],[0,1,0],1,.42,a,b,{n:2,bend:-.2,shape:u=>.25+.9*S(PI*Math.min(.9,u*.7+.1)),nup:.85})}return g.geo()}
export function pine(r,H=34){const g=new G,tr=[lin('#3b2618'),lin('#6b4a30')],n=15;g.tube([0,.3,.7,1].map(u=>V3(0,u*H,0)),[1.15,.85,.4,.05],...tr,7);const d=lin('#0e3a2c'),l=lin('#5da35c');
 for(let t=0;t<n;t++){const u=t/(n-1),y=H*(.13+.83*u),R=H*.30*(1-u)**.85+.7,m=Math.round(mix(21,8,u)),o=r()*6;for(let i=0;i<m;i++){const a=o+2*PI*(i+r()*.5)/m,k=R*(.8+.35*r());g.leaf([C(a)*R*.05,y+H*.05,S(a)*R*.05],[C(a),-.30-.15*r(),S(a)],[C(a)*.3,1,S(a)*.3],k,k*.23,d,l,{n:3,bend:.5,shape:u=>.55+.8*S(PI*Math.min(1,u*.75+.05))-u*u*.9,nup:.35,fold:-.35})}}
 for(let i=0;i<5;i++){const a=i*1.26;g.leaf([0,H*.95,0],[C(a)*.35,1,S(a)*.35],[C(a),.3,S(a)],H*.09,.35,d,l,{n:2,nup:.3})}return g.geo()}
export function sakura(r,H=54){const g=new G,c0=lin('#2c1c16'),c1=lin('#6d4a3c'),tips=[];(function grow(p,d,L,R,lv){const n=6,P=[p.clone()],W=[R];let q=p.clone();d=d.clone();const gs=()=>(r()+r()+r()-1.5)*.8;for(let i=0;i<n;i++){d.add(V3(gs()*.2,gs()*.13+(lv<2?.05:-.02),gs()*.2)).normalize();q=q.clone().addScaledVector(d,L/n);P.push(q);W.push(R*(1-.42*(i+1)/n));if(lv>1&&i)tips.push(q)}g.tube(P,W,c0,c1,lv<2?8:5);if(lv<4)for(let k=0;k<(lv<3?3:2);k++){const i=k?3+(r()*4|0):n,a=r()*6.28,sp=k?.6+r()*.5:.35;grow(P[Math.min(n,i)],d.clone().add(V3(C(a)*sp,.25*sp,S(a)*sp)).normalize(),L*(.62+.2*r()),W[Math.min(n,i)]*.72,lv+1)}})(V3(0,-1.5,0),V3(-.18,1,.05).normalize(),H*.40,2.4,0);return{g:g.geo(),tips}}
// ---------- floating island
export function island({R=58,seed=1,H=()=>0,rock=['#8d8378','#5d5148','#b3a79a'],top=['#38611f','#5f8438'],depth=50,na=220}){const o=seed*13.7,edge=a=>R*(1+.11*noise(C(a)*1.3+o,S(a)*1.3,2.2)+.06*noise(C(a)*4+o,S(a)*4,7)),h=(x,z)=>{const r=hy(x,z),d=Math.max(0,(r-edge(Math.atan2(z,x))+6)/6);return H(x,z)-4.2*d*d};
 const g=new G,nr=46,nb=62,A=lin(top[0]),B=lin(top[1]),K=rock.map(lin),soil=lin('#4a2f1c'),c=new T.Color();
 for(let i=0;i<=nr;i++)for(let j=0;j<=na;j++){const a=2*PI*j/na,r=edge(a)*(i/nr),x=r*C(a),z=r*S(a);c.copy(A).lerp(B,clamp(.5+noise(x*.09+o,z*.09)*1.2+.3*noise(x*.4,z*.4,o)));g.v(x,h(x,z)-.2,z,0,1,0,c)}
 for(let i=1;i<=nb;i++)for(let j=0;j<=na;j++){const u=i/nb,a=2*PI*j/na,r=edge(a)*Math.max(.02,(1-u)**.62*(1+.1*S(u*9)));let x=r*C(a),z=r*S(a),y=-4.4-u*depth*(1+.25*noise(C(a)*1.5+o,S(a)*1.5,5));const q=noise(x*.07+o,z*.07,y*.05)*8+Math.abs(noise(x*.15,z*.15,y*.1+o))*8-Math.abs(noise(x*.4,z*.4,y*.3))*2.4,k=1+q/Math.max(14,r)*Math.min(1,u*5);x*=k;z*=k;const s=noise(x*.12+o,z*.12,y*.18),b=noise(x*.5,z*.5,y*.9);c.copy(K[0]).lerp(K[1],clamp(.45+s*1.3)).lerp(K[2],clamp(b*1.1));c.lerp(soil,ss(.10,.0,u+s*.05)*.95);c.multiplyScalar(mix(1,.72,u));g.v(x,y+noise(x*.1,z*.1,9)*4*Math.min(1,u*4),z,0,0,0,c)}
 for(let i=0;i<nr+nb;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;g.f(a,a+1,b,a+1,b+1,b)}
 const G_=g.geo(true),m=new T.Mesh(G_,plain);
 // close the seam of the normals
 const N=G_.attributes.normal;for(let i=0;i<=nr+nb;i++){const a=i*(na+1),b=a+na;const v=V3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}
 m.receiveShadow=true;m.castShadow=false;return{m,edge,h}}
export function meadow({edge,h},n,r,{R=58,clear=()=>false,size=[2.2,4.6],near=0,rim=true}={}){const L=[],c=new T.Color();let k=0;while(L.length<n&&k++<n*6){const a=r()*6.283,e=edge(a),q=Math.sqrt(r())*(e+(rim?.6:-3)),x=q*C(a),z=q*S(a);if(clear(x,z))continue;const out=ss(e-7,e,q),nz=noise(x*.07,z*.07,3),s=mix(size[0],size[1],r()*.7+.3*clamp(.5+nz))*(1+.5*Math.max(0,noise(x*.2,z*.2,8)));c.setHSL(.262+.05*nz+.025*(r()-.5),.36,.56+.20*nz+.10*(r()-.5)).multiplyScalar(1.45);L.push({x,y:h(x,z)-.3,z,r:r()*6.28,s:[s*1.5,s,s*1.5],n:V3(C(a)*out*1.1+(r()-.5)*.35,1,S(a)*out*1.1+(r()-.5)*.35).normalize(),c:c.clone()})}return L}
export function stones(L,seed){const r=rng(seed),g=new G,K=[lin('#8f8a84'),lin('#c4beb6')];for(const[x,y,z,q]of L){const ico=new T.IcosahedronGeometry(1,3),p=ico.attributes.position,b=g.p.length/3,o=r()*50;for(let i=0;i<p.count;i++){const v=V3(p.getX(i),p.getY(i),p.getZ(i)),k=1+.42*noise(v.x*1.1+o,v.y*1.1,v.z*1.1)+.16*noise(v.x*3,v.y*3+o,v.z*3),c=K[0].clone().lerp(K[1],clamp(.5+v.y*.4+noise(v.x*4,v.y*4,v.z*4)));g.v(x+v.x*k*q*1.2,y+v.y*k*q*.75,z+v.z*k*q,v.x,v.y,v.z,c);g.f(b+i)}}return new T.Mesh(g.geo(),plain)}
export function cloud(seed,w=14){const r=rng(seed),g=new G,a=lin('#c7d6ea'),b=lin('#ffffff');for(let i=0;i<9;i++){const u=(i/8-.5)*2,q=w*(.42-.22*u*u)*(.8+.4*r());g.ball([u*w,q*.55+(r()-.3)*w*.1,(r()-.5)*w*.55],q,a,b,9,.86)}return g.geo()}
// ---------- peaks
export function peaksH(x,z){const r=hy(x,z);let y=0;for(const[px,pz,h,w]of[[-6,-8,58,23],[19,-15,39,18],[-27,-12,33,17],[7,-27,34,17]]){const d=hy(x-px,z-pz)/w,rg=1-Math.abs(noise(x*.055+px,z*.055+pz))*2.1;y=Math.max(y,h*Math.max(0,1-d)**1.25*(.62+.5*rg))}y+=Math.abs(noise(x*.16,z*.16,4))*5*ss(4,18,y)+noise(x*.05,z*.05)*2;return y}
export function snow(is){const g=is.m.geometry,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,a=lin('#5b6b80'),b=lin('#8fa0b4'),w=lin('#ffffff'),k=new T.Color(),q=new T.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y<3.2)continue;const s=noise(x*.2,z*.2,y*.12);k.copy(a).lerp(b,clamp(.5+s*1.4));const f=ss(15,27,y+s*9+(n.getY(i)-.6)*20);k.lerp(w,f);q.setRGB(c.getX(i),c.getY(i),c.getZ(i)).lerp(k,ss(3.2,9,y+s*3));c.setXYZ(i,q.r,q.g,q.b)}}
// ---------- a square of sea
export function sea(W=74,D=30,n=110){const g=new G,c=new T.Color(1,1,1);for(let i=0;i<=n;i++)for(let j=0;j<=n;j++)g.v((j/n-.5)*W,0,(i/n-.5)*W,0,1,0,c);for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;g.f(a,b,a+1,a+1,b,b+1)}
 const side=(nx,nz)=>{const b=g.p.length/3,m=10;for(let k=0;k<=m;k++)for(let j=0;j<=n;j++){const s=(j/n-.5)*W;g.v(nx?nx*W/2:s*nz,-D*k/m,nz?nz*W/2:-s*nx,nx,0,nz,c)}for(let k=0;k<m;k++)for(let j=0;j<n;j++){const a=b+k*(n+1)+j,e=a+n+1;g.f(a,e,a+1,a+1,e,e+1)}};side(1,0);side(-1,0);side(0,1);side(0,-1);
 const splash={value:new T.Vector4(0,0,-9,0)},m=new T.MeshStandardMaterial({roughness:.16,metalness:0,color:0xffffff});m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.uniforms.uS=splash;s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform float uT;uniform vec4 uS;varying vec3 vP;varying float vH;
float wav(vec2 p){float r=length(p-uS.xy),a=uS.z;return 0.8*sin(p.x*.13+uT*1.1+.6*sin(p.y*.09))+.7*sin(p.y*.19-uT*1.4+p.x*.06)+.35*sin((p.x+p.y)*.41+uT*2.3)+.2*sin((p.x*.7-p.y)*.77-uT*2.9)+uS.w*3.*exp(-pow((r-a*17.)*.16,2.))*exp(-a*1.1);}`)
 .replace('#include <beginnormal_vertex>',`vec3 objectNormal=vec3(normal);float e=.35;if(normal.y>.5){float h0=wav(position.xz);objectNormal=normalize(vec3(h0-wav(position.xz+vec2(e,0.)),e,h0-wav(position.xz+vec2(0.,e))));}`)
 .replace('#include <begin_vertex>',`vec3 transformed=vec3(position);vH=wav(position.xz);transformed.y+=vH*smoothstep(-9.,0.,position.y);vP=transformed;`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uT;uniform vec4 uS;varying vec3 vP;varying float vH;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}`)
 .replace('#include <color_fragment>',`vec3 top=mix(vec3(.004,.085,.20),vec3(.02,.34,.44),smoothstep(-2.,2.,vH));float fo=nn(vP.xz*.35+uT*.12)*.6+nn(vP.xz*1.1-uT*.2)*.4;top=mix(top,vec3(.93,.98,1.),smoothstep(.70,.90,fo+vH*.12)*.9);float r=length(vP.xz-uS.xy);top=mix(top,vec3(1.),uS.w*exp(-uS.z*.9)*smoothstep(.45,.75,nn(vP.xz*.9)+.55*exp(-pow((r-uS.z*13.)*.18,2.))));
 float k=clamp(-vP.y/30.,0.,1.);vec3 sd=mix(vec3(.05,.48,.58),vec3(.004,.035,.12),pow(k,.62));float q=vP.x+vP.z*.8-vP.y*.35;float ca=(smoothstep(.45,.9,nn(vec2(q*.10+uT*.07,3.)))+.6*smoothstep(.5,.95,nn(vec2(q*.27-uT*.11,9.))))*pow(1.-k,2.2);sd+=vec3(.10,.34,.36)*ca;sd+=vec3(.6,.85,.85)*smoothstep(-1.1,-.1,vP.y-vH)*.5;
 diffuseColor.rgb=mix(top,sd,step(vP.y,vH-.12)*step(.01,1.-abs(normalize(vNormal).y)*0.));`).replace('#include <color_fragment>','')};
 const M=new T.Mesh(g.geo(),m);M.receiveShadow=true;return{m:M,splash}}
export function wingTex(c1,c2){const k=document.createElement('canvas');k.width=k.height=256;const x=k.getContext('2d'),up=()=>{x.beginPath();x.moveTo(6,150);x.bezierCurveTo(30,60,130,2,232,14);x.bezierCurveTo(262,60,214,130,150,150);x.bezierCurveTo(100,160,40,160,6,150)},lo=()=>{x.beginPath();x.moveTo(6,146);x.bezierCurveTo(70,140,170,140,186,176);x.bezierCurveTo(196,226,140,256,104,244);x.bezierCurveTo(60,226,20,190,6,146)};
 for(const f of[lo,up]){f();x.fillStyle='#17131a';x.fill();x.save();f();x.clip();const g=x.createRadialGradient(20,146,8,60,130,190);g.addColorStop(0,c2);g.addColorStop(.75,c1);x.fillStyle=g;x.lineWidth=30;f();x.fill();x.strokeStyle='#17131a';x.stroke();x.lineWidth=2.4;for(let i=0;i<9;i++){x.beginPath();x.moveTo(6,148);x.quadraticCurveTo(80,120+i*8,240,-10+i*36);x.stroke()}x.fillStyle='#fff';for(let i=0;i<9;i++){x.beginPath();x.arc(f===up?238-i*10:180-i*9,f===up?26+i*13:196+i*6,3.6,0,7);x.fill()}x.restore()}
 const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
