"""Renders the journal as separate transparent layers.  usage: python render.py <tex dir> <out dir> <font.ttf> job [job...]
jobs: base cover:<id> elastic:<id> charm:<id> inner   (append @N for sample count)"""
import bpy, bmesh, sys, math, random, os
from mathutils import Vector
TEX, OUT, FONT = sys.argv[1:4]
CW, CH, T = 2.0, 2.92, .075          # cover width, height, thickness
IN = .125                             # insert thickness
TOP = 3*IN + .02
SOLID = dict(espresso='#4A2C20', black='#1D1B1E', cherry='#6E1423', blush='#E2A3AE', butter='#EBCF7E', sage='#8C9F7C', lilac='#B3A0D6', powder='#93B2D6')
ELASTIC = dict(chocolate='#4B2B1E', black='#1C1A1D', cream='#EFE3CB', blush='#EDAFBF', burgundy='#6A1326', sage='#93A683', lilac='#B9A6DE')

def lin(h):
    def f(c): c /= 255; return c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4
    return (*[f(int(h[i:i+2], 16)) for i in (1, 3, 5)], 1)

CARD = 0
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.samples = SAMPLES; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 7; c.film_exposure = 1
    s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; n = w.node_tree
    env = n.nodes.new('ShaderNodeTexEnvironment')
    env.image = bpy.data.images.load(os.path.join(bpy.utils.system_resource('DATAFILES'), 'studiolights/world/studio.exr'))
    m = n.nodes.new('ShaderNodeMapping'); tc = n.nodes.new('ShaderNodeTexCoord'); m.inputs['Rotation'].default_value = (math.radians(-60), 0, math.radians(30))
    n.links.new(tc.outputs['Generated'], m.inputs[0]); n.links.new(m.outputs[0], env.inputs[0])
    bg = n.nodes['Background']; bg.inputs[1].default_value = .95 if CARD else .5; n.links.new(env.outputs[0], bg.inputs[0])
    for loc, e, sz, col in [((-3.4, 3.6, 5.0), 225, 2.8, (1, .955, .9)), ((3.6, 1, 3.6), 30, 3, (.9, .93, 1)), ((.6, 1.5, 11.5), CARD, 7, (1, .98, .96))]:
        l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = sz; l.color = col
        o = bpy.data.objects.new('a', l); s.collection.objects.link(o); o.location = loc
        o.rotation_euler = (Vector((0, 0, 0))-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

def camera(cx, cy, w, h, px, z=TOP+T):
    """Shifted lens: the plane at height z stays a perfect rectangle while the right/bottom edges stay visible."""
    s = bpy.context.scene; D = 9; ox, oy = 4.0, -3.6
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o
    o.location = (ox, oy, z+D); c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.lens = 36*D/w
    c.shift_x = (cx-ox)/w; c.shift_y = (cy-oy)/w
    s.render.resolution_percentage = int(os.environ.get('PCT', 100)); s.render.resolution_x = px; s.render.resolution_y = round(px*h/w)

def mat(name, color='#ffffff', rough=.5, metal=0, img=None, height=None, bump=.15, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    def tex(f, cs):
        t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{TEX}/{f}.png'); t.image.colorspace_settings.name = cs; t.interpolation = 'Cubic'; return t
    if img: n.links.new(tex(img, 'sRGB').outputs[0], b.inputs['Base Color'])
    prev = None
    for f, st in (height or []):
        t = tex(f, 'Non-Color'); bn = n.nodes.new('ShaderNodeBump'); bn.inputs['Strength'].default_value = st; bn.inputs['Distance'].default_value = bump
        n.links.new(t.outputs[0], bn.inputs['Height'])
        if prev: n.links.new(prev.outputs[0], bn.inputs['Normal'])
        prev = bn
        if f == 'croc_h':     # darker creases between scales
            mx = n.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = lin('#3A0A16'); mx.inputs[7].default_value = lin(color)
            n.links.new(t.outputs[0], mx.inputs[0]); n.links.new(mx.outputs[2], b.inputs['Base Color'])
    if prev: n.links.new(prev.outputs[0], b.inputs['Normal'])
    return m

def obj(name, me, m=None):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    return o

def rrect(w, h, r, seg=10, lr=None):
    pts = []
    for cx, cy, a0, rr in [(w/2, h/2, 0, r), (-w/2, h/2, 90, lr or r), (-w/2, -h/2, 180, lr or r), (w/2, -h/2, 270, r)]:
        sx, sy = (1 if cx > 0 else -1), (1 if cy > 0 else -1)
        for i in range(seg+1):
            a = math.radians(a0+90*i/seg); pts.append((cx-sx*rr+rr*math.cos(a), cy-sy*rr+rr*math.sin(a)))
    return pts

def slab(name, w, h, t, r, m, loc=(0, 0, 0), bev=.02, lr=None, uv=True):
    bm = bmesh.new(); vs = [bm.verts.new((x, y, 0)) for x, y in rrect(w, h, r, lr=lr)]; f = bm.faces.new(vs)
    e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, t))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if uv:
        l = me.uv_layers.new()
        for p in me.loops: v = me.vertices[p.vertex_index].co; l.data[p.index].uv = (v.x/w+.5, v.y/h+.5)
    o = obj(name, me, m); o.location = loc
    b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 5; b.limit_method = 'ANGLE'; b.harden_normals = True
    for p in me.polygons: p.use_smooth = True
    return o

def curve(name, pts, r, m, cyclic=False, bez=False, fill=True):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.resolution_u = 24; c.use_fill_caps = fill
    s = c.splines.new('NURBS' if not bez else 'BEZIER')
    if bez:
        s.bezier_points.add(len(pts)-1)
        for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    else:
        s.points.add(len(pts)-1); s.order_u = 4; s.use_endpoint_u = not cyclic
        for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_cyclic_u = cyclic; return obj(name, c, m)

def stitches(m, z, inset=.075, step=.062):
    pts = rrect(CW-2*inset, CH-2*inset, .1); pts.append(pts[0]); L = 0; nxt = 0
    base = curve('st', [(-.019, 0, 0), (-.012, 0, .006), (.012, 0, .006), (.019, 0, 0)], .0068, m)
    for a, b in zip(pts, pts[1:]):
        a, b = Vector(a), Vector(b); d = (b-a).length
        while nxt <= L+d and d > 0:
            p = a.lerp(b, (nxt-L)/d); o = bpy.data.objects.new('s', base.data); bpy.context.scene.collection.objects.link(o)
            o.location = (p.x, p.y, z); o.rotation_euler[2] = math.atan2(b.y-a.y, b.x-a.x)+.1; nxt += step
        L += d
    base.hide_render = True

def cover_mat(cid):
    if cid in ('cow', 'bambi', 'leopard'): return mat('hide', img=cid, rough=.7, height=[('fur_h', .16)], bump=.012, Specular_IOR_Level=.18), '#E9D9BE' if cid != 'bambi' else '#F6E7CC'
    if cid == 'croc': return mat('croc', '#7A1C2E', rough=.38, height=[('croc_h', .8)], bump=.02, Specular_IOR_Level=.4, Coat_Weight=.18, Coat_Roughness=.2), '#D9A79C'
    c = SOLID[cid]; return mat('lea', c, rough=.5, height=[('grain_h', .42)], bump=.007, Specular_IOR_Level=.2), {'black': '#8D8890', 'espresso': '#D3A878', 'cherry': '#D9A08F'}.get(cid, '#FFF8EA')

def cover(cid, vis=True):
    m, th = cover_mat(cid); z = TOP
    o = slab('cover', CW, CH, T, .11, m, (0, 0, z), bev=.03, lr=.035)
    # pressed groove just inside the stitch line and a soft spine crease
    cut = curve('sp', [(-CW/2+.17, -CH/2-.1, z+T+.014), (-CW/2+.17, 0, z+T+.014), (-CW/2+.17, CH/2+.1, z+T+.014)], .022, m)
    cut.hide_render = True; bo = o.modifiers.new('x', 'BOOLEAN'); bo.object = cut; bo.operation = 'DIFFERENCE'
    stitches(mat('thread', th, .7), z+T-.001)
    lining = slab('lin', CW-.03, CH-.03, .012, .1, mat('lining', '#EBD8CB', .9), (0, 0, z-.012), bev=.003)
    return o

def inserts():
    paper = mat('paper', '#F5EDDD', .85); pc = paper.node_tree; w = pc.nodes.new('ShaderNodeTexWave'); w.bands_direction = 'Z'; w.inputs['Scale'].default_value = 26; w.inputs['Distortion'].default_value = .5
    tc = pc.nodes.new('ShaderNodeTexCoord'); mx = pc.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = lin('#CDBFA8'); mx.inputs[7].default_value = lin('#FCF6EA')
    pc.links.new(tc.outputs['Object'], w.inputs[0]); pc.links.new(w.outputs[1], mx.inputs[0]); pc.links.new(mx.outputs[2], pc.nodes['Principled BSDF'].inputs['Base Color'])
    for i, (c, ty) in enumerate([('#E9C64F', -.55), ('#A98BE0', .1), ('#EE86BB', .75)]):
        z = .01+i*IN; w, h = CW-.05, CH-.07; m = mat(f'ins{i}', c, .55)
        slab('p', w-.03, h-.03, IN-.022, .07, paper, (0, 0, z+.008), bev=.004)
        slab('a', w, h, .013, .08, m, (0, 0, z), bev=.004); slab('b', w, h, .013, .08, m, (0, 0, z+IN-.016), bev=.004)
        slab('tab', .2, .34, .012, .045, m, (w/2+.03, ty, z+IN*.5), bev=.003)
    rib = mat('rib', '#C2395F', .45, Sheen_Weight=.4)
    me = bpy.data.meshes.new('r'); n = 14; vs = []
    for i in range(n+1):
        t = i/n; y = -CH/2+.15-t*.52; zz = 2*IN+.01-.33*max(0, t-.25)**1.2; x = .28+.05*math.sin(t*3.6)
        vs += [(x-.035, y-(.045 if i == n else 0), zz), (x, y, zz), (x+.035, y-(.045 if i == n else 0), zz)]
    me.from_pydata(vs, [], [f for i in range(n) for f in ((i*3, i*3+1, i*3+4, i*3+3), (i*3+1, i*3+2, i*3+5, i*3+4))])
    for p in me.polygons: p.use_smooth = True
    obj('r', me, rib)

def catcher(z=-T-.003, vis=True):
    me = bpy.data.meshes.new('g'); me.from_pydata([(-9, -9, z), (9, -9, z), (9, 9, z), (-9, 9, z)], [], [(0, 1, 2, 3)]); o = obj('g', me); o.is_shadow_catcher = True; return o

BY = -.32; BH = .135       # elastic band position on the cover and its height
def band(eid):
    c = ELASTIC[eid]; m = mat('el', c, .62, Sheen_Weight=.35, Sheen_Roughness=.4); nt = m.node_tree
    tc = nt.nodes.new('ShaderNodeTexCoord'); b = nt.nodes['Principled BSDF']; prev = None
    for ax, sc, st in (('Y', 26, .75), ('X', 24, .35)):
        w = nt.nodes.new('ShaderNodeTexWave'); w.bands_direction = ax; w.inputs['Scale'].default_value = sc; bn = nt.nodes.new('ShaderNodeBump'); bn.inputs['Strength'].default_value = st; bn.inputs['Distance'].default_value = .008
        nt.links.new(tc.outputs['Object'], w.inputs[0]); nt.links.new(w.outputs[1], bn.inputs['Height'])
        if prev: nt.links.new(prev.outputs[0], bn.inputs['Normal'])
        prev = bn
    nt.links.new(prev.outputs[0], b.inputs['Normal'])
    # profile wraps over the top face and down the right side
    R = .05; zt = TOP+T+.004; xr = CW/2+.012; path = [(-CW/2-.004, zt-.06), (-CW/2+.03, zt)]
    path += [(xr-R+R*math.sin(a), zt-R+R*math.cos(a)) for a in [i*math.pi/2/10 for i in range(11)]]+[(xr, -T)]
    vs, fs = [], []; hs = [-BH/2, -BH/2+.012, 0, BH/2-.012, BH/2]; lift = [0, .016, .019, .016, 0]
    dense = []
    for a, q in zip(path, path[1:]):
        n = max(1, int((Vector(q)-Vector(a)).length/.05)); dense += [(a[0]+(q[0]-a[0])*i/n, a[1]+(q[1]-a[1])*i/n) for i in range(n)]
    dense.append(path[-1])
    for i, p in enumerate(dense):
        q = dense[min(i+1, len(dense)-1)]; o = dense[max(i-1, 0)]; d = Vector((q[0]-o[0], q[1]-o[1])).normalized(); nx, nz = -d.y, d.x
        for hh, l in zip(hs, lift): vs.append((p[0]+nx*l, BY+hh, p[1]+nz*l))
    k = len(hs)
    for i in range(len(dense)-1):
        for j in range(k-1): fs.append((i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j))
    me = bpy.data.meshes.new('b'); me.from_pydata(vs, [], fs)
    for p in me.polygons: p.use_smooth = True
    return obj('band', me, m)

# ---------- charms: origin = centre of the band, charm hangs toward -Y ----------
def lathe(prof, m, n=64, loc=(0, 0, 0), rot=(0, 0, 0)):
    vs = [(r*math.cos(2*math.pi*j/n), h, r*math.sin(2*math.pi*j/n)) for r, h in prof for j in range(n)]
    fs = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(len(prof)-1) for j in range(n)]
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = obj('l', me, m); o.location = loc; o.rotation_euler = rot; return o
def ball(r, loc, m, sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=loc); o = bpy.context.object; o.scale = sc; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o
def torus(R, r, loc, m, rot=(0, 0, 0), sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=20, location=loc, rotation=rot); o = bpy.context.object; o.scale = sc; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o
def plate(pts, depth, bev, m, loc=(0, 0, 0), puff=0, rot=0):
    c = bpy.data.curves.new('p', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = depth; c.bevel_depth = bev; c.bevel_resolution = 6
    s = c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u = True
    for p, q in zip(s.points, pts): p.co = (*q, 0, 1)
    s.use_smooth = True; o = obj('p', c, m); o.location = loc; o.rotation_euler[2] = rot; return o
def pillow(pts, hgt, m, loc=(0, 0, 0), rot=0, rings=14):
    """Inflated solid from a star-convex outline – gives charms a soft, cast look."""
    n = len(pts); cx = sum(p[0] for p in pts)/n; cy = sum(p[1] for p in pts)/n; vs = []; fs = []
    for sg in (1, -1):
        for i in range(rings+1):
            t = i/rings; k = math.cos(t*math.pi/2); z = sg*hgt*math.sin(t*math.pi/2)**.8
            vs += [(cx+(x-cx)*k, cy+(y-cy)*k, z) for x, y in pts]
    for s in (0, 1):
        for i in range(rings):
            for j in range(n):
                a = (s*(rings+1)+i)*n; f = (a+j, a+(j+1) % n, a+n+(j+1) % n, a+n+j); fs.append(f if s == 0 else f[::-1])
    me = bpy.data.meshes.new('pl'); me.from_pydata(vs, [], fs); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = obj('pl', me, m); o.location = loc; o.rotation_euler[2] = rot; sm = o.modifiers.new('s', 'SUBSURF'); sm.levels = sm.render_levels = 1; return o
def heart(s): return [(s*.0625*16*math.sin(a)**3, s*.0625*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))) for a in [2*math.pi*i/90 for i in range(90)]]
def star(R, r, n=5): return [(k*math.cos(a), k*math.sin(a)) for i in range(n*2) for k, a in [((R, r)[i % 2], math.pi/2+math.pi*i/n)]]
def soft(pts, it=3):
    for _ in range(it): pts = [q for a, b in zip(pts, pts[1:]+pts[:1]) for q in ((a[0]*.75+b[0]*.25, a[1]*.75+b[1]*.25), (a[0]*.25+b[0]*.75, a[1]*.25+b[1]*.75))]
    return pts

def charm(cid):
    z0 = .1; gold = mat('gold', '#F2C36B', .16, 1); rose = mat('rose', '#F3B7A6', .15, 1); silver = mat('silver', '#F4F2F6', .27, 1)
    pearlm = mat('pearl', '#E6D2CB', .22, .25, Coat_Weight=.7, Coat_Roughness=.05)
    def enamel(c): return mat('en', c, .12, 0, Coat_Weight=1, Coat_Roughness=.03)
    metal = silver if cid in ('martini', 'horseshoe', 'star', 'butterfly', 'moon', 'gem') else gold
    # bail: a loop that wraps the elastic front-to-back, then a jump ring
    torus(.098, .0115, (0, 0, .0), metal, rot=(0, math.pi/2, 0)).visible_shadow = False
    torus(.044, .0085, (0, -.135, .065), metal, rot=(.35, 0, 0)); torus(.036, .0085, (0, -.198, z0-.015), metal, rot=(0, math.pi/2-.45, 0))
    top = -.225
    if cid == 'heart': pillow(heart(.19), .085, enamel('#D31F4B'), (0, top-.165, z0)); torus(.03, .009, (0, top-.03, z0), metal)
    elif cid == 'star': pillow(soft(star(.235, .115), 2), .062, silver, (0, top-.215, z0)); torus(.028, .009, (0, top+.0, z0), metal)
    elif cid == 'pearl':
        lathe([(0, .045), (.03, .04), (.055, .012), (.062, -.012), (.05, -.02)], gold, loc=(0, top-.045, z0)); ball(.155, (0, top-.2, z0), pearlm); torus(.026, .008, (0, top+.012, z0), metal)
    elif cid == 'cherry':
        red = enamel('#C4122F'); gr = enamel('#4F8A3C')
        a, b = (-.1, top-.4, z0), (.115, top-.33, z0+.02); ball(.105, a, red); ball(.105, b, red)
        curve('s', [(0, top, z0), (-.02, top-.1, z0), (-.09, top-.2, z0), (a[0], a[1]+.095, z0)], .0105, gold); curve('s', [(0, top, z0), (.04, top-.09, z0), (.1, top-.15, z0), (b[0], b[1]+.095, z0+.02)], .0105, gold)
        leaf = [(.14*t, .055*math.sin(math.pi*t)**.8) for t in [i/14 for i in range(15)]]; leaf += [(x, -y) for x, y in leaf[1:-1][::-1]]; pillow(leaf, .02, gr, (.005, top-.035, z0+.03), rot=.25)
    elif cid == 'bow':
        pk = enamel('#F08DB6'); 
        for s in (1, -1):
            loop = [(s*x, y) for x, y in soft([(0, .03), (.1, .1), (.22, .13), (.25, .04), (.235, -.06), (.12, -.055), (0, -.03)], 3)]; pillow(loop, .058, pk, (s*.01, top-.09, z0))
            tail = [(s*x, y) for x, y in soft([(.0, 0), (.055, -.02), (.12, -.17), (.165, -.27), (.1, -.25), (.055, -.29), (.02, -.14)], 2)]; pillow(tail, .03, pk, (0, top-.09, z0-.02), rings=8)
        ball(.052, (0, top-.09, z0+.03), pk, (.9, 1.05, 1)); torus(.028, .009, (0, top-.005, z0), metal)
    elif cid == 'martini':
        glass = mat('gl', '#F6FAFF', .02, 0, Transmission_Weight=.92, IOR=1.3, Coat_Weight=1); liq = mat('lq', '#F7C6DA', .03, 0, Transmission_Weight=.45, IOR=1.2)
        lathe([(.012, -.2), (.2, 0), (.207, .002), (.205, -.006), (.018, -.21), (.013, -.23), (.012, -.38), (.02, -.4), (.12, -.415), (.125, -.422), (0, -.424)], silver if False else glass, loc=(0, top-.03, z0), rot=(.22, 0, 0))
        lathe([(0, -.195), (.158, -.035), (0, -.035)], liq, loc=(0, top-.03, z0), rot=(.22, 0, 0)); torus(.204, .0075, (0, top-.03, z0), silver, rot=(math.pi/2+.22, 0, 0))
        curve('pick', [(-.12, top+.03, z0+.13), (.0, top-.055, z0+.13), (.09, top-.12, z0+.13), (.1, top-.13, z0+.13)], .006, gold); ball(.047, (-.03, top-.035, z0+.135), enamel('#8DA34B'), (1.1, .95, 1)); ball(.017, (-.06, top-.018, z0+.17), enamel('#D8342B'))
        curve('h', [(0, top+.03, z0-.05), (-.09, top+.03, z0-.05), (-.2, top-.0, z0), (-.2, top-.03, z0)], .006, silver); curve('h', [(0, top+.03, z0-.05), (.09, top+.03, z0-.05), (.2, top-.0, z0), (.2, top-.03, z0)], .006, silver)
        lathe([(0, 0), (.0135, 0), (.0135, -.19), (.03, -.205), (.13, -.22), (.13, -.228), (0, -.228)], silver, loc=(0, top-.225, z0-.03), rot=(.22, 0, 0))
    elif cid == 'key':
        for i in range(3): a = math.pi/2+i*2.094; torus(.062, .018, (.075*math.cos(a), top-.1+.075*math.sin(a), z0), gold)
        ball(.026, (0, top-.1, z0+.015), enamel('#B21E43')); lathe([(0, 0), (.032, 0), (.036, -.012), (.024, -.025), (.02, -.035), (.02, -.27), (.032, -.275), (.032, -.29), (.02, -.3), (.018, -.335), (0, -.34)], gold, loc=(0, top-.17, z0))
        plate([(0, 0), (.1, 0), (.1, -.035), (.07, -.035), (.07, -.055), (.1, -.055), (.1, -.1), (0, -.1)], .014, .006, gold, (.012, top-.375, z0))
    elif cid == 'horseshoe':
        P = [(.17*math.sin(a)*(1.05), .19*math.cos(a)) for a in [math.radians(-148+296*i/40) for i in range(41)]]
        o = curve('hs', [(x, top-.2+y, z0) for x, y in P], .036, silver); o.scale = (1, 1, .75); o.location.z = z0*.25
        for i in range(4, 41, 5): x, y = P[i]; ball(.013, (x, top-.2+y, z0+.028), enamel('#EC6FA4'))
        torus(.028, .009, (0, top+.012, z0), metal)
    elif cid == 'butterfly':
        w1, w2 = enamel('#A68AE6'), enamel('#F3A9CF')
        for s in (1, -1):
            up = [(s*x, y) for x, y in soft([(.01, 0), (.05, .13), (.16, .21), (.245, .18), (.235, .06), (.13, -.02)], 3)]; lo = [(s*x, y) for x, y in soft([(.01, 0), (.12, -.01), (.2, -.07), (.18, -.18), (.09, -.2), (.03, -.1)], 3)]
            for pts, m, k in ((up, w1, .03), (lo, w2, .026)):
                pillow(pts, k, m, (0, top-.2, z0)); curve('rim', [(x, top-.2+y, z0+.004) for x, y in pts[::2]], .0105, silver, cyclic=True)
            ball(.022, (s*.165, top-.09, z0+.026), pearlm); curve('an', [(0, top-.12, z0), (s*.02, top-.05, z0+.03), (s*.06, top-.025, z0+.03)], .005, silver)
        lathe([(0, .09), (.022, .075), (.026, .03), (.02, -.02), (.024, -.06), (0, -.16)], silver, loc=(0, top-.2, z0+.015)); torus(.026, .008, (0, top-.09+.05, z0), metal); torus(.03, .008, (0, top+.0, z0), metal)
    elif cid == 'cup':
        cream, pk = enamel('#F7E9DD'), enamel('#E7689C'); tilt = (.38, 0, 0); at = (-.02, top-.13, z0)
        lathe([(.0, -.2), (.075, -.2), (.08, -.185), (.13, -.15), (.165, -.08), (.178, 0), (.168, 0), (.152, -.07), (.11, -.14), (0, -.16)], cream, loc=at, rot=tilt); torus(.173, .009, at, gold, rot=(math.pi/2+.38, 0, 0))
        lathe([(0, -.03), (.166, -.03)], mat('cf', '#5B2F1C', .12, 0, Coat_Weight=1), loc=at, rot=tilt)
        curve('h', [(.135, top-.165, z0+.02), (.25, top-.14, z0+.02), (.255, top-.25, z0+.02), (.115, top-.275, z0+.02)], .017, cream)
        lathe([(0, -.215), (.1, -.215), (.225, -.19), (.24, -.18), (.235, -.176), (.1, -.2), (0, -.2)], cream, loc=(-.02, top-.16, z0), rot=tilt); torus(.237, .008, (-.02, top-.16-.179*math.cos(.38), z0-.179*math.sin(.38)), gold, rot=(math.pi/2+.38, 0, 0))
        pillow(heart(.055), .016, pk, (-.02, top-.235, z0+.15)); curve('hg', [(0, top+.02, z0-.02), (-.01, top-.02, z0-.06), (-.02, top-.075, z0-.06)], .008, gold)
    elif cid == 'moon':
        R, r, d = .2, .165, .095; a0 = math.acos((R*R+d*d-r*r)/(2*d*R)); b0 = math.acos((r*r-R*R-d*d)/(2*d*r)) if False else math.atan2(R*math.sin(a0), R*math.cos(a0)-d)
        out = [(R*math.cos(t), R*math.sin(t)) for t in [a0+(2*math.pi-2*a0)*i/44 for i in range(45)]]; inn = [(d+r*math.cos(t), r*math.sin(t)) for t in [2*math.pi-b0-(2*math.pi-2*b0)*i/36 for i in range(1, 36)]]
        plate(out+inn, .012, .022, silver, (.02, top-.215, z0), rot=-.42).rotation_euler = (-.14, .1, -.42); pillow(soft(star(.075, .036), 2), .022, enamel('#F0C75A'), (.085, top-.22, z0+.02), rot=.2); curve('ch', [(.1, top-.075, z0), (.095, top-.11, z0+.02), (.09, top-.15, z0+.02)], .0055, silver); torus(.028, .009, (0, top+.005, z0), metal)
    elif cid == 'crown':
        pts = [(-.18, -.17), (-.215, .08), (-.105, -.02), (0, .135), (.105, -.02), (.215, .08), (.18, -.17)]; plate(pts, .02, .014, gold, (0, top-.17, z0)).rotation_euler = (-.16, 0, 0)
        for (x, y), m in zip([pts[1], pts[3], pts[5]], (pearlm, enamel('#D31F4B'), pearlm)): ball(.027, (x, top-.17+y+.01, z0), m)
        for x in (-.12, 0, .12): ball(.024, (x, top-.17-.125, z0+.03), enamel('#D31F4B' if x else '#8C6FE0'), (1.15, .9, .7))
        curve('b1', [(-.183, top-.345, z0+.03), (0, top-.345, z0+.034), (.183, top-.345, z0+.03)], .011, gold); torus(.026, .008, (0, top+.012, z0), metal)
    elif cid == 'daisy':
        wh = enamel('#FBF4EE')
        for i in range(9):
            a = math.pi/2+2*math.pi*i/9; pet = [(.2*t, .047*math.sin(math.pi*min(1, t*.93+.05))**.6) for t in [k/16 for k in range(17)]]; pet += [(x, -y) for x, y in pet[1:-1][::-1]]
            pillow(pet, .02, wh, (.03*math.cos(a), top-.225+.03*math.sin(a), z0+.004*(i % 2)), rot=a, rings=8)
        ball(.066, (0, top-.225, z0+.02), enamel('#F0B93A'), (1, 1, .7)); torus(.028, .009, (0, top+.012, z0), metal)
    elif cid == 'book':
        cov, pg = enamel('#7A5AD0'), mat('pg', '#F7EBD8', .7); slab('c1', .34, .4, .02, .025, cov, (0, top-.225, z0-.05), bev=.006, uv=False); slab('pgs', .32, .37, .075, .015, pg, (.006, top-.225, z0-.03), bev=.004, uv=False); slab('c2', .34, .4, .022, .025, cov, (0, top-.225, z0+.045), bev=.007, uv=False)
        curve('sp', [(-.168, top-.03, z0+.005), (-.168, top-.225, z0+.005), (-.168, top-.42, z0+.005)], .042, cov); pillow(heart(.075), .018, gold, (.012, top-.215, z0+.07))
        for x, y in ((.15, -.05), (.15, -.4)): pillow(soft([(-.05, .022), (.02, .022), (.02, -.05), (.0, -.05)], 1) if y > -.2 else soft([(-.05, -.022), (.02, -.022), (.02, .05), (.0, .05)], 1), .008, gold, (x, top+y, z0+.068), rings=6)
        torus(.026, .008, (0, top+.005, z0), metal)
    elif cid == 'gem':
        g = mat('gem', '#F08DBE', .02, 0, Transmission_Weight=.55, IOR=1.6, Coat_Weight=1, Coat_Roughness=.01); n = 8; T0, G0, C0 = (.135, .1), (.215, .02), (0, -.24); vs = []
        for r, y in (T0, G0): vs += [(r*math.cos(2*math.pi*(j+(.5 if r > .2 else 0))/n+.2), y, r*math.sin(2*math.pi*(j+(.5 if r > .2 else 0))/n+.2)) for j in range(n)]
        vs.append((0, C0[1], 0)); fs = [tuple(range(n))]+[(j, (j+1) % n, n+j) for j in range(n)]+[((j+1) % n, n+(j+1) % n, n+j) for j in range(n)]+[(n+j, n+(j+1) % n, 2*n) for j in range(n)]
        me = bpy.data.meshes.new('gm'); me.from_pydata(vs, [], fs); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = obj('gm', me, g); o.location = (0, top-.19, z0); o.rotation_euler = (.3, 0, 0)
        gv = [o.rotation_euler.to_matrix() @ Vector(v)+Vector(o.location) for v in vs[n:2*n]]; curve('gr', [tuple(v) for v in gv], .001, silver, cyclic=True)
        for a, b in zip(gv, gv[1:]+gv[:1]): curve('r', [tuple(a), tuple(a.lerp(b, .5)), tuple(b)], .0085, silver)
        curve('hg', [(0, top+.02, z0), (0, top-.04, z0), (0, top-.1, z0)], .009, silver)
    elif cid.startswith('initial-'):
        c = bpy.data.curves.new('t', 'FONT'); c.body = cid[-1].upper(); c.font = bpy.data.fonts.load(FONT); c.size = .5; c.align_x = 'CENTER'; c.align_y = 'TOP_BASELINE'; c.extrude = .022; c.bevel_depth = .017; c.bevel_resolution = 5; c.offset = -.002
        o = obj('t', c, gold); o.location = (0, top-.355, z0)
        if c.align_y == 'TOP_BASELINE': o.location.y = top
        bpy.context.view_layer.update(); bb = [o.matrix_world @ Vector(b) for b in o.bound_box]; mx = max(b.y for b in bb); cx = (min(b.x for b in bb)+max(b.x for b in bb))/2
        o.location.y += top-.03-mx; o.location.x -= cx; torus(.03, .009, (0, top-.008, z0), metal)

for job in sys.argv[4:]:
    job, _, sm = job.partition('@'); SAMPLES = int(sm or 40); kind, _, i = job.partition(':'); CARD = 520 if kind == 'charm' else 0; reset(); s = bpy.context.scene
    FR = (.12, -.12, 2.7, 3.6)     # frame: centre x, y, width, height on the cover plane
    if kind == 'charm':
        catcher(-.06); charm(i); camera(0, -.3, .72, 1.0, 360, z=.0); 
        # look straight on so charms read cleanly at any position
        s.camera.location = (0, -.3, 9); s.camera.data.shift_x = s.camera.data.shift_y = 0; s.camera.data.lens = 36*9/.72
        s.view_layers[0].use = True
    else:
        camera(*FR, 1280)
        if kind in ('base', 'elastic'):
            c = cover('blush') if kind == 'base' else cover('blush')
        if kind == 'base':
            for o in s.objects:
                if o.type in ('MESH', 'CURVE'): o.visible_camera = False
            back = slab('back', CW, CH, T, .11, mat('bk', '#5B3527', .5), (0, 0, -T), bev=.03, lr=.035); inserts(); catcher()
        if kind == 'cover': cover(i)
        if kind == 'elastic':
            for o in s.objects:
                if o.type in ('MESH', 'CURVE'): o.is_shadow_catcher = True
            back = slab('side', CW, CH, TOP+T, .11, mat('bk', '#5B3527', .5), (0, 0, -T), bev=.03); back.is_shadow_catcher = True; band(i)
    s.render.filepath = f"{OUT}/{job.replace(':', '-')}.png"; bpy.ops.render.render(write_still=True)
