# Particle background · 粒子背景动画

A [DeepSeek Harness](https://github.com/deepseek-ai) decoration bundle that replaces the blank home
background with the classic "points and lines" canvas particle animation: drifting particles connect
to nearby neighbours with lines whose opacity and width follow their distance, and the pointer pushes
nearby particles away.

一个 DeepSeek Harness 装饰插件：把空白首页背景换成经典的「点和线连接」Canvas 粒子动画——粒子缓慢
漂移，邻近粒子之间按距离画出透明度与粗细渐变的连线，鼠标划过会推开附近的粒子。

![icon](icon.svg)

![screenshot](assets/screenshot.png)

*Running on the DeepSeek Harness blank home · 在 DeepSeek Harness 空白首页运行的效果*

## Demo · 演示

![demo](assets/demo.mp4)

*The blank home playing the particle animation · 空白首页播放粒子动画*

## Where it shows · 显示位置

- Occupies a `conversation.hero.frame` layer (`particle-background`) and paints only while the
  standalone blank home is visible — the same surface the built-in click-triggered whale uses.
- The canvas draws at negative `z-index` above the Conversation background and below every
  Conversation element, so the headline, workspace picker, and composer card stay fully interactive.
- Opening a session or a global panel removes the canvas until the home returns. The sidebar, right
  panel, and in-session backgrounds keep the theme fill.

- 占用 `conversation.hero.frame` 的独立图层，只在空白首页可见（与内置的点击触发鲸鱼装饰同一表面）。
- 画布以负 `z-index` 绘制在会话背景之上、全部内容之下：首页标题、工作区选择器和输入卡片不受遮挡、
  可正常点击。
- 打开会话或全局面板时自动卸载画布，回到首页再挂载；侧栏、右栏与会话内背景保持主题底色。

## Behavior · 行为细节

- Colors are the source material's bright pink/magenta palette on dark backgrounds; the same family
  is darkened about 50% on light backgrounds.
- Particle density scales with the column area (about 180–600 particles); the canvas backing store
  follows the device pixel ratio.
- The system `prefers-reduced-motion` preference renders one static frame instead of the animation
  loop. Leaving the home disposes the canvas, the resize observer, and the pointer listener.

- 暗色主题使用素材原本的亮粉/品红调色板；亮色主题使用同一色系加深约 50% 的版本。
- 粒子密度按列面积缩放（约 180–600 颗），画布分辨率跟随设备像素比。
- 系统开启「减弱动态效果」时只渲染一帧静态画面；离开首页即释放画布、尺寸观察器与指针监听。

## Install · 安装

This is a local directory bundle (linked install):

1. Clone or download this repository to any directory.
2. In DeepSeek Harness open **Plugins → Add plugin** and select the cloned directory.
   A local directory install links the checkout, so later `git pull` updates go live after a page
   refresh.
3. Refresh the web page / Desktop window. The blank home now plays the particle animation.

本地目录方式安装（链接安装）：

1. 将本仓库克隆或下载到任意目录。
2. 在 DeepSeek Harness 中打开「插件 → 添加插件」，选择克隆下来的目录。本地目录安装采用链接方式，
   之后 `git pull` 更新代码，刷新页面即可生效。
3. 刷新 Web 页面或 Desktop 窗口，空白首页即播放粒子动画。

## Tuning · 调参

All constants sit at the top of [`client.js`](client.js):

| Constant | Effect |
|---|---|
| density divisor (`/ 4500`) and clamps `180–600` | particle count |
| `strokeScale`, canvas `opacity` | overall brightness |
| `HUE`-family palette in `makeParticle` | colors |
| `connectDistance = width * 0.05` | how far lines reach |

所有可调常量都在 [`client.js`](client.js) 顶部：粒子密度（`/ 4500`，上限 600）、整体透明度、调色板、
连线距离系数等，改完刷新页面即可生效。

## Credits · 出处

Adapted from a user-supplied web asset, 「点和线连接Canvas动画」 (points-and-lines connecting canvas
animation). The original artwork belongs to its author; this repository redistributes only the
adapted integration code. Plugin icon is original.

移植自用户提供的网页素材「点和线连接Canvas动画」，原素材版权归原作者所有；本仓库仅发布移植后的
集成代码。插件图标为原创绘制。

## License

[MIT](LICENSE)
