# 特斯拉 Model 3 焕新版 · 车库建模参考

暂以 2024+ Model 3 为候选。以下是参考链接和参数，未购买或下载模型。

## 车漆
[特斯拉中国维修手册，含轮毂参考图](https://service.tesla.cn/docs/Model3/ServiceManual/2024/zh-cn/GUID-769C9625-76EE-467B-B756-C9032AC2B99A.html) 列出的维修色覆盖不同市场及批次。在售选项请看[中国配置器](https://www.tesla.cn/model3/design)。

|工艺|颜色与原厂代码|
|---|---|
|三层金属漆|珍珠白 PPSW、快银 PN00、烈焰红 PR01|
|金属漆|金属深海蓝 PPSB、金属寒霜蓝 PB00、海军蓝 PB02、钻石黑 PX02、隐形灰 PN01|
|纯色|纯黑 PBSB|

代码用于识别车漆，不能直接用作 RGB。建议先预览快银，车库的暖色灯带可以在引擎盖和侧面曲线上形成清晰反射。

## 造型、比例和空间
- [官方产品图](https://www.tesla.cn/model3) 对照前灯轮廓、玻璃车顶、尾灯和中控。普通版和高性能版的轮毂、前唇及尾翼应分开参考。
- [中文尺寸图](https://www.tesla.cn/ownersmanual/model3/zh_cn/GUID-56562137-FC31-4110-A13C-9A9FC6657BF0.html) · [英文手册尺寸页](https://www.tesla.com/ownersmanual/model3/en_us/Owners_Manual.pdf#page=223)。普通版长 4.720 m，轴距 2.875 m。导入时用轴距复核比例。
- 当前模型从门板到后墙约 4 m，车头朝门停放时还差约 0.72 m。建议以后把车库净深加到 5.6 m，前后合计留约 0.88 m。门外动物活动区不计入净深。

## 三维模型候选
- [CGTrader · 2024 Tesla Model 3 Highland](https://www.cgtrader.com/3d-models/car/car/2024-tesla-model-3-highland) 外观精细、座舱简化。作者说明 FBX、DAE、OBJ 各有高、中、低三档。优先参考高模曲面，网页试用中模。授权未核实，嵌入可离线提取资产的 HTML 前需确认分发权限。
- [Sketchfab · Nazh Design](https://sketchfab.com/3d-models/2024-tesla-model-3-highland-c5460f20c6d041e6925aa16258c4d568) 用于多角度观察。未确认下载和复用权限。
- [Sketchfab · gamegenjason](https://sketchfab.com/3d-models/2024-tesla-model-3-7c5a77be87474a90bf4206d318dcf5a5) 页面列出 CC Attribution，约 3800 个三角面。适合停车位置验证，近景细节有限。使用前确认许可版本，保留作者、作品名、来源和许可链接并标明修改。
