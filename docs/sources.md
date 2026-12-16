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

## 外景第二轮

[南华早报的导演访谈](https://sc.mp/y9pfyz)提及柏林一间能望见邻居的公寓和一张九龙照片。美安街有[媒体辨认的街景对照](https://coconuts.co/hongkong/lifestyle/6-locations-in-hong-kong-that-inspired-netflixs-love-death-robots/)，未找到主创指认开场双方窗户地址的证据。这里把中英楼和中美楼设为每轮第一次看见对方的候选位置，属于原创空间设计。

1. **立面笔触**　[befores & afters 的导演访谈](https://beforesandafters.com/2019/05/06/director-alberto-mielgo-reveals-all-about-those-crazy-visuals-in-the-witness/)讲到只保留一眼能捕捉到的信息。[Chaos 访谈第 9 页](https://static.chaos.com/documents/assets/000/000/202/original/Transcript__Podcast__273___Alberto_Mielgo_%E2%80%94_Director__LD_R%E2%80%99s_%E2%80%9CThe_Witness%E2%80%9D_-_Google_Docs.pdf#page=9)说明了绘制背景和斜置画面的做法。玩家能自由移动，故将方向性笔触、剥落和雨痕固定在世界坐标，大色块用于辨认楼面，细笔触集中在近景。
2. **晨光**　保留楼宇高度网格的遮挡结果。每次载入场景另从固定太阳方向渲染一次静态深度图，包含窗台、灯箱、电线与雨棚。基于镜头至表面的十个采样点计算逆光散射。太阳角度、雾色、窗光为美术设定，未对应实际时刻。
3. **隔窗视线**　两侧均取地铺以上第五排窗，北侧中英楼青窗、南侧中美楼金窗，镜头高约 17.58 和 17.47 米，斜距约 13.74 米。测试发现早期有架空线穿过视线，调整了虚构管线。当前在视点左右各 16 厘米、上下各 15 厘米范围取九条平行射线，全部通过。测试仅说明视点之间无遮挡。当前只有外挑窗、窗扇、遮阳篷、盆栽和纸鸟，室内光影为图集。如果剧情后续需要，优先做这两扇窗背后各一间房并复用楼梯模块。

## 外景第三轮 · 观看距离与旧店招

[Campo Santo 的《Firewatch》美术分享](https://www.gdcvault.com/play/1023708/The-Art-of)和 [Arkane 环境美术师 Yannick Gombart 的《耻辱 2》墙面材质实例](https://80.lv/articles/the-wall-materials-of-dishonored-2)提供了两种观察角度。第一种是拉开远、中、近景的色彩层次，第二种是让同一种材料在不同位置呈现不同的老化程度。以下处理是本项目自己的实现，没有导入两款游戏的资产。

- 普通街口视角下，约 14 米开始减少墙面细节，约 46 米转成分组色块。按垂直视野修正距离，拉近时保留更多可辨认的东西。窗格、冷气机、管线和灯箱五金按 12 米网格分批，整批超出过渡区才跳过绘制。保留完整网格作静态阴影、GLB 导出和视线检查。镜面与主画面用同一组距离参数。
- 灯牌的文字比墙面细节保留得更远。按店铺分别设置褪色、螺钉锈水、卷边脱漆、贴纸与局部灯管光衰。相馆的旧灯箱与相邻洗衣店的新蓝招牌同框，便于核对差别。
- 机位 8 靠近相馆橱窗。胶卷夹、回收口和支架是几何体，样照和店招在本地图集绘制。还没有制作可进入的室内或回收口互动。
