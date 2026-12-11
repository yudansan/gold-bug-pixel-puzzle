# 开发与部署计划（PLAN）

## 里程碑规划

### M1：工程初始化与文档规范（已完成）
- [x] 创建 GitHub 仓库 `yudansan/gold-bug-pixel-puzzle`
- [x] 初始化 Vite + TypeScript 工程与基础配置
- [x] 编写项目概述（`README.md`）、设计规范（`docs/SPEC.md`）与开发计划（`docs/PLAN.md`）

### M2：第一版可玩 Demo（MVP）——已完成
- [x] 实现统一状态机与 `localStorage` 自动存档/重置（`src/state.ts`）
- [x] 实现 Web Audio 复古像素音效合成器（`src/audio.ts`）
- [x] 实现 `320 × 180` 像素画布渲染引擎与像素图标绘制（`src/pixel.ts`）
- [x] 实现全部 4 个核心场景及交互机关（`src/scenes.ts`）：
  - [x] 场景 1：海滩拾甲虫与羊皮纸、木屋拾绳、壁炉受热显影
  - [x] 场景 2：羊皮纸特写查看、墙上符号木牌、三转盘密码箱开锁
  - [x] 场景 3：主教峭壁架设望远镜、离散扫描视图与骷髅树锁定
  - [x] 场景 4：道具合成（绳 + 甲虫）、骷髅双眼特写、空坑纠错与挖出宝箱通关
- [x] 实现极简界面（底部 6 格道具栏、右上角提示/静音/重置、场景切换导航、短气泡提示）
- [x] 通过 `npm run build` 类型与构建校验，推送至 GitHub

### M3：视觉氛围精修与体验打磨（后续迭代）
- [ ] 根据试玩反馈优化场景像素细节、光影粒子（海浪、壁炉火星、萤火虫）与移动端触屏体验
- [ ] 补充过场淡入淡出与通关统计面板（耗时 / 使用提示次数）

### M4：云服务器生产部署
- [ ] 在用户云服务器配置 Nginx 静态托管（或 Docker Compose）
- [ ] 配置静态资源缓存策略、Gzip 压缩与 HTTPS（如绑定域名）
- [ ] 线上桌面端与移动端全流程通关验收

---

## 第一版 Demo 验收清单

1. **完整可通关**：从海滩拾甲虫到挖出宝箱，4 个场景无缝衔接，无任何卡关或逻辑死锁。
2. **极简文本达标**：无长段对话，所有气泡均不超过 15 字，靠画面线索和两级提示即可独立通关。
3. **像素画质清晰**：`320 × 180` 画面缩放边缘锐利不模糊，适配 16:9 桌面窗口与手机竖/横屏。
4. **存档有效**：任意节点刷新浏览器后可恢复当前场景、道具与机关状态；点击重置可干净重开。
5. **静态构建通过**：`npm run build` 零报错生成 `dist/` 目录，可随时上传 Nginx 上线。

---

## 云服务器 Nginx 部署参考配置

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/gold-bug-pixel-puzzle;
    index index.html;

    gzip on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;

    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location / {
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache";
    }
}
```
