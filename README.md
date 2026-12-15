# Sky-post
game

## 云海邮差 · Sky Post

小满给爸爸寄了三封信。和小猫邮差一起，乘纸飞机穿过晴风群岛、晚霞风谷和月眠海湾，把信送到鲸背上的灯塔。

**[开始游戏](https://mckenzieaaa.github.io/Sky-post/)**　·　[手机版](https://mckenzieaaa.github.io/Sky-post/mobile/)　·　[电脑版](https://mckenzieaaa.github.io/Sky-post/desktop/)

<a href="https://mckenzieaaa.github.io/Sky-post/mobile/"><img src="art/phone.svg" width="164" alt="扫码在手机上玩云海邮差"></a>

- 手机横屏、竖屏都可以玩。在屏幕空白处按住上升，松开滑翔。转屏或切到后台时游戏会暂停。
- 电脑按住空格、W、方向键 ↑ 或鼠标左键上升，松开滑翔。按 Esc 或 P 暂停，M 切换声音，支持全屏的浏览器可以按 F 切换全屏。
- 沿星星飞，穿过金色风圈加速，避开紫色雷云。每条航线藏着 3 枚邮票。收齐 9 枚后，打开集邮册看看。
- 航线、邮票和最高分保存在当前浏览器。设备之间不自动同步。

## 离线与开发

下载 [Sky-Post.html](https://mckenzieaaa.github.io/Sky-post/Sky-Post.html) 后可用桌面浏览器离线打开。手机推荐使用上方网页入口，支持的浏览器可添加到主屏幕。

项目使用原生 JavaScript、Canvas 和 Web Audio。GitHub Pages 从 main 分支根目录发布。修改首页、脚本或美术后，使用 Node.js 重新生成两个固定入口、离线版和缓存清单，并校验三条航线。

```sh
node package-offline.mjs
node verify.cjs
```
