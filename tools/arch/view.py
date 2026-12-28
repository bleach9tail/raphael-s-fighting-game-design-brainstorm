# view.py style piece[,piece] out.png [height] [az] [size] : a quick clay picture of a building
import warnings;warnings.simplefilter('ignore')
import sys,importlib,bpy,numpy as np
from math import *
from kit import finish,K
st=importlib.import_module(sys.argv[1]);names=sys.argv[2].split(',');out=sys.argv[3];az=float(sys.argv[5]) if len(sys.argv)>5 else .5;px=int(sys.argv[6]) if len(sys.argv)>6 else 700
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;x=0;top=0;COL=getattr(st,'COL',[(.72,.70,.64),(.82,.80,.74),(.9,.62,.22),(.10,.30,.30),(1,.55,.18),(.4,.9,1),(.22,.12,.06),(.35,.85,.8)])
ms=[]
for i,c in enumerate(COL):
    m=bpy.data.materials.new(str(i));m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=1. if i==2 else 0;b.inputs['Roughness'].default_value=[.7,.55,.3,.45,.2,.3,.6,.4][i]
    if i in(4,5,7):b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=[0,0,0,0,1.6,4,0,1.][i]
    ms.append(m)
for n in names:
    d=finish(K(*getattr(st,n)()));P=d['P'];w=np.hypot(P[:,0],P[:,2]).max();x+=w+.6;me=bpy.data.meshes.new(n);me.from_pydata((P*[1,1,-1])[:,[0,2,1]].tolist(),[],d['I'].tolist());[me.materials.append(m) for m in ms];me.polygons.foreach_set('material_index',d['M'][d['I'][:,0]]);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.normals_split_custom_set_from_vertices((d['N']*[1,1,-1])[:,[0,2,1]].tolist())
    o=bpy.data.objects.new(n,me);o.location=(x,0,0);x+=w+.6;top=max(top,P[:,1].max());sc.collection.objects.link(o);print(n,'points',len(P),'triangles',d['lod'],'high',round(P[:,1].max(),1),'wide',round(w,1),flush=True)
bpy.ops.mesh.primitive_plane_add(size=900);g=bpy.context.object;m=bpy.data.materials.new('g');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.10,.16,.07,1);g.data.materials.append(m)
h=float(sys.argv[4]) if len(sys.argv)>4 and float(sys.argv[4]) else top;cx=x/2;D=max(x*.62,h*.95)*1.55;cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.lens=38;cam.location=(cx+sin(az)*D,-cos(az)*D,h*.42);from mathutils import Vector
cam.rotation_euler=(Vector((cx,0,h*.46))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.clip_end=2000
s=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));s.data.energy=4.2;s.data.angle=.02;s.rotation_euler=(.75,.25,.7);sc.collection.objects.link(s);w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.58,.85,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
sc.render.engine='CYCLES';sc.cycles.samples=20;sc.cycles.use_denoising=True;sc.cycles.max_bounces=3;sc.render.resolution_x=int(px*max(1,min(2,x/h*.9)));sc.render.resolution_y=px;sc.view_settings.view_transform='AgX';sc.render.filepath=out;bpy.ops.render.render(write_still=True)
