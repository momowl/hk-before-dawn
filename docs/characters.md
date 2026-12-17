# 窗边的两个人

[男主全身](https://kowloon-before-dawn.qingyingdeng546.chatgpt.site/?look=figure) · [侧面站姿](https://kowloon-before-dawn.qingyingdeng546.chatgpt.site/?look=figure&side=1) · [男主近景](https://kowloon-before-dawn.qingyingdeng546.chatgpt.site/?look=man) · [侧脸](https://kowloon-before-dawn.qingyingdeng546.chatgpt.site/?look=man&side=1) · [阿晴造型习作](https://kowloon-before-dawn.qingyingdeng546.chatgpt.site/?look=artist) · [阿晴的双手](https://kowloon-before-dawn.qingyingdeng546.chatgpt.site/?look=hands)

人物比例和发型以项目作者的双人线稿为依据。男主的下颌、鼻翼和唇线按第二张单人素描调整。原稿没有随代码发布。材质和发色是这一版的设计选择。所有截图都取自在浏览器中实时绘制的模型。

| 开场 | 正面 | 侧面 |
| --- | --- | --- |
| ![额发向左翻卷，露出眉毛](man.jpg) | ![窄鼻翼、双唇峰和收窄的下颌](straight.jpg) | ![镜腿、鼻梁和下颌](profile.jpg) |

[头部建模](../src/story/actors/head.js)以两眼连线为基准。上唇有两个略不等高的峰，画面左边的嘴角略低。唇面的起伏和墨线共用一组控制点。建模时沿相邻三角形平滑两颊到下颌的过渡，避开眉眼、鼻翼、嘴唇和下巴中心。下颌角靠近耳垂，斜向前下方接到颏部。凹角在颏底与喉部相接处，下巴尖的前后位置保持不变。后颈与脸使用同一张网格，转头时颈根跟着衣领走。衬衫和领座都有开口，翻领从领座向外折下，领带从两片领尖后面穿过。

## 06:17 的站姿

男主在香港长大，在金融业工作。领带已经松开，衬衫袖子卷上去，手还插在裤袋里。两只脚错开，一条腿承重时另一边膝盖松下来。他先瞥向一边，转头，再把肩膀跟过去。望向窗下时，上身前倾，停一下才回头。

| 正面 | 侧面 |
| --- | --- |
| ![一脚靠前，放松一侧膝盖](stance.jpg) | ![肩、髋和脚踝的相对位置](standing-side.jpg) |

点「轉 90°」或左右拖动。男主近景和全身切换时会保留视角。

[动作代码](../src/story/actors/idle.js)让换重心、呼吸和眨眼各自计时。鞋底保持原位。换重心时，先根据两侧髋关节到脚踝的距离确定骨盆高度，再用固定的大腿、小腿长度求膝盖的位置。按系统的减少动态效果偏好保留静态姿势。视线变化按时间编排，目前没有跟踪玩家的逻辑。

### 头颈怎样跟着视线移动

| 开场斜侧面 | 朝窗下看 |
| --- | --- |
| ![从左前方看颈根和耳后](neck-opening.jpg) | ![低头时的后颈轮廓](neck-flexion.jpg) |

[颈椎屈伸的动态透视研究](https://pubmed.ncbi.nlm.nih.gov/20068468/)观察到各节段的贡献会随动作阶段变化。[颅颈交界处的双平面影像研究](https://pubmed.ncbi.nlm.nih.gov/39084063/)记录了头骨相对第一颈椎的点头和侧倾。[头颈动画](../src/story/actors/neck.js)用颈根、中段和颅底三个控制点近似这种活动。位置与角度按角色造型调节，未使用真人动捕数据。

旧版把头固定在一个偏后的转轴上，颈根和头部的相对位移集中在耳后。新版让上方转轴随下方转轴移动，颏部跟随头骨，衣领里的皮肤跟随胸廓。开场仍有轻微侧倾。

[轮廓测试](../tools/check-neck.mjs)在躯干坐标系内取衣领上方至发际线附近的 21 个水平截面，用各截面最后方的顶点或边上交点描出后颈。480 帧内，轮廓相对首尾连线的最大前后偏差由 6.96 毫米降到 1.75 毫米。这个数值只用于比较同一模型的局部折痕，不能衡量人体颈椎曲度。

### 换腿时的重心

[站姿检查](../tools/balance.mjs)参考[人体分段质量表](https://central.bac-lac.gc.ca/.item?app=Library&id=NR78136&oclc_number=1019500295&op=pdf#page=51)，用模型的关节和躯干位置估算全身质心。以两踝间的连线为基准，在质心投影对应的横向位置量取前后距离。保留双脚前后错位，减小换腿时骨盆的前后位移，并让肩带跟随。下表给出修正前后的模型估算，单位为厘米。

| 姿势 | 原先在踝线前方 | 调整后在踝线前方 |
|---|---:|---:|
| 起始站姿 | 0.1 | 3.6 |
| 换腿后（第 6 秒） | 2.2 | 3.2 |
| 低头时（第 9.4 秒） | 1.8 | 3.3 |

运行 `npm test` 可在 480 个采样时刻复查脚底、腿长和重心。臂部与头部质量中心由骨架近似，模型没有测量足底压力，也没有求解惯性力。测试范围只用于检查这套待机动作。

| 阿晴 | 第一人称 |
| --- | --- |
| ![双髻和上挑的眼线](artist.jpg) | ![腕带、胶布和颜料](hands.jpg) |

阿晴的头像供单独检查。客房里只看到她的手和袖口。右手戴绘图笔电量腕带，食指缠了胶布。三组手指姿势共用顶点顺序。颜料、甲油和胶布按手指张开的坐标着色，翻手时跟随皮肤。

## 制作参考

- 用[素描教材的比例图](https://www.tup.com.cn/upload/books/yz/051836-01.pdf#page=12)检查三庭五眼，唇峰和下颌轮廓按作者的画稿保留不对称。
- 参考[插袋站姿侧面照片](https://icons8.com/photos/photo/side-view-of-man-with-hands-in-pockets--5fa5e4648b65880001c3c778)和[俄克拉荷马大学健康科学中心的站姿讲义](https://www.ouhsc.edu/bserdac/dthompso/web/namics/posture.htm)，检查身体侧面的重心变化。
- [《Skullgirls》动画师 Mariel Cartwright 的 GDC 分享](https://gdcvault.com/play/1020017/Animation-Bootcamp-Fluid-and-Powerful)讲关键姿势和动作时机。苏醒动作中，两手抬起的高度和速度稍有差别。
- [《罪恶装备 Xrd》的角色渲染分享](https://media.gdcvault.com/gdc2015/presentations/Motomura_Junya_GuiltyGearXrd.pdf)讨论三维表面、法线与动画线条。这里眼线、发束、嘴角和镜框都用几何体构成。转到侧面时，鼻梁和镜腿能挡住后面的部分。
- [《Lone Echo》的手部交互分享](https://gdcvault.com/play/1024446/It-s-All-in-the)提供手指动作分解的参考。本项目烘焙三种姿势，再按手指分别插值。目前没有抓握物品的碰撞求解。
- [《守望先锋》动画组的分享](https://overwatch.blizzard.com/en-us/news/24239492/undefined/)讲角色性格和待机姿势的联系。[《最后生还者 第二部》同伴动画分享](https://media.gdcvault.com/GDC%2B2021/Bringing_Allies_To_Life_In_TLOU2.pdf#page=15)区分角色自身的待机表演和与场所相关的动作。这里把抬肩呼吸与朝街下张望分开处理。
- [Vaughan Ling 谈《证人》制作](https://www.blendernation.com/2019/11/18/interview-with-vaughan-ling-of-love-death-robots-the-witness/)提到合成人物和环境时的光影匹配。本项目按场景的破晓参数和世界空间方向着色，近景再做轮廓线和冷暖分区。

## 基础网格和授权

头部、手部的起始网格和手指权重来自 [MakeHuman 官方核心资产](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data)，文件内标注 CC0。参见 [MakeHuman 的许可说明](https://static.makehumancommunity.org/about/license.html) 和 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。原始文件署名包括 Manuel Bastioni、Data Collection AB、Joel Palmius 和 Jonas Hauquier。仅提取两个成人头部及右手、手腕，左手运行时镜像。三个 .bin 网格也按 CC0 提供。项目的原创生成和渲染代码采用 MIT 许可。

游戏已包含处理后的网格。重新生成时，把下列文件从上游 makehuman/data 目录放到 .cache/human，按第二列改名。

| 上游相对路径 | 本地文件 | SHA-256 |
| --- | --- | --- |
| 3dobjs/base.obj | base.obj | 8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c |
| targets/macrodetails/asian-male-young.target | man.target | ed2e8c191cb6b87b4a2d97c80486acb2604fa549316c7aa2a738a5d5a14334dc |
| targets/macrodetails/asian-female-young.target | woman.target | 095fe79694fa19e1fe98d93009ec116199bd524e081c640351a10eccf2cca1eb |
| rigs/default_weights.mhw | weights.json | 0f3641d651ae3d00ad6b4ccee43142edb109d3bd909d27d9e4139ef1beed8625 |

在安装了 NumPy 和 SciPy 的 Python 3 环境运行以下命令。

```sh
python3 tools/cast_mesh.py
npm test
node tools/play.mjs cast review
```

[网格转换工具](../tools/cast_mesh.py)裁切四边面并细分。三个输出文件均采用小端字节序，开头三个 uint32 依次记录顶点数、索引数与姿势数。后面是各姿势的 int16 坐标、uint16 三角索引，以及每顶点三个字节的肤色或手指权重数据。长度单位为分米，坐标量化因子为 4000。运行时再加上玻璃、发束、手表、衣领和其他小件。
