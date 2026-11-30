# Family Chess Tutor

面向家庭的国际象棋教学 App（当前阶段：人机对战，本地 Stockfish 引擎）。

## 技术栈
React 18 + TypeScript + Vite + chess.js + react-chessboard + stockfish.js (WASM) + IndexedDB（基座）

## 路线图（对应需求分析）
1. ✅ 基本基盘功能 —— 棋盘与规则
2. ✅ 人机对战 —— 本地 Stockfish 引擎（WASM，浏览器内运行，无需后端）
3. ⬜ 基于棋谱/策略练习的人机对战
4. ⬜ 双人对战（已实现同屏双人，独立 AI 双人对战待后续）
5. ⬜ 人机对战观战
6. ⬜ 策略对战 → 个人进度管理（IndexedDB）

## 功能特性
- 首页：模式选择（双人 / 人机执白 / 人机执黑）+ 难度选择 + 开始对局
- 棋盘页：退出按钮返回首页
- 三种模式：双人对战 / 人机·你执白 / 人机·你执黑
- 五档难度：入门 / 简单 / 中等 / 困难 / 大师（Stockfish Skill Level 0~20）
- 交互棋盘：拖拽 + 点选走子、合法着法高亮
- 规则判定：轮次、将军、将杀、逼和、和棋
- 将杀特效：全屏覆盖 + 彩带飘落 + 胜利卡片（再来一局 / 返回首页）
- SAN 着法记录、悔棋（人机模式回退 2 步）、翻转棋盘
- AI 思考状态提示

## 目录结构
```
family-chess-tutor/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── server.cjs              # HTTPS 静态服务器（部署用）
├── public/
│   ├── stockfish.wasm.js   # Stockfish WASM worker 脚本
│   └── stockfish.wasm      # Stockfish WASM 二进制
├── deploy/
│   ├── cert.pem / key.pem  # 自签证书
│   └── server.log
├── dist/                   # 构建产物
└── src/
    ├── main.tsx
    ├── App.tsx             # 模式/AI 回合/悔棋逻辑
    ├── index.css
    ├── hooks/
    │   ├── useChessGame.ts  # 棋局状态核心（重放克隆保留历史）
    │   └── useStockfish.ts  # 引擎生命周期/思考状态
    ├── components/
    │   ├── GameBoard.tsx    # 交互棋盘
    │   ├── GameStatus.tsx   # 轮次/将军/将杀/和棋/AI思考
    │   ├── MoveHistory.tsx  # SAN 着法记录
    │   ├── ModeSelector.tsx # 模式与难度
    │   └── ControlBar.tsx   # 新对局/悔棋/翻转
    └── lib/
        ├── stockfish.ts     # UCI 协议封装
        └── db.ts            # IndexedDB 封装（后续进度管理）
```

## 开发与构建（Windows / Linux 通用）
```bash
npm install
npm run dev       # 开发服务器 http://localhost:5173
npm run build     # 生产构建到 dist/
```

## 部署（本节点 HTTPS）
```bash
# 启动（443 + 80 跳转）
node server.cjs 443

# 后台常驻
nohup node server.cjs 443 > deploy/server.log 2>&1 &

# 重新生成证书（如需）
openssl req -x509 -newkey rsa:2048 -keyout deploy/key.pem -out deploy/cert.pem \
  -days 825 -nodes -subj "/CN=Family Chess Tutor" \
  -addext "subjectAltName=IP:192.168.0.30,IP:80.158.49.41,IP:127.0.0.1,DNS:localhost"
```

## 访问地址
- 内网：`https://192.168.0.30/`
- 公网：`https://80.158.49.41/`（需路由器 80/443 端口转发到本机）

## 关于证书
当前为**自签证书**，浏览器/iOS 会提示「不安全」。
- 临时用：浏览器点「高级 → 继续前往」即可访问。
- 信任它：把 `deploy/cert.pem` 安装到设备（iOS 设置 → 通用 → VPN 与设备管理）。
- 彻底解决：有域名后换 Let's Encrypt 正式证书（浏览器自动信任）。
