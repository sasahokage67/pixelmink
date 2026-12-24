// The island is 96 frames rendered in Blender. Scrolling picks the frame; a square window
// redraws whatever is under it as a heat map, an ink print or an oil painting.
import {LABELS} from './labels.js';
const N=96,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,seg=(x,a,b)=>clamp((x-a)/(b-a)),io=x=>x*x*(3-2*x);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=$('#gl'),gl=cv.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:!!window.__still});
const c2=gl?null:cv.getContext('2d',{alpha:false});
if(!gl&&!c2)document.documentElement.classList.add('nogl');else start();

function start(){
const small=Math.min(innerWidth,innerHeight)*Math.min(devicePixelRatio,2)<820,dir=small?'s':'l';
// ---------- frames arrive in packs: first every 8th frame, then the ones between
const blobs=new Array(N),bmp=new Map();let have=0,dirty=true;
(async()=>{for(let k=0;k<8;k++){try{const m=await import(`./${dir}${k}.js`);for(const[f,b]of Object.entries(m.default)){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);blobs[f]=new Blob([u],{type:'image/webp'});have++}dirty=true}catch(e){console.warn(e)}}})();
function near(f){for(let d=0;d<N;d++){if(blobs[f-d])return f-d;if(blobs[f+d])return f+d}return -1}
function get(f){let e=bmp.get(f);if(e){bmp.delete(f);bmp.set(f,e);return e.b}if(!blobs[f])return null;e={b:null};bmp.set(f,e);createImageBitmap(blobs[f]).then(b=>{e.b=b;dirty=true});if(bmp.size>18){const[k,o]=bmp.entries().next().value;if(o.b&&o.b!==pic)o.b.close();bmp.delete(k)}return null}

// ---------- two ways to paint: a shader, or a plain canvas where there is no WebGL
let pic=null;
const plain=()=>{const c=document.createElement('canvas'),q=c.getContext('2d',{willReadFrequently:true}),n=c.width=c.height=150,noise=Float32Array.from({length:n*n},()=>Math.random()-.5);
 const ramp=st=>Array.from({length:256},(_,i)=>{const x=i/255;for(let k=1;k<st.length;k++)if(x<=st[k][0]){const a=st[k-1],b=st[k],z=(x-a[0])/(b[0]-a[0]);return[1,2,3].map(j=>255*mix(a[j],b[j],z))}return st.at(-1).slice(1).map(v=>v*255)});
 const T=[ramp([[0,.32,.04,.36],[.25,.88,.13,.16],[.58,1,.55,.10],[1,1,.93,.50]]),ramp([[0,.055,.055,.065],[.35,.055,.055,.065],[.37,.6,.59,.57],[.69,.6,.59,.57],[.71,.965,.955,.93],[1,.965,.955,.93]]),ramp([[0,.03,.07,.24],[.4,.10,.27,.62],[.75,.45,.68,.83],[1,.97,.87,.42]]),ramp([[0,.30,.02,.14],[.5,.93,.20,.44],[1,1,.93,.92]])],A=[.08,.18,.42,.08];
 return(X,Y,s,x,y,z,fb,lw)=>{const w=cv.width,h=cv.height;c2.fillStyle='#fff';c2.fillRect(0,0,w,h);if(!pic)return;c2.drawImage(pic,X,Y,s,s);
  const fade=(x0,y0,x1,y1,a,b,c,d)=>{const g=c2.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');c2.fillStyle=g;c2.fillRect(a,b,c,d)},e=s*.13,b=s*fb;
  fade(X,0,X+e,0,X-1,Y,e+1,s);fade(X+s,0,X+s-e,0,X+s-e,Y,e+1,s);fade(0,Y+s,0,Y+s-b,X,Y+s-b,s,b+1);
  if(z<3)return;q.fillStyle='#fff';q.fillRect(0,0,n,n);q.drawImage(cv,x,y,z,z,0,0,n,n);const im=q.getImageData(0,0,n,n),o=im.data,k=io(cut)*n;
  for(let i=0,j=0;i<n*n;i++,j+=4){const st=i%n<k?nxt:sty,l=(o[j]*.3+o[j+1]*.59+o[j+2]*.11)/255+noise[i]*A[st],v=T[st][l<=0?0:l>=1?255:l*255|0];o[j]=v[0];o[j+1]=v[1];o[j+2]=v[2]}
  q.putImageData(im,0,0);c2.drawImage(c,x,y,z,z);c2.strokeStyle='#1d1d1f';c2.lineWidth=lw;c2.strokeRect(x+lw/2,y+lw/2,z-lw,z-lw)}};
const paint=gl?shader():plain();
function shader(){
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;uniform sampler2D t;uniform vec2 res;uniform vec4 box,win;uniform float sty,nxt,cut,time,px,fb;
float L(vec3 c){return dot(c,vec3(.30,.59,.11));}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 at(vec2 u){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec3(1.);vec3 c=texture2D(t,u).rgb;
 float e=smoothstep(0.,.13,u.x)*smoothstep(0.,.13,1.-u.x)*smoothstep(0.,fb,1.-u.y)*smoothstep(0.,.03,u.y);return mix(vec3(1.),c,e);}
vec3 heat(vec2 u){float l=pow(L(at(u)),.8);l=1.-l*.94;vec3 a=vec3(1.,.93,.50),b=vec3(1.,.55,.10),c=vec3(.88,.13,.16),d=vec3(.32,.04,.36);return l<.33?mix(a,b,l*3.):l<.66?mix(b,c,l*3.-1.):mix(c,d,l*3.-2.);}
vec3 ink(vec2 u){float l=L(at(u))+(n(u*38.)-.5)*.13+(n(u*150.)-.5)*.10;return l>.70?vec3(.965,.955,.93):l>.36?vec3(.60,.59,.57):vec3(.055,.055,.065);}
vec3 rose(vec2 u){float l=L(at(u));return mix(vec3(.30,.02,.14),mix(vec3(.93,.20,.44),vec3(1.,.93,.92),smoothstep(.45,1.,l)),smoothstep(.02,.52,l));}
vec3 oil(vec2 u){vec2 e=vec2(.006,0.);float gx=L(at(u+e))-L(at(u-e)),gy=L(at(u+e.yx))-L(at(u-e.yx));vec2 g=vec2(-gy,gx);float a=6.283*n(u*3.3+4.)+2.5*n(u*8.);vec2 v=normalize(g*9.+vec2(cos(a),sin(a))*.55);
 vec3 c=vec3(0.);float s=0.,w=0.;for(int i=-6;i<=6;i++){float k=float(i);vec2 q=u+v*k*.0026;c+=at(q);s+=h(floor(q*330.));w+=1.;}c/=w;s=s/w;float l=clamp(L(c)+(s-.5)*1.5,0.,1.);
 vec3 y=l<.4?mix(vec3(.03,.07,.24),vec3(.10,.27,.62),l*2.5):l<.75?mix(vec3(.10,.27,.62),vec3(.45,.68,.83),(l-.4)/.35):mix(vec3(.45,.68,.83),vec3(.97,.87,.42),(l-.75)*4.);return mix(y,c,.22);}
vec3 look(float s,vec2 u){return s<.5?heat(u):s<1.5?ink(u):s<2.5?oil(u):rose(u);}
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),u=(p-box.xy)/box.zw;vec3 c=at(u);
 vec2 q=(p-win.xy)/win.zw;if(win.z>2.&&q.x>=0.&&q.x<=1.&&q.y>=0.&&q.y<=1.){vec2 d=min(p-win.xy,win.xy+win.zw-p);if(min(d.x,d.y)<px)c=vec3(.11);else{c=look(q.x<cut?nxt:sty,u);c+=(h(p+fract(time)*91.)-.5)*.07;}}
 gl_FragColor=vec4(c,1.);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);gl.useProgram(pr);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const U=Object.fromEntries(['res','box','win','sty','nxt','cut','time','px','fb'].map(k=>[k,gl.getUniformLocation(pr,k)]));
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>location.reload());
return(X,Y,s,x,y,z,fb,lw)=>{if(pic){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pic);pic=null}
 gl.uniform2f(U.res,cv.width,cv.height);gl.uniform4f(U.box,X,Y,s,s);gl.uniform4f(U.win,x,y,z,z);gl.uniform1f(U.sty,sty);gl.uniform1f(U.nxt,nxt);gl.uniform1f(U.cut,io(cut));gl.uniform1f(U.time,calm?0:Math.floor(now*14)/14);gl.uniform1f(U.fb,fb);gl.uniform1f(U.px,lw);gl.drawArrays(gl.TRIANGLES,0,3)}}


// ---------- petals blown off the tree
const air=$('#air'),ax=air.getContext('2d'),petals=[...Array(calm?0:16)].map(()=>({x:Math.random(),y:Math.random(),z:.5+Math.random()*.8,a:Math.random()*6,s:Math.random()*6,vx:0,vy:0}));
function blow(dt,t,k){ax.clearRect(0,0,air.width,air.height);if(k<=0)return;const w=air.width,H=air.height;
 for(const p of petals){p.vx+=(-.035-.02*Math.sin(t*.6+p.s)-p.vx)*dt*1.5;p.vy+=(.05*p.z-p.vy)*dt*1.5;const dx=p.x*W-m.x,dy=p.y*H/D-m.y,d=Math.hypot(dx,dy);if(m.on&&d<130){p.vx+=dx/d*dt*1.6;p.vy+=dy/d*dt*1.6}
  p.x+=p.vx*dt;p.y+=p.vy*dt+.01*Math.sin(t*1.7+p.s)*dt;p.a+=dt*(.8+p.z);if(p.x<-.03||p.y>1.03||p.x>1.05){p.x=.45+Math.random()*.6;p.y=-.03-Math.random()*.1;p.vx=p.vy=0}
  ax.save();ax.translate(p.x*w,p.y*H);ax.rotate(p.a*.7+p.s);ax.scale(1,.35+.65*Math.abs(Math.cos(p.a)));ax.globalAlpha=k*.95;ax.fillStyle=p.s>4.5?'#fbe3ea':'#f2a9c0';const r=6.5*p.z*D;ax.beginPath();ax.moveTo(0,-r);ax.bezierCurveTo(r*.95,-r*.7,r*.75,r*.7,0,r);ax.bezierCurveTo(-r*.75,r*.7,-r*.95,-r*.7,0,-r);ax.fill();ax.restore()}}

// ---------- size, pointer
let W=1,H=1,D=1,tall=false;const m={x:0,y:0,on:false,t:-9},w={x:0,y:0,s:0};
function size(){const r=cv.getBoundingClientRect();W=r.width;H=r.height;D=Math.min(devicePixelRatio,gl?2:1.5);tall=W<H;for(const c of[cv,air]){c.width=W*D;c.height=H*D}if(gl)gl.viewport(0,0,cv.width,cv.height);dirty=true}
addEventListener('resize',size);
const pin=$('#robot .pin');pin.addEventListener('pointermove',e=>{const r=pin.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top;m.on=true;m.t=now},{passive:true});pin.addEventListener('pointerleave',()=>m.on=false);

const caps=$$('.cap').map(e=>({e,a:+e.dataset.a,b:+e.dataset.b,hi:e.id==='hi'})),labs=$$('.lab');
const prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
let P=0,now=0,last=0,cur=-1,sty=0,nxt=1,cut=0,wait=2.6;
// scroll -> frame, with rests at the exploded view and at the end
const MAP=[[0,0],[.10,6],[.32,31],[.44,48],[.62,60],[.80,88],[.95,95],[1,95]];
const frameAt=p=>{let i=0;while(i<MAP.length-2&&MAP[i+1][0]<p)i++;return mix(MAP[i][1],MAP[i+1][1],seg(p,MAP[i][0],MAP[i+1][0]))};
function frame(t){now=t/1000;const dt=Math.min(.05,now-last);last=now;const g=prog($('#robot'));P=calm?g:Math.abs(g-P)<.0002?g:P+(g-P)*(1-Math.exp(-dt*9));
 const r=$('#robot').getBoundingClientRect();if(r.bottom>-50&&r.top<innerHeight)draw(dt);film();if(!window.__still)requestAnimationFrame(frame)}
function draw(dt){
 const f=clamp(Math.round(frameAt(P)),0,N-1),k=near(f);
 if(k>=0&&k!==cur){let b=get(k);if(b){pic=b;cur=k}for(const d of[1,2,3,-1])blobs[k+d]&&get(k+d)}
 // the picture is square: beside the words on a wide screen, above them on a phone
 const end=io(seg(P,.66,.84)),s0=tall?W*1.32:Math.min(H*.98,W*.80),s=mix(s0,tall?W*1.7:Math.min(H*1.26,W*.82),end),side=tall?0:(io(seg(P,.09,.17))*(1-io(seg(P,.33,.42)))*.13+io(seg(P,.42,.48))*(1-end)*.10+end*.15)*W;
 const X=(W-s)/2+side,Y=mix(tall?H*mix(.55,.45,io(seg(P,.08,.17)))-s*.5:H-s+H*mix(.24,.055,io(seg(P,.05,.16))),tall?H*.42-s*.52:H*.5-s*.54,end);
 // the window: follows the pointer, wanders by itself otherwise
 const z=(tall?W*.40:Math.min(H*.30,W*.2)),idle=!m.on||now-m.t>5;let tx=X+s*(.5+.23*Math.sin(now*.31+.6)),ty=Y+s*(.46+.16*Math.sin(now*.43));if(!idle){tx=m.x;ty=m.y}
 if(calm&&idle){tx=X+s*.62;ty=Y+s*.42}
 const e=1-Math.exp(-dt*(idle?1.6:9));if(!w.s){w.x=tx;w.y=ty}w.x+=(tx-w.x)*e;w.y+=(ty-w.y)*e;const want=cur<0?0:z*(1-.0*end);w.s+=(want-w.s)*(1-Math.exp(-dt*5));
 wait-=dt;if(wait<0){cut=Math.min(1,cut+dt*(calm?9:2.6));if(cut>=1){sty=nxt;nxt=(nxt+1)%4;cut=0;wait=2.4}}
 const q=Math.round(w.s*D);paint(X*D,Y*D,s*D,Math.round(w.x*D-q/2),Math.round(w.y*D-q/2),q,mix(.04,tall?.26:.12,end),Math.max(1,Math.round(D)));
 blow(dt,now,1-.0*end);
 for(const c of caps){const i=c.hi?1:io(seg(P,c.a,c.a+.035)),o=c.b>1?1:1-io(seg(P,c.b-.035,c.b)),v=Math.min(i,o);c.e.style.opacity=v;c.e.style.visibility=v>.01?'visible':'hidden';c.e.style.transform=`translateY(${(1-i)*26-(1-o)*26}px)`}
 const lv=io(seg(P,.44,.48))*(1-io(seg(P,.60,.635))),L=LABELS[f],wd=tall?46:Math.min(110,W*.07);for(const l of labs){const[u,v]=L[l.dataset.k],d=+l.dataset.dx;let x=X+u*s,y=Y+v*s;l.style.opacity=lv;const sp=l.lastElementChild,sw=l._w||(l._w=sp.offsetWidth),room=(d>0?W-x:x)-sw-14,off=Math.min(wd+10,room),low=off<24;l.style.setProperty('--l',(low?0:off-10)+'px');sp.style[d>0?'left':'right']=(low?Math.min(room,-sw*.3):off)+'px';sp.style.top=low?'14px':'';l.style.transform=`translate(${x}px,${y}px)`}
}

// ---------- the empty window opens up to the whole screen
const vid=$('#win video'),win=$('#win'),wt=$('#win p'),vt=$('#vt');let vs=false;
new IntersectionObserver(e=>{vs=e[0].isIntersecting;vs&&!calm?vid.play().catch(()=>{}):vid.pause()},{rootMargin:'20%'}).observe($('#sait'));
function film(){if(!vs)return;const p=prog($('#sait')),k=io(seg(p,.12,.62)),W_=innerWidth,H_=innerHeight,a=Math.min(W_*.62,H_*.46);win.style.width=mix(a,W_,k)+'px';win.style.height=mix(a,H_,k)+'px';win.style.transform=`translateY(${(1-k)*H_*.13}px)`;win.style.outlineColor=k>.98?'transparent':'#1d1d1f';const o=1-io(seg(p,.10,.30));vt.style.opacity=o;vt.style.transform=`translateY(${-(1-o)*40}px)`;const q=io(seg(p,.62,.74));wt.style.opacity=q;wt.style.transform=`translateY(${(1-q)*24}px)`}

// the other clips play only while they are on screen
{const o=new IntersectionObserver(a=>a.forEach(e=>e.isIntersecting&&!calm?e.target.play().catch(()=>{}):e.target.pause()),{rootMargin:'15%'});$$('.pic video,#kontakt video').forEach(v=>o.observe(v))}

size();
window.__film=film;window.__have=()=>have;
window.__at=async(p,n=60)=>{const r=$('#robot');scrollTo({top:r.offsetTop+p*(r.offsetHeight-innerHeight),behavior:'instant'});P=p;const f=near(clamp(Math.round(frameAt(p)),0,N-1));get(f);await new Promise(r=>setTimeout(r,400));for(let i=0;i<n;i++){now+=1/60;draw(1/60)}film()};
if(!window.__still)requestAnimationFrame(t=>{last=t/1000;frame(t)});
}
