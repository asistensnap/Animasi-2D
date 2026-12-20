"""blender --background --python scripts/blender-25d-scene.py -- [--night] [--episode path]"""
import argparse
import json
import sys
from pathlib import Path
import bpy

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--night', action='store_true')
parser.add_argument('--episode', default='data/episodes/test-episode.json')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
ep = json.loads((root / args.episode).read_text(encoding='utf8'))
scene = bpy.data.scenes.new('Animasi 2D - ' + ep['id'])
scene.render.resolution_x = ep['width']
scene.render.resolution_y = ep['height']
scene.render.resolution_percentage = 100
scene.render.fps = ep['fps']
scene.frame_end = round(ep['fps'] * ep['duration'])
scene.world = bpy.data.worlds.new('Langit')
scene.world.color = (.015, .024, .06) if args.night else (.4, .53, .65)

def obj(name, data, xyz):
    ob = bpy.data.objects.new(name, data)
    scene.collection.objects.link(ob)
    ob.location = xyz
    return ob

cam = bpy.data.cameras.new('Kamera 2.5D')
scene.camera = obj('Kamera', cam, (0, 0, 12))
cam.lens = 36
cam.sensor_width = 36
cam.sensor_fit = 'HORIZONTAL'
cam.dof.use_dof = True
cam.dof.focus_distance = 12
cam.dof.aperture_fstop = 1.2

def plane(path, x, y, z, width, height):
    mesh = bpy.data.meshes.new(path.stem)
    u, v = width / 2, height / 2
    mesh.from_pydata([(-u,-v,0),(u,-v,0),(u,v,0),(-u,v,0)], [], [(0,1,2,3)])
    mesh.update()
    uv = mesh.uv_layers.new()
    for point, coord in zip(uv.data, [(0,0),(1,0),(1,1),(0,1)]):
        point.uv = coord
    ob = obj(path.parent.name+' / '+path.stem, mesh, (x,y,z))
    mat = bpy.data.materials.new(ob.name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    nodes.clear()
    link = mat.node_tree.links.new
    image = nodes.new('ShaderNodeTexImage')
    image.image = bpy.data.images.load(str(path), check_existing=True)
    diffuse = nodes.new('ShaderNodeBsdfDiffuse')
    link(image.outputs['Color'], diffuse.inputs['Color'])
    transparent = nodes.new('ShaderNodeBsdfTransparent')
    mix = nodes.new('ShaderNodeMixShader')
    link(image.outputs['Alpha'], mix.inputs[0])
    link(transparent.outputs[0], mix.inputs[1])
    link(diffuse.outputs[0], mix.inputs[2])
    link(mix.outputs[0], nodes.new('ShaderNodeOutputMaterial').inputs['Surface'])
    mesh.materials.append(mat)

bg = root / 'assets/backgrounds' / ep['background']
for key, z in [('far',-5),('parallax',-4),('mid',-2),('front',1.1)]:
    width = (12-z) * 1.25
    plane(bg / ('bg_'+key+'.png'),0,0,z,width,width*ep['height']/ep['width'])
for i, a in enumerate(ep['actors']):
    folder = root / 'assets/characters' / a['id']
    r = json.loads((folder / 'rig.json').read_text(encoding='utf8'))
    px, py = r['pivots']['root']
    unit = 12 / ep['width']
    scale = unit * a['scale']
    plane(folder/'preview.png', (a['x']-ep['width']/2)*unit+(r['width']/2-px)*scale,
          (ep['height']/2-a['y'])*unit+(py-r['height']/2)*scale, i*.015, r['width']*scale,r['height']*scale)
for night, color in [(False,(1,.94,.84)),(True,(.39,.56,1))]:
    light = bpy.data.lights.new('Malam' if night else 'Siang', 'SUN')
    light.energy = (1.4 if night else 3.2) if night == args.night else 0
    light.color = color
    light.use_shadow = False
    obj(light.name, light, (0,0,9))
if bpy.context.window:
    bpy.context.window.scene = scene
(root/'out').mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'out'/('studio-malam.blend' if args.night else 'studio-siang.blend')),copy=True)
