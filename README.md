# 顶点公社 VERTEX COMMUNE

红色 + 紫色主题的单页品牌站。纯 **HTML / CSS / JavaScript**，零依赖、零构建，可直接放到 **GitHub Pages**。

## 直接发布到 GitHub Pages

1. 在 GitHub 新建一个空仓库（例如 `vertex-commune`）。
2. 把本文件夹里的全部内容上传到仓库**根目录**，确保 `index.html` 在根目录，而不是在子文件夹里。
3. 打开仓库的 **Settings → Pages**。
4. 在 **Build and deployment** 中：
   - Source 选择 **Deploy from a branch**
   - Branch 选择 **main**，目录选择 **/ (root)**
   - 点击 **Save**
5. 等待 1–2 分钟，访问：

   `https://<你的用户名>.github.io/<仓库名>/`

不需要 Node.js、不需要 npm、不需要任何构建命令。

## 本地预览

直接双击 `index.html` 即可。也可以用任意静态文件服务器，例如：

```bash
python -m http.server 8080
```

然后打开 <http://localhost:8080>。

## 文件结构

```text
vertex-commune/
├── index.html                    # 页面内容
├── .nojekyll                     # 跳过 Jekyll，GitHub Pages 静态托管更稳定
├── FONTS.md                      # 字体与商用授权说明
├── assets/
│   ├── brand/vertex-mark.svg     # 品牌菱形图标（SVG）
│   ├── css/style.css             # 全部样式与响应式
│   ├── js/main.js                # 导航、滚动动效、菜单等交互
│   └── favicon.svg               # 站点图标
└── README.md
```

## 品牌与字体

- 品牌图标按提供的菱形标志重绘为透明 SVG，用在页头、页脚、首屏轨道和 favicon 中。
- 中文使用 **思源宋体 / 思源黑体（Noto Serif SC / Noto Sans SC）**，英文标识使用 **Cormorant Garamond**，三者均为 **SIL OFL 1.1**，可免费商用。
- 详细授权与来源见 [FONTS.md](FONTS.md)。

## 建议替换的内容

- 邮箱：`hello@vertexcommune.studio`（当前为示例邮箱）
- 成员数、城市数、活动数等统计数字
- 活动日期与地点
- 合作伙伴名称与角色
- 页脚社交链接目前指向页内锚点，可替换为真实账号

品牌名「顶点公社 / VERTEX COMMUNE」、红紫配色和版式都可以按需要继续调整。
