"""Rebuild the two separate model inputs. See docs/sources.md for cached files."""
import json,math
from pathlib import Path
import mapbox_vector_tile as mvt
from pyproj import Transformer
from shapely.geometry import shape,LineString,Point,Polygon
from shapely.ops import transform
from shapely.geometry.polygon import orient
from shapely import get_parts
grid=Transformer.from_crs(4326,2326,always_xy=True)
def tile(x,y):
    lon=(13387+x/4096)*360/16384-180
    lat=math.degrees(math.atan(math.sinh(math.pi*(1-(7149+y/4096)/8192))))
    return grid.transform(lon,lat)
a,b=tile(2433,1389),tile(2584,1387)
ox,oy=[(i+j)/2 for i,j in zip(a,b)]
theta=math.atan2(b[1]-a[1],b[0]-a[0])
def local(x,y):
    c,s=math.cos(theta),math.sin(theta)
    return (x-ox)*c+(y-oy)*s,(x-ox)*s-(y-oy)*c
def pts(line):
    return [[round(x,2),round(y,2)] for x,y in line.coords]
def write(path,obj):
    Path('data/'+path+'.json').write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'\n')
def project(x,y):
    return local(*grid.transform(x,y))
def from_tile(x,y):
    return local(*tile(x,y))
roads=[]
layers=mvt.decode(Path('.cache/osm.pbf').read_bytes(),default_options={'y_coord_down':True})
for f in layers['transportation_name']['features']:
    p=f['properties']
    for g in get_parts(transform(from_tile,shape(f['geometry']))):
        if g.distance(Point(0,0))<145 and g.geom_type=='LineString':
            roads.append(dict(name=p.get('name'),path=pts(g)))
write('streets',dict(originHK80=[ox,oy],angle=theta,roads=roads))
print(ox,oy,theta,math.dist(a,b))
buildings=[]
for f in json.loads(Path('.cache/meion.json').read_text())['features']:
    p=f['properties']
    if p['Status']!='Active':continue
    for g in get_parts(transform(project,shape(f['geometry']))):
        if g.distance(Point(0,0))>205 or g.area<5:continue
        g=orient(g.simplify(.095),sign=1)
        r=dict(id=p['BuildingCSUID'],name=p['BuildingNameTC'],base=p['BaseHeight'],top=p['TopHeight'],floors=p['Storeys'],ring=pts(g.exterior)[:-1])
        if g.interiors:r['holes']=[pts(i)[:-1] for i in g.interiors]
        buildings.append(r)
        if g.distance(LineString([(-42,0),(42,0)]))<16:
            print(r['name'],r['base'],r['top'],r['floors'],tuple(round(t,1) for t in g.bounds),r['ring'][:5])
write('buildings',sorted(buildings,key=lambda r:r['id']))
print(len(buildings),len(roads))
