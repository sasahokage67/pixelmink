import * as T from './three.module.min.js';
// own binary format: quantised positions, normals, vertex colours, 4 bones per vertex
export function unpack(H,buf){const o={};for(const h of H){const[a,b,c,d,e,f]=h.off,n=h.nv,q=new Uint16Array(buf,a,n*3),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=h.lo[i%3]+(h.hi[i%3]-h.lo[i%3])*q[i]/65535;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(buf,b,n*3),3,true));const c8=new Uint8Array(buf,c,n*3),cf=new Float32Array(n*3);for(let i=0;i<n*3;i++)cf[i]=(c8[i]/255)**2.2;g.setAttribute('color',new T.BufferAttribute(cf,3));
 if(h.bones){g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(buf,d,n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(buf,e,n*4),4,true))}
 g.setIndex(new T.BufferAttribute(new(h.i32?Uint32Array:Uint16Array)(buf,f,h.nf*3),1));g.computeBoundingSphere();o[h.name]={g,bones:h.bones}}return o}
export function spawn(M,mat){const b=[],B={};for(const[n,p,c]of M.bones){const k=new T.Bone();k.name=n;const q=p<0?[0,0,0]:M.bones[p][2];k.position.set(c[0]-q[0],c[1]-q[1],c[2]-q[2]);k.userData.p=k.position.clone();if(p>=0)b[p].add(k);b.push(k);B[n]=k}
 const m=new T.SkinnedMesh(M.g,mat);m.add(b[0]);m.updateMatrixWorld(true);m.bind(new T.Skeleton(b));m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;m.B=B;return m}
const S=Math.sin,PI=Math.PI,mx=Math.max;
// four-beat walk / bounding run. ph = phase, k = strength
export function walk(m,ph,k,run=0){const B=m.B,off=run?{faL:.0,faR:.55,haL:PI+.15,haR:PI+.65}:{faL:PI*.5,faR:PI*1.5,haL:0,haR:PI};
 for(const[n,s,l2,l3]of[['fa','L','fb','fc'],['fa','R','fb','fc'],['ha','L','hb','hc'],['ha','R','hb','hc']]){const p=ph+off[n+s],h=n==='ha',A=(run?.85:.42)*k,sw=mx(0,S(p+PI*.5+.35));B[n+s].rotation.z=A*S(p)+(h?-.05*k:0);const u=sw*(run?1.35:.85)*k;if(h){B[l2+s].rotation.z=-u*.75;B[l3+s]&&(B[l3+s].rotation.z=u*.95)}else{B[l2+s].rotation.z=-u*.9;B[l3+s]&&(B[l3+s].rotation.z=-u*.65)}}
 const y=run?S(ph+1.2)*.9*k:Math.abs(S(ph))*.18*k;const r=m.skeleton.bones[0];r.position.y=r.userData.p.y+y;if(run){B.hip.rotation.z=.16*S(ph+.5)*k;B.spine&&(B.spine.rotation.z=-.22*S(ph+.2)*k);B.chest.rotation.z=.10*S(ph+.9)*k}}
