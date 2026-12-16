"""Bake ambient sky visibility and two directional visibility fields in local metres."""
import json
import numpy as np
from shapely import Polygon,contains_xy
from pathlib import Path

# 1 m ground cells, 1.5 m vertical layers. North is -Z.
z,x=np.mgrid[-128:128,-128:128]+.5
height=np.zeros_like(x)
for b in json.loads(Path('data/buildings.json').read_text()):
    mask=contains_xy(Polygon(b['ring'],b.get('holes')),x,z)
    height[mask]=np.maximum(height[mask],(b['top'] or 27)-4.2)
z,x=np.mgrid[-48:48,-72:72]
y=np.arange(36)[:,None,None]*1.5
sky=np.zeros((36,96,144))
def horizon(dx,dz,k):
    top=-np.inf
    for d in [1,2,3,4,5,6,7,8,10,12,14,17,21,25,30,36,42,50,55]:
        top=np.maximum(top,height[z+128+round(d*dz),x+128+round(d*dx)]-d*k)
    return np.clip((y-top+1.25)*.4,0,1)
for a in np.arange(16)*np.pi/8:
    for k in [.65,1.8,4.]:
        sky+=horizon(np.cos(a),np.sin(a),k)/48
sun=horizon(.94,-.34,.88)
west=horizon(-.8,.6,1.18)
np.uint8(np.stack([sky,sun,west],axis=-1)*255+.001).tofile('public/sky.bin')
