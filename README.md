# 个人主页 · Personal Website

> **已上线**：<https://jmldexiaokeai.github.io/personal-website/>
> 仓库：<https://github.com/jmldexiaokeai/personal-website>

一个**纯 HTML / CSS / JavaScript** 编写、无需任何框架与构建工具的个人网站。
双击 `index.html` 就能在浏览器里打开。

---

## 一、快速预览

**方式 1：直接双击**
双击 `index.html`，默认浏览器会打开页面。

**方式 2：本地服务器（推荐，行为更接近线上）**

在项目文件夹里打开 PowerShell：

```powershell
# 需要已安装 Python
python -m http.server 5173

# 或者 Node.js
npx serve .
```

然后访问 <http://localhost:5173>。

---

## 二、文件结构

```
personal-website/
├─ index.html          # 页面内容（所有文字、项目、联系方式都在这里改）
├─ style.css           # 样式（颜色、布局、动效）
├─ main.js             # 交互（主题切换、打字机、滚动动画、狗东西互动等）
├─ assets/
│  ├─ dog-source.jpg   # 「倒霉的狗东西」原始照片
│  ├─ dog-meme.gif     # 生成的鬼畜动图（14 帧，无限循环）
│  └─ dog.jpg          # 正方形海报（备用）
├─ tools/
│  └─ make-dog-gif.ps1 # 鬼畜动图生成脚本（可重新生成）
└─ README.md           # 本说明
```

---

## 三、怎么把它变成「你自己的」

### 1. 换名字与个人信息

用 VS Code 打开 `index.html`，搜索替换：

| 搜索 | 替换成 |
| --- | --- |
| `你的名字` | 你的真实名字 / 昵称（出现约 6 处） |
| `你的城市` | 你所在的城市 |
| `hello@example.com` | 你的邮箱（出现 4 处，记得 `main.js` 不用改） |
| `Y`（logo 与 favicon 的字母） | 你名字的首字母 |

> 提示：`index.html` 里的 `<span class="logo-mark">Y</span>` 是左上角头像字母；
> `<link rel="icon" ...>` 那一行里也有一个 `Y`，一起改掉更统一。

### 2. 改首屏打字机文案

打开 `main.js`，找到：

```js
var phrases = ["前端开发者", "独立创作者", "UI 细节控", "终身学习者"];
```

改成你想循环展示的身份标签即可。

### 3. 改「关于我」

`index.html` → `id="about"` 区块：
- `<p>` 段落换成你自己的介绍
- `.about-facts` 列表里的坐标 / 职业 / 邮箱 / 兴趣 / 状态

### 4. 改技能与进度

`.skill-card` 里每一项的结构：

```html
<li>
  <div class="skill-top"><span>HTML / CSS</span><span>95%</span></div>
  <div class="skill-bar"><i data-width="95"></i></div>
</li>
```

- 修改文字与百分比数字
- `data-width` 决定进度条长度（0–100），要和显示的百分比一致

### 5. 换项目作品

`id="projects"` 区块里，一个 `.project-card` 就是一张卡片：

```html
<article class="project-card reveal">
  <div class="project-thumb thumb-1"><span>🕹️</span></div>   <!-- 顶部渐变封面 + emoji -->
  <div class="project-body">
    <h3 class="project-title">项目名</h3>
    <p class="project-desc">一句话介绍。</p>
    <ul class="project-tags"><li>标签</li></ul>
    <div class="project-links">
      <a href="你的链接" class="link-arrow">在线体验</a>
      <a href="你的仓库" class="link-muted">源码</a>
    </div>
  </div>
</article>
```

- 卡片数量随意增减，布局会自动排列（两列）
- 封面配色用 `thumb-1` ~ `thumb-4` 四种渐变；想加更多，就在 `style.css` 里复制
  `.thumb-4 { ... }` 改成 `.thumb-5 { ... }`
- 想换成真实截图：把 `<span>🕹️</span>` 换成 `<img src="images/你的图.jpg" alt="项目截图">`，
  并在 `style.css` 的 `.project-thumb img` 上加样式（例如 `width:100%;height:100%;object-fit:cover;`）

### 6. 改经历时间线

`id="experience"` 区块，一个 `.timeline-item` 是一条经历，按需增删。

### 7. 改底部数据

```html
<strong class="stat-num" data-target="28" data-suffix="+">0</strong>
```

- `data-target` 是滚动到的最终数字
- `data-suffix` 是数字后面的单位（`+`、`k+`、` 年`、` ☕` 等）

### 8. 换配色

打开 `style.css` 最上面的 `:root`：

```css
--accent: #6366f1;      /* 主色：靛蓝 */
--accent-2: #22d3ee;    /* 辅色：青色 */
```

改这两个值，全站的渐变、按钮、光晕都会跟着变。

---

## 四、已经内置的功能

- 🌗 深色 / 浅色主题切换，记忆用户选择（`localStorage`），首次访问跟随系统
- ⌨️ 首屏打字机效果，循环展示多个身份标签
- 📜 滚动时导航栏毛玻璃、顶部进度条、区块渐入动画
- 📊 技能条按滚动位置填充，数据数字滚动增长
- 🎯 导航高亮跟随当前区块
- 📱 完整响应式：桌面 / 平板 / 手机
- 📋 一键复制邮箱，带轻提示
- ⬆️ 悬浮返回顶部按钮
- ♿ 支持 `prefers-reduced-motion`（系统开启「减少动态效果」时自动降级）
- 🚫 零依赖、零构建，离线可用

---

## 五、发布到网上（可选）

这个站点是纯静态的，任何静态托管都能直接用：

| 平台 | 做法 |
| --- | --- |
| **GitHub Pages** | 新建仓库 → 上传这三个文件 → Settings → Pages → 选择分支根目录 |
| **Vercel / Netlify** | 新建项目 → 拖入整个 `personal-website` 文件夹 → 直接部署 |
| **Cloudflare Pages** | 连接仓库或直接上传，构建命令留空 |

上传时只需要 `index.html`、`style.css`、`main.js` 三个文件。

---

## 六、「倒霉的狗东西」彩蛋模块

页面里单独给「他」划了一块区域（导航里的「狗东西」，`<section id="dog">`）。

### 里有什么

| 元素 | 说明 |
| --- | --- |
| 鬼畜动图 | `assets/dog-meme.gif`，480×480、14 帧、无限循环，由真实照片二次创作 |
| 「本汪说」气泡 | 点「再骂一句」随机换一句网络段子 |
| 「给他一拳」 | 触发画面抖动 + 白闪 + 💥😵🐾 粒子，并换段子 |
| 今日挨骂次数 | 存在浏览器 `localStorage`（键名 `dog-hit-log`），按天自动清零 |
| 倒霉指数 | 每挨一次骂涨 5%，最高 100% |

### 怎么改段子

打开 `main.js`，找到：

```js
var DOG_QUOTES = [
  "狗东西，又在偷吃？",
  ...
];
```

直接增删字符串即可，「再骂一句」和「给他一拳」都会从这里随机取。

### 怎么换成别的照片重新生成动图

1. 把新照片存成 `assets/dog-source.jpg`（竖图效果最好，脸在画面上半部分）
2. 在项目目录执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\make-dog-gif.ps1
```

脚本会重新输出 `assets/dog-meme.gif`（并顺带生成正方形海报 `assets/dog.jpg`）。

### 动图是怎么做出来的（脚本原理）

`tools/make-dog-gif.ps1` 用 .NET GDI+ 逐帧绘制，不依赖 ffmpeg / ImageMagick：

- **取景**：裁到狗头与上半身，逐帧做 1.0× → 1.5× 推拉 + 旋转 + 位移抖动
- **滤镜**：反色、黑白、怀旧、红色调（ColorMatrix）
- **特效**：白闪、爆炸底纹、CRT 扫描线、水平故障切片
- **字幕**：微软雅黑加粗描边大字，自动测量宽度缩到单行
- **编码**：每帧先存成完整单帧 GIF，再手工拼成「每帧全幅、disposal=1、无透明色」的动画 GIF
  （GDI+ 自带的帧间差分会让浏览器出现横向残影，所以没有直接用它合成）

想调节奏，改脚本里的 `$frames` 数组：`zoom`（推拉）、`rot`（旋转）、`dx/dy`（抖动）、
`filter`（滤镜）、`flash`（白闪）、`glitch`（故障强度）、`delay`（该帧停留，单位 1/100 秒）。

> 注意：脚本含中文，必须保存为 **UTF-8 with BOM**，否则 Windows PowerShell 5.1 会按 GBK 读错。

---

## 七、上线部署

### A. 临时公网链接（当前在用，适合马上发给朋友看）

项目里已经带好了：

| 文件 | 作用 |
| --- | --- |
| `tools/serve.ps1` | 极简静态服务器（.NET，无需 Python/Node），默认 `127.0.0.1:8123` |
| `tools/start-server.cmd` | 启动服务器 |
| `tools/start-tunnel.cmd` | 用 serveo 开公网隧道（`ssh -R`，无需注册） |
| `tools/public-url.txt` | 最近一次的公开链接 |

重新开一次：

```powershell
# 1) 启动服务器
powershell -ExecutionPolicy Bypass -File .\tools\start-server.cmd
# 2) 启动隧道（另开窗口）
powershell -ExecutionPolicy Bypass -File .\tools\start-tunnel.cmd
```

然后看 `tools\tunnel.log` 里的 `https://xxxx.serveousercontent.com` 就是公开链接。

> ⚠️ 临时方案的三个限制（都实测过）：
> 1. 免费匿名隧道会先给访客一个 **Serveo 警告页**，需要点一次「Continue to Site」
> 2. 带宽很低（实测 20~35 KB/s），首屏约 6 秒，564 KB 的 GIF 要更久
> 3. 电脑关机/休眠、关掉窗口，链接就失效；每次重启域名会变

### B. 永久托管（推荐，手机随时可开）

整个站是纯静态的，把 `personal-website-deploy.zip`（或这三个文件 + `assets` 文件夹）传上去即可：

| 平台 | 步骤 | 链接形式 |
| --- | --- | --- |
| **GitHub Pages** | 新建 public 仓库 → 上传文件 → Settings → Pages → Source 选 `main` / 根目录 | `https://用户名.github.io/仓库名/` |
| **Gitee Pages** | 新建 public 仓库 → 上传 → 服务 → Gitee Pages → 启动（需实名） | `https://用户名.gitee.io/仓库名/` |
| **Netlify** | app.netlify.com/drop 直接拖入文件夹 | `https://xxx.netlify.app` |
| **Cloudflare Pages** | 直接上传目录 | `https://xxx.pages.dev` |

上传时 **`assets` 文件夹要一起传**，否则「倒霉的狗东西」没有图和动图。

### C. 体积说明

| 资源 | 大小 | 说明 |
| --- | --- | --- |
| `dog-meme.gif` | 564 KB | 10 帧 360×360；`tools/make-dog-gif.ps1` 里改 `$Size` 可调 |
| `dog.jpg` | 47 KB | 480×480 海报，GIF 没加载出来时用它 + CSS 动画兜底 |
| `index.html + style.css + main.js` | 约 85 KB | 无任何第三方依赖 |

---

## 八、常见问题

**改了没生效？**
浏览器缓存，按 `Ctrl + F5` 强制刷新。

**想加博客 / 多页面？**
可以再新建 `blog.html`，复制导航栏与页脚，链接改成 `blog.html` 即可；
或者告诉我，我可以帮你扩展成多页面 / 接入 Markdown 博客。

**想加一个真实的头像？**
把图片放进项目目录（例如 `avatar.jpg`），然后把首屏右侧的 `.code-card`
替换成 `<img src="avatar.jpg" class="avatar" alt="头像">`，我再帮你调样式也可以。

---

用 ❤️ 与代码手写而成。
