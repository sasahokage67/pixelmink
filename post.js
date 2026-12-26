// The picture is painted twice: as it is, and inside the window (or a manga page) in another style.
const F=`precision highp float;
uniform sampler2D tC;uniform highp sampler2D tD;uniform vec2 res;uniform vec4 win;uniform vec3 fx;uniform vec2 nf,fog;uniform float sty,nxt,cut,time,px,spd,pan,frameW,fade;
varying vec2 vUv;
float L(vec3 c){return dot(c,vec3(.30,.59,.11));}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){return n(p)*.5+n(p*2.03+7.)*.25+n(p*4.1+3.)*.125+n(p*8.3)*.0625;}
vec3 tone(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p>=.76){float d=.24,q=1.-d*d/(p+d-.76);c*=q/p;float g=1.-1./(.15*(p-q)+1.);c=mix(c,vec3(q),g);}return mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
float dep(vec2 u){float z=texture2D(tD,u).x;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
vec4 raw(vec2 u){return texture2D(tC,u);}
vec4 raw0(vec2 u){return texture2D(tC,u);}
vec3 at(vec2 u){vec4 c=raw0(u);return c.rgb+1.-c.a;}
// four-corner smoothing: turns grass and leaves into flat brush shapes
vec4 brush(vec2 u,float r){vec4 best=vec4(0.);float mv=9.;for(int q=0;q<4;q++){vec2 s=vec2(q<2?-1.:1.,(q==0||q==2)?-1.:1.);vec4 m=vec4(0.);float v=0.,w=0.;for(int i=0;i<3;i++)for(int j=0;j<3;j++){vec4 c=raw0(u+s*vec2(float(i),float(j))*r/res);m+=c;float l=L(c.rgb);v+=l*l;w+=l;}m/=9.;w/=9.;v=v/9.-w*w;if(v<mv){mv=v;best=m;}}return best;}
float line(vec2 u,float r){vec2 e=r/res;float d=dep(u),a=dep(u+vec2(e.x,0.)),b=dep(u-vec2(e.x,0.)),c=dep(u+vec2(0.,e.y)),f=dep(u-vec2(0.,e.y));float k=abs(a+b-2.*d)+abs(c+f-2.*d);float s=smoothstep(.030,.075,k/min(d,nf.y*.5));
 float l1=L(at(u+vec2(e.x,e.y))),l2=L(at(u-vec2(e.x,e.y))),l3=L(at(u+vec2(e.x,-e.y))),l4=L(at(u-vec2(e.x,-e.y)));return max(s,smoothstep(.50,.85,abs(l1-l2)+abs(l3-l4))*.6);}
vec3 heat(vec2 u){float l=pow(L(at(u)),.8);l=1.-l*.94;vec3 a=vec3(1.,.93,.50),b=vec3(1.,.55,.10),c=vec3(.88,.13,.16),d=vec3(.32,.04,.36);return l<.33?mix(a,b,l*3.):l<.66?mix(b,c,l*3.-1.):mix(c,d,l*3.-2.);}
vec3 rose(vec2 u){float l=L(at(u));return mix(vec3(.30,.02,.14),mix(vec3(.93,.20,.44),vec3(1.,.93,.92),smoothstep(.45,1.,l)),smoothstep(.02,.52,l));}
vec3 oil(vec2 u){vec2 asp=vec2(res.x/res.y,1.),e=vec2(.004,0.);float gx=L(at(u+e))-L(at(u-e)),gy=L(at(u+e.yx))-L(at(u-e.yx));vec2 g=vec2(-gy,gx);float a=6.283*n(u*asp*3.3+4.)+2.5*n(u*asp*8.);vec2 v=normalize(g*9.+vec2(cos(a),sin(a))*.55);
 vec3 c=vec3(0.);float s=0.,w=0.;for(int i=-5;i<=5;i++){float k=float(i);vec2 q=u+v*k*.0024;c+=at(q);s+=h(floor(q*asp*300.));w+=1.;}c/=w;s=s/w;float l=clamp(L(c)+(s-.5)*1.5,0.,1.);
 vec3 y=l<.4?mix(vec3(.03,.07,.24),vec3(.10,.27,.62),l*2.5):l<.75?mix(vec3(.10,.27,.62),vec3(.45,.68,.83),(l-.4)/.35):mix(vec3(.45,.68,.83),vec3(.97,.87,.42),(l-.75)*4.);return mix(y,c,.22);}
vec3 anime(vec2 u,vec2 p){vec4 k=brush(u,mix(2.1,.8,step(.001,pan))*px);vec3 c=k.rgb/max(k.a,.01);float l=L(c),q=floor(l*5.+.5)/5.,f=fract(l*5.+.5);q+=smoothstep(.86,1.,f)*.2;c*=mix(1.,(q+.07)/(l+.03),.62);float g=L(c);c=clamp(mix(vec3(g),c,1.27),0.,1.);c=mix(c*vec3(.80,.84,1.10),c*vec3(1.08,1.04,.94),smoothstep(.2,.62,l));c=pow(c,vec3(.86));
 vec2 s=vec2(p.x/res.y,1.-p.y/res.y);vec3 sky=mix(vec3(.80,.95,1.),vec3(.16,.50,.93),smoothstep(.15,1.,s.y));vec2 cp=s*vec2(1.5,2.3)+vec2(time*.012,0.);float cl=fbm(cp*1.1)+.42*fbm(cp*3.6+4.)+.20*fbm(cp*9.)+.10-.34*s.y,m=smoothstep(.60,.625,cl),hi=smoothstep(.66,.69,cl-.10*fbm(cp*3.+vec2(.10,-.16)));sky=mix(sky,mix(vec3(.72,.84,.97),vec3(1.),hi),m);
 vec3 o=mix(sky,c,smoothstep(.25,.75,k.a));return mix(o,vec3(.10,.09,.22),line(u,1.15*px)*.82);}
float rays(vec2 d,float den,float len){float a=atan(d.y,d.x)*den,i=floor(a),f=fract(a)-.5,r=h(vec2(i,floor(time*9.)*.37));float w=(length(d)-len*(.75+.5*r))*.75;return step(.38,r)*smoothstep(0.,.02,w*.5-abs(f)*(.8+r)*.42);}
vec3 manga(vec2 u,vec2 p,vec2 ctr,float R){vec4 k=brush(u,mix(2.,.8,step(.001,pan))*px);float l=L(k.rgb/max(k.a,.01));l=pow(smoothstep(.04,.84,l),.72);float A=smoothstep(.3,.7,k.a);
 vec2 g=mat2(.7071,-.7071,.7071,.7071)*p/(3.4*px);vec2 q=fract(g)-.5;float dots=smoothstep(.12,-.12,length(q)-(.60-l*.70));float ink=l<.20?1.:l>.84?0.:dots;
 vec2 d=(p-ctr)/R;float bg=rays(d,26.,.62);vec2 g2=g*.62;float dt=smoothstep(.10,-.10,length(fract(g2)-.5)-.55*smoothstep(.1,1.2,d.y));bg=max(bg,dt*.0);
 float o=mix(bg,ink,A);o=max(o,line(u,1.25*px));return mix(vec3(.995,.99,.975),vec3(.055,.05,.07),o);}
vec3 look(float s,vec2 u,vec2 p,vec2 c,float R){return s<.5?anime(u,p):s<1.5?manga(u,p,c,R):s<2.5?heat(u):s<3.5?oil(u):rose(u);}
vec3 page(vec2 p,out float a){ // three slanted panels of one manga page
 vec2 q=p/res;float tall=step(res.x,res.y),y1=mix(.50,.42,tall)+.09*(q.x-.5),x1=.47-.16*(q.y-.75);float W=res.x,gap=mix(9.,6.,tall)*px,b=2.6*px;int id;float e;vec2 off;
 float k0=clamp(pan*1.8,0.,1.),k1=clamp(pan*1.8-.35,0.,1.),k2=clamp(pan*1.8-.7,0.,1.);k0=1.-pow(1.-k0,4.);k1=1.-pow(1.-k1,4.);k2=1.-pow(1.-k2,4.);
 float dy=(q.y-y1)*res.y,dx=(q.x-x1)*W;if(dy<0.){id=0;e=min(-dy-gap,min(p.y-gap*2.,min(p.x-gap*2.,W-gap*2.-p.x)));}else if(dx<0.){id=1;e=min(min(dy,-dx)-gap,min(p.x-gap*2.,res.y-gap*2.-p.y));}else{id=2;e=min(min(dy,dx)-gap,min(W-gap*2.-p.x,res.y-gap*2.-p.y));}
 float k=id==0?k0:id==1?k1:k2;float sweep=id==0?q.x:id==1?1.-q.y:1.-q.x;a=step(sweep,k*1.02);if(e<0.)return vec3(1.);if(e<b)return vec3(.05);
 vec2 c=id==0?vec2(mix(.36,.42,tall),y1*.60):id==1?vec2(x1*.5,.75):vec2((1.+x1)*.5,.75);float z=(id==0?.66:id==1?1.28:1.13)*min(1.,res.x/res.y*1.45)/fx.z;vec2 f=fx.xy+(id==1?vec2(.24,-.08):id==2?vec2(-.05,.20):vec2(0.,-.02))*fx.z*vec2(res.y/res.x,1.);vec2 s=f+(q-c)/z;s.y=1.-s.y;
 vec2 cp=c*res;if(id==1)return anime(s,p*1.);return manga(s,p,cp,res.y*(id==0?.62:.42));}
void main(){vec2 p=vec2(vUv.x,1.-vUv.y)*res;vec4 c=raw(vUv);c*=fade;
 if(spd>.01){vec2 d=(p-res*.5)/min(res.x,res.y);d.x*=mix(1.,res.y/res.x,.45);float r=rays(d*(1.35-.45*spd),34.,.78)*min(1.,spd*1.6);c=mix(c,vec4(.05,.05,.07,1.),r);}
 vec2 q=(p-win.xy)/win.zw;if(win.z>2.&&q.x>=0.&&q.x<=1.&&q.y>=0.&&q.y<=1.){vec2 d=min(p-win.xy,win.xy+win.zw-p);vec2 ct=win.xy+win.zw*.5;if(min(d.x,d.y)<frameW)c=vec4(.11,.11,.12,1.);else{vec3 o=look(q.x<cut?nxt:sty,vUv,p,ct,win.w*.62);if(abs(q.x-cut)*win.z<px&&cut>0.)o=vec3(.11);c=vec4(o,1.);}}
 if(pan>.001){float a;vec3 o=page(p,a);if(a>.5)c=vec4(o,1.);}
 gl_FragColor=c;}`;

// first pass: real colours, haze, and the energy flame that grows from the robot's own outline
const R=`precision highp float;
uniform sampler2D tC,tM,tH;uniform highp sampler2D tD;uniform vec2 res,nf,fog;uniform vec4 box;uniform float time,aur;varying vec2 vUv;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){return n(p)*.5+n(p*2.03+7.)*.25+n(p*4.1+3.)*.125+n(p*8.3)*.0625;}
vec3 tone(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p>=.76){float d=.24,q=1.-d*d/(p+d-.76);c*=q/p;float g=1.-1./(.15*(p-q)+1.);c=mix(c,vec3(q),g);}return mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
vec4 flame(vec2 u){vec2 q=(u-box.xy)/box.zw;if(aur<.02||abs(q.x)>2.6||q.y<-1.6||q.y>4.5)return vec4(0.);
 vec2 e=1.2/vec2(textureSize(tH,0));float here=texture2D(tM,u).r,f=texture2D(tH,u).r*.4+.15*(texture2D(tH,u+vec2(e.x,0.)).r+texture2D(tH,u-vec2(e.x,0.)).r+texture2D(tH,u+vec2(0.,e.y)).r+texture2D(tH,u-vec2(0.,e.y)).r);
 float nz=fbm(vec2(q.x*4.6,q.y*2.1-time*3.1))-.45;float d=f+nz*.46*(1.-f*.75);float b=smoothstep(.16,.25,d),c=smoothstep(.34,.42,d),e2=smoothstep(.60,.68,d),w=smoothstep(.90,1.,d);
 vec3 col=mix(vec3(.47,.22,1.),vec3(.08,.36,1.),c);col=mix(col,vec3(.20,.76,1.),e2);col=mix(col,vec3(.88,.98,1.),w);
 float pw=min(aur,1.6),a=b*(.50+.20*c+.10*e2)*min(1.,.45+pw*.6),ga=smoothstep(.0,.5,f)*.16;vec3 gc=vec3(.35,.40,1.);float A=a+ga*(1.-a);vec3 o=(col*a+gc*ga*(1.-a))/max(A,.001);A*=1.-smoothstep(.35,.95,here)*.98;return vec4(o*A,A);}
void main(){vec4 c=texture2D(tC,vUv);vec4 o=vec4(0.);if(c.a>.004){float z=texture2D(tD,vUv).x,d=nf.x*nf.y/(nf.y-z*(nf.y-nf.x));float a=c.a*(z>.99999?1.:1.-smoothstep(fog.x,fog.y,d));o=vec4(tone(c.rgb/c.a)*a,a);}
 vec4 f=flame(vUv);gl_FragColor=f+o*(1.-f.a);}`;
// the flame itself: heat starts on the robot, is carried up by a restless wind and cools
const S=`precision highp float;uniform sampler2D tM,tH;uniform vec4 box;uniform float time,aur,dt;varying vec2 vUv;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){return n(p)*.5+n(p*2.03+7.)*.25+n(p*4.1+3.)*.125+n(p*8.3)*.0625;}
void main(){vec2 u=vUv,q=(u-box.xy)/box.zw;float a=n(vec2(q.x*2.1+4.,q.y*1.5-time*1.9))-.5,b=n(vec2(q.x*5.3+11.,q.y*3.6-time*3.3))-.5,s=n(vec2(q.x*3.4,time*1.3));float pw=min(aur,1.6);
 vec2 v=vec2((a*2.6+b*2.4)*box.z*(.8+.5*pw)-q.x*box.z*.18,box.w*(1.5+1.7*pw)*(.45+1.1*s));vec2 o=u-v*dt;vec2 e=1./vec2(textureSize(tH,0));
 float h0=texture2D(tH,o).r*.6+.1*(texture2D(tH,o+vec2(e.x,0.)).r+texture2D(tH,o-vec2(e.x,0.)).r+texture2D(tH,o+vec2(0.,e.y)).r+texture2D(tH,o-vec2(0.,e.y)).r);
 h0=h0*exp(-dt*(3.1-1.15*pw+2.6*b+2.2*(s-.5)))-dt*.42;float m=smoothstep(.2,.8,texture2D(tM,u).r)*step(.02,aur);gl_FragColor=vec4(max(max(h0,0.),m),0.,0.,1.);}`;
export const POST={F,R,S};
