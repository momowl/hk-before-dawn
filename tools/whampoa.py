"""Rebuild the Whampoa district and its sky visibility. Inputs in docs/whampoa.md."""
import json
import math
from pathlib import Path
import numpy as np
import mapbox_vector_tile as mvt
from pyproj import Transformer
from shapely import get_parts, contains_xy
from shapely.geometry import Polygon, box, shape
from shapely.geometry.polygon import orient
from shapely.ops import transform

grid = Transformer.from_crs(4326, 2326, always_xy=True)
origin = grid.transform(114.18763, 22.30396)
extent = box(-208, -170, 208, 336)


def local(lon, lat):
    e, n = grid.transform(lon, lat)
    e, n = e-origin[0], n-origin[1]
    return (-3*e+2*n)/math.sqrt(13), (2*e+3*n)/math.sqrt(13)


def ring(path):
    return [[round(x, 2), round(z, 2)] for x, z in list(path.coords)[:-1]]


def buildings():
    for f in json.loads(Path('.cache/hh-site.json').read_text())['features']:
        p = f['properties']
        if p['Status'] != 'Active':
            continue
        for g in get_parts(transform(local, shape(f['geometry']))):
            if g.area < 15 or not extent.intersects(g):
                continue
            g = orient(g.simplify(.45), sign=-1)
            base = p['BaseHeight'] or 4.5
            top = p['TopHeight'] or (base+(p['Storeys'] or 2)*2.9)
            yield dict(id=p['BuildingCSUID'], name=p['BuildingNameTC'] or '',
                       base=round(max(0,base-4.5),2), top=round(max(1,top-4.5),2),
                       floors=p['Storeys'] or 0, ring=ring(g.exterior),
                       holes=[ring(i) for i in g.interiors])


def roads():
    def tile(x, y):
        return local((13388+x/4096)*360/16384-180,
                     math.degrees(math.atan(math.sinh(math.pi*(1-(7150+y/4096)/8192)))))
    layers = mvt.decode(Path('.cache/whampoa.pbf').read_bytes(), default_options={'y_coord_down':True})
    for f in layers['transportation']['features']:
        if f['properties'].get('class') not in ('primary','secondary','tertiary','minor','trunk','motorway'):
            continue
        for g in get_parts(transform(tile, shape(f['geometry'])).intersection(extent)):
            if g.geom_type == 'LineString' and g.length > 5:
                yield [[round(x,2),round(z,2)] for x,z in g.simplify(.65).coords]


def bake(blocks):
    # 1.5 m cell centres. Include a 45-cell halo around the sampled volume.
    def centres(n):
        return (np.arange(n+90)-(n+89)/2)*1.5
    x,z = np.meshgrid(centres(80),centres(192)+110)
    height = np.zeros_like(x)
    for b in blocks:
        mask = contains_xy(Polygon(b['ring'], b['holes']),x,z)
        height[mask] = np.maximum(height[mask],b['top'])
    y = np.arange(36)[:,None,None]*1.5

    def horizon(dx,dz,k):
        top = -np.inf
        for d in (1,2,3,4,5,6,7,8,10,12,14,16,18,21,24,27,31,35,39,43):
            j, i = 45+round(d*dz),45+round(d*dx)
            top = np.maximum(top, height[j:j+192,i:i+80]-d*1.5*k)
        return np.clip((y-top+1.25)*.4,0,1)

    sky = np.zeros((36,192,80))
    for a in np.arange(16)*np.pi/8:
        for slope in (.65,1.8,4.):
            sky += horizon(math.cos(a),math.sin(a),slope)/48
    rgb = np.stack([sky,horizon(-.746,.666,.88),horizon(.99,.13,1.18)],axis=-1)
    np.uint8(rgb*255+.001).tofile('public/whampoa.bin')


if __name__ == '__main__':
    blocks = sorted(buildings(),key=lambda t:(t['top'], t['id']))
    data = dict(originHK80=origin,blocks=blocks,roads=list(roads()))
    Path('data/whampoa.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    bake(blocks)
    print(len(blocks),len(data['roads']),origin)
