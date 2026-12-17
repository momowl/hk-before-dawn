# 黄埔花园 · 红磡道

[从红磡道进入](https://kowloon-before-dawn.qingyingdeng546.chatgpt.site/?district=whampoa) · [桥上](https://kowloon-before-dawn.qingyingdeng546.chatgpt.site/?district=whampoa&view=2) · [灯箱](https://kowloon-before-dawn.qingyingdeng546.chatgpt.site/?district=whampoa&view=6) · [雾城](https://kowloon-before-dawn.qingyingdeng546.chatgpt.site/?district=whampoa&view=9)

![行人天桥与岸鸟灯箱](whampoa-bridge.jpg)

点「天橋入口」后向前走，走完三十二级台阶，在桥面转身横过马路，沿对面楼梯下桥。键盘用 WASD、Shift 和鼠标，手机用摇杆和拖动。数字键 1 至 9 选择机位，F 切换步行和飞行，L 切换时段，H 隐藏界面。切到机位后默认可飞行，点「步行」回到地面或桥面。

两个街区分别加载，右上角可以切换。美安街到此处直线约 3.4 公里，尚未制作中间道路。此处可探索约 193 米的街面、两座天桥和两侧楼梯。住宅、商铺和车站只做外部，车辆停放，尚无追逐剧情。

## 建筑和光照

临街住宅使用地政总署楼宇分体的实际轮廓与高度，黄埔花园主要临街楼座为 15 至 16 层，海滨南岸的高层构成后景。保留 142 个相交的建筑分体，包括平台、主楼和附属结构。街面按约 +4.5 米处理。原点取 22.30396° N、114.18763° E，使用 HK1980 方格网，X 轴朝西北，Z 轴沿红磡道指向东北，Y 为高度。路口位置可对照[地政总署 KN14](https://www.landsd.gov.hk/doc/en/mapping/ehkg/MapPages/GeoPDF/KN14_HungHom.pdf)。

以 [Alberto Mielgo 作品页](https://www.albertomielgo.com/the-witness)和[实景对照报道](https://coconuts.co/hongkong/lifestyle/6-locations-in-hong-kong-that-inspired-netflixs-love-death-robots/)为构图与氛围参考。黄埔天桥和红磡道有实景对照。未确认追逐中矩形霓虹画面的具体地点。岸鸟灯箱、商号、路牌、楼面、站口、车辆和桥梯细节均为游戏美术设计，未使用影片素材。以额外的远景剪影衔接实测范围外的天空。不能据此导航。

沿用美安街的日照方向、色彩和笔触，转入红磡道的坐标系。按当地建筑单独烘焙 80 × 192 × 36 的天空与方向遮挡，体素边长 1.5 米。太阳深度图、漫反射色、雾层和湿路倒影在网页中生成。GLB 导出含静态几何、顶点色、贴图和地面。使用离线页时，在「街區漫遊」里切换至黄埔，点「匯出 GLB」即可导出黄埔外景。

## 数据与复现

正常运行使用仓库内置的 data/whampoa.json 和 public/whampoa.bin。重新提取时，沿用[美安街依赖和数据条款](sources.md)，在项目根目录执行以下命令。地图服务版本可能更换，重取时请核对原始数据哈希和楼座变化。

```sh
mkdir -p .cache
curl -fL 'https://portal.csdi.gov.hk/server/services/common/landsd_rcd_1637211194312_35158/MapServer/WFSServer?service=WFS&version=2.0.0&request=GetFeature&typenames=csdi:Building&outputFormat=GEOJSON&bbox=22.3010,114.1849,22.3095,114.1935,urn:ogc:def:crs:EPSG::4326' -o .cache/hh-site.json
curl -fL 'https://tiles.openfreemap.org/planet/20261214_190122_pt/14/13388/7150.pbf' -o .cache/whampoa.pbf
.cache/venv/bin/python tools/whampoa.py
npm test
npm run offline
node tools/look-whampoa.mjs 1 2 3 4 5 6 7 8 9 travel export
node tools/look-whampoa.mjs phone 1 2 9
```

| 文件 | SHA-256 |
| --- | --- |
| hh-site.json | a3ab8d11ea5cb60ee1db32662fd8faac114abccfb7b86b64940fda4543bd45a0 |
| whampoa.pbf | 57a39282a8204ca44357cd5f944293e3b7f7429bca5bc354dea7dfae05512c4b |

楼宇数据 © Government of the Hong Kong Special Administrative Region and the relevant organisations. The Government and the relevant organisations own the intellectual property rights in the data and all copies. Data supplied by the Lands Department via the [CSDI Portal](https://portal.csdi.gov.hk/geoportal/?datasetId=landsd_rcd_1637211194312_35158). [使用条款](https://portal.csdi.gov.hk/csdi-webpage/doc/TNC)。

道路数据来自 [OpenFreeMap](https://openfreemap.org/) 的 OpenMapTiles transportation 层。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。
