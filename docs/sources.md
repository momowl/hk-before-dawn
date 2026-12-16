# 美安街资料记录

采集于 2026-12-16。用于场景美术研究，建筑细节和店铺设置含虚构内容。

## 选址与美术参考

- [Alberto Mielgo 官方作品页](https://www.albertomielgo.com/the-witness)与[导演访谈](https://www.scmp.com/lifestyle/entertainment/article/3004868/netflixs-love-death-robots-hong-kong-director-witness-his)。导演在九龙采风，虚构城市允许不同时代的建筑细节并存。
- [Wardenlight Studio 背景画团队作品页](https://wardenlight.artstation.com/projects/mqPy8d)，Jessica Rossier、Bastien Grivet。以纵深里的明暗分组、建筑表面笔触和冷暖色块为美术研究方向。
- [Coconuts Hong Kong 的六处实景对照](https://coconuts.co/hongkong/lifestyle/6-locations-in-hong-kong-that-inspired-netflixs-love-death-robots/)。美安街是该报道辨识的地点。没有据此推断整段追逐发生在相连的街道上。模型未包含影片镜头、人物、原画或电影贴图。
- [hk-island-assets](https://github.com/yufengsika/hk-island-assets) 与其[来源记录](https://github.com/yufengsika/hk-island-assets/blob/main/SOURCES.md)。参考了 HK1980 米制坐标、建筑高差和分开记录地图来源的方式。这里单独取得九龙的原始数据，未导入中环模型。

## 数据和坐标

[OpenStreetMap 地图位置](https://www.openstreetmap.org/#map=19/22.322865/114.161406)。以美安街中心线中点为局部原点，HK1980 方格网 EPSG:2326 坐标约 E 834674.33、N 820427.73。X 轴从乐群街指向大角咀道，向北偏转约 0.75°。Y 朝上，Z 大致朝南。场景单位为米。矢量瓦片的中心线经过简化与量化，83.46 米是该数据的线段长度。实际路缘及地面标高未做现场测量。

**楼宇**　[地政总署 Building](https://data.gov.hk/en-data/dataset/hk-landsd-openmap-landsd-building)，[CSDI 资料页](https://portal.csdi.gov.hk/geoportal/?datasetId=landsd_rcd_1637211194312_35158)，[使用条款](https://portal.csdi.gov.hk/csdi-webpage/doc/TNC)。© Government of the Hong Kong Special Administrative Region and the relevant organisations. The Government and the relevant organisations own the intellectual property rights in the data and all copies. Data supplied by the Lands Department via the CSDI Portal.

data/buildings.json 保留来自政府接口的分体编号、名称、顶部与基底标高、层数和裁切范围内经简化的轮廓。选用距街心 205 米内至少 5 平方米的有效分体，轮廓简化容差为 0.095 米。共 156 个多边形分体，其中 5 个背景分体缺少高程，渲染时估计为 9 层。楼底统一对接近似街面，高架分体保留相对抬升。避免将分体数量解释为独立楼宇数。

**道路**　data/streets.json 中的街道线来自 [OpenFreeMap](https://openfreemap.org/) 的 OpenMapTiles transportation_name 层。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，道路数据按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。此层提供标注线，局部存在裁切、重叠与合并。用于主街定位和背景街道标线，无法作车道级导航。

## 从公开源重新裁切

安装 Python 3.13 与下列工具。网页运行和普通构建直接使用已有数据。服务更新或瓦片过期时可从 [TileJSON](https://tiles.openfreemap.org/planet) 查询新版本，更新后需要重新核对坐标和数据量。

```sh
mkdir -p .cache
python3.13 -m venv .cache/venv
.cache/venv/bin/python -m pip install mapbox-vector-tile==2.3.0 pyproj==3.8.0 shapely==2.2.0 numpy==2.5.5
curl -fL 'https://portal.csdi.gov.hk/server/services/common/landsd_rcd_1637211194312_35158/MapServer/WFSServer?service=WFS&version=2.0.0&request=GetFeature&typenames=csdi:Building&outputFormat=GEOJSON&bbox=22.3207,114.1590,22.3250,114.1638,urn:ogc:def:crs:EPSG::4326' -o .cache/meion.json
curl -fL 'https://tiles.openfreemap.org/planet/20261214_190122_pt/14/13387/7149.pbf' -o .cache/osm.pbf
.cache/venv/bin/python tools/extract.py
.cache/venv/bin/python tools/bake.py
npm test
```

本次输入的 SHA-256 如下。

```
ee9ced6094df1a7519f061616471d0348146b67810526cf11bc03271d19da35b  meion.json
ebf2e4ef90e1d82e9cf44a1928908c0a167a70f00e98a6911fc0aa25ff9ca22b  osm.pbf
```
