// Small shared helpers and shapes. Everything faces +z.
const TAU=Math.PI*2, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function canvasTex(s,draw,rep=1,srgb=true){const c=document.createElement('canvas');c.width=c.height=s;draw(c.getContext('2d'),s);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=4;if(srgb)t.encoding=THREE.sRGBEncoding;return t}
const TEX={
  fur:canvasTex(256,(x,s)=>{x.fillStyle='#888';x.fillRect(0,0,s,s);for(let i=0;i<5000;i++){const v=rnd(60,220)|0;x.strokeStyle=`rgba(${v},${v},${v},.5)`;const a=rnd(s),b=rnd(s);x.beginPath();x.moveTo(a,b);x.lineTo(a+rnd(-3,3),b+rnd(8,18));x.stroke()}},3,false),
  glow:canvasTex(64,(x,s)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,s,s)})
};
const col=(c)=>new THREE.Color(c).convertSRGBToLinear();
function mat(c,o={}){return new THREE.MeshStandardMaterial(Object.assign({color:col(c),roughness:.75,metalness:0},o))}
const glowMat=(c,i=2)=>mat(c,{emissive:col(c),emissiveIntensity:i});
function add(par,geo,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;par.add(o);return o}
function grp(par,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);par.add(g);return g}
const SPH=new THREE.SphereGeometry(1,20,14), CONE=new THREE.ConeGeometry(1,1,10).translate(0,.5,0), ROCK=new THREE.IcosahedronGeometry(1,3);
{const p=ROCK.attributes.position,n=ROCK.attributes.normal,f=(x,y,z)=>1+.16*Math.sin(x*2.3+1)*Math.sin(y*2.9+2)+.1*Math.sin(z*4.1+x*3)+.05*Math.abs(Math.sin(y*7+z*5))-.12*Math.max(0,Math.abs(x+z*.5)-.75)-.15*Math.max(0,y-.55),v=new THREE.Vector3(),q=[1,2,3].map(()=>new THREE.Vector3()),pt=(o,x,y,z)=>{o.set(x,y,z).normalize();return o.multiplyScalar(f(o.x,o.y,o.z))};for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const e=.06,t=Math.abs(v.y)<.9?new THREE.Vector3(0,1,0).cross(v).normalize():new THREE.Vector3(1,0,0),b=v.clone().cross(t);pt(q[0],v.x,v.y,v.z);pt(q[1],v.x+t.x*e,v.y+t.y*e,v.z+t.z*e);pt(q[2],v.x+b.x*e,v.y+b.y*e,v.z+b.z*e);p.setXYZ(i,q[0].x,q[0].y,q[0].z);q[1].sub(q[0]).cross(q[2].sub(q[0])).normalize();if(q[1].dot(v)<0)q[1].negate();n.setXYZ(i,q[1].x,q[1].y,q[1].z)}}
