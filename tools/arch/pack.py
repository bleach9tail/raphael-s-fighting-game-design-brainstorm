# pack.py style : builds every piece of one people, bakes soft corner shadows into it and writes assets/a_<style>.json (gzip inside, like the other data files)
import warnings;warnings.simplefilter('ignore')
import sys,importlib,bpy,json,struct,gzip,os,time,numpy as np
from kit import finish,K,LQ,INLAY
name=sys.argv[1];st=importlib.import_module(name);DST=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../elemental-fists/assets/')
PIECES='cot longhouse towerhouse watch pavil fountain gate balus lamp greathall spire keep bridge stairs stall forge board cwall wtower wgate bed'.split();only=sys.argv[2].split(',') if len(sys.argv)>2 else PIECES
def bake(P,N,I,dist,samples=20):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;me=bpy.data.meshes.new('a');me.from_pydata((P*[1,1,-1])[:,[0,2,1]].tolist(),[],I.tolist());me.polygons.foreach_set('use_smooth',[True]*len(I));me.normals_split_custom_set_from_vertices((N*[1,1,-1])[:,[0,2,1]].tolist())
    o=bpy.data.objects.new('a',me);sc.collection.objects.link(o);c=me.color_attributes.new('ao','FLOAT_COLOR','POINT');me.color_attributes.active_color=c;m=bpy.data.materials.new('m');m.use_nodes=True;me.materials.append(m)
    bpy.ops.mesh.primitive_plane_add(size=600);sc.render.engine='CYCLES';sc.cycles.samples=samples;w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=dist;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;sc.render.bake.target='VERTEX_COLORS';sc.render.bake.margin=0
    bpy.ops.object.bake(type='AO');a=np.empty(len(P)*4,np.float32);c.data.foreach_get('color',a);return a.reshape(-1,4)[:,0]
head={};blob=[];off=0;t0=time.time()
if len(sys.argv)>2:# only some pieces: the others stay as they are in the file
    import base64
    raw=gzip.decompress(base64.b64decode(open(DST+'a_'+name+'.json','rb').read().strip(b'"')));k=struct.unpack('<I',raw[:4])[0];old=json.loads(raw[4:4+k]);B=raw[4+k:];E=sorted(q['o'] for q in old.values())+[len(B)]
    for n,q in old.items():
        if n not in only:b=B[q['o']:E[E.index(q['o'])+1]];head[n]={**q,'o':off};blob.append(b);off+=len(b)
for n in PIECES:
    if n not in only:continue
    LQ[0]=0;d=finish(K(getattr(st,n)()));P,N,U,M,I=d['P'],d['N'],d['U'],d['M'],d['I'];big=n in('spire','keep','greathall');ao=bake(P+N*.02,N,I,9 if big else 3.);# points on the edge of something hidden borrow the light of their neighbours
    nb=np.zeros(len(P));ct=np.zeros(len(P))
    for a,b in((0,1),(1,2),(2,0),(1,0),(2,1),(0,2)):np.add.at(nb,I[:,a],ao[I[:,b]]);np.add.at(ct,I[:,a],1)
    ao=np.clip(np.maximum(ao,nb/np.maximum(ct,1)*.8),0,1)
    lo=P.min(0);s=(P.max(0)-lo).max()/65535;rng=np.random.default_rng(1);part=np.zeros(len(P));part=(np.floor(P[:,0]*.5)*7+np.floor(P[:,1]*.4)*13+np.floor(P[:,2]*.5)*29)%31*8
    q=[np.round((P-lo)/s).astype(np.uint16),np.c_[np.clip(np.round(N*127),-127,127),np.zeros(len(P))].astype(np.int8),np.clip(np.round(U*200),-32767,32767).astype(np.int16),np.c_[M,np.round((.30+.70*ao**.7)*255),part,np.clip(P[:,1],0,25.4)*10].astype(np.uint8),I.astype(np.uint32 if len(P)>65535 else np.uint16)]
    # column by column, only the change from one point to the next, low and high bytes apart: packs twice as small
    def pk(x):
        x=np.asarray(x).astype(np.int64).reshape(len(x),-1);d=np.diff(x,axis=0,prepend=0*x[:1]).T.ravel();return x,d
    def b16(x):_,d=pk(x);d=d.astype(np.int16).view(np.uint16);return (d&255).astype(np.uint8).tobytes()+(d>>8).astype(np.uint8).tobytes()
    def b8(x):_,d=pk(x);return (d&255).astype(np.uint8).tobytes()
    f=I.ravel().astype(np.int64);df=np.diff(f,prepend=0);z=np.where(df<0,-2*df-1,2*df).astype(np.uint32);ix=b''.join(((z>>k)&255).astype(np.uint8).tobytes() for k in(0,8,16))
    by=b16(q[0])+b16(q[2])+b8(q[1][:,:3])+b8(q[3])+ix;head[n]=dict(v=len(P),i=I.size,lo=[round(float(x),4) for x in lo],s=float(s),lod=[x*3 for x in d['lod']],o=off,R=round(float(np.hypot(P[:,0],P[:,2]).max()),2),h=round(float(P[:,1].max()),2));blob.append(by);off+=len(by);print(name,n,len(P),d['lod'],'dark',round(float((ao<.35).mean()),2),round(time.time()-t0),'s',flush=True)
j=json.dumps(head,separators=(',',':')).encode();j+=b' '*(-len(j)%4);raw=struct.pack('<I',len(j))+j+b''.join(blob);z=gzip.compress(raw,9,mtime=0);import base64;open(DST+'a_'+name+'.json','wb').write(b'"'+base64.b64encode(z)+b'"');print(name,'raw',len(raw)//1024,'KB, packed',len(z)//1024,'KB')
