# UNUS SSH Client 完整技术架构设计规范文档

> **版本**: v1.1.0  
> **技术栈**: React Native 0.88 + TypeScript 6.0 + Expo SDK 58 (React 19)  
> **核心定位**: 专为移动端设计的轻量、响应式并发 SSH 客户端与交互式控制台工具。

---

## 一、 系统架构与交互设计哲学

UNUS 针对移动端屏幕紧凑、多任务切换繁琐的特点，确立了以**「底栏状态流转」**和**「全机型屏幕比例自适应」**为核心的设计哲学：

```
                      +-----------------------------+
                      |   服务器管理 (ServerList)    |
                      +--------------+--------------+
                                     |
                         [点击连接 / 发起会话]
                                     v
                 +---------------------------------------+
                 |   底部 TabBar 动态挂载单一终端 Tab    |
                 |      (Terminal Icon Tab, 单例化)      |
                 +-------------------+-------------------+
                                     |
                       [切换进入 / 点击终端 Tab]
                                     v
     +---------------------------------------------------------------+
     |                   SSH 终端窗口 (SshTerminal)                   |
     |                                                               |
     |  1. 底栏终端 Tab 自动转化为【返回按钮】(显示当前目标主机名)   |
     |  2. 顶部导航栏同步提供【返回上页】动作                          |
     |  3. 多会话并发时，顶部挂载横向会话切换胶囊 (Session Switcher) |
     +-------------------------------+-------------------------------+
                                     |
                          [点击【返回】按钮]
                                     v
                 +---------------------------------------+
                 |        精准恢复至上次所处的 Tab        |
                 |      (previousTabId: servers/status)  |
                 |         (SSH 后台保活不中断)          |
                 +---------------------------------------+
```

### 1.1 单一终端 Tab 动态挂载机制 (Single Dedicated Terminal Tab)
- **避免 Tab 泛滥**：传统多标签在小屏幕上若为每个连接都生成 Tab 会导致挤压变形或溢出。UNUS 采用单例化终端 Tab 设计——只要有至少一个活跃 SSH 会话，底栏即挂载一个精致的终端图标 Tab。
- **并发多会话切换**：若存在多个同时连接的服务器，终端顶部提供轻量横向滚动胶囊 (`multiSessionBar`)，支持一键切换当前观察的会话流，底栏则保持整洁统一。

### 1.2 Tab 转化为返回按钮的状态流转 (Tab Transformation into Back Navigation)
- **非终端视角**：用户在「服务器管理」、「当前状态」或「设置」浏览时，底栏终端 Tab 呈现为带有运行呼吸灯的终端图标。
- **终端视角 (Active)**：当用户切入终端交互时，该 Tab 立即就地变形为**【返回上页按钮】**，并呈现当前所连主机简标（如 `● Demo Node 1`）。
- **精准返回栈恢复**：系统通过 `previousTabId` 状态栈实时记忆跳转前的页面。点击变形后的返回按钮，即可顺畅返回上级列表，同时 SSH 隧道在后台平稳运行不中断。

### 1.3 底栏长按自定义增减功能
- **锚点设计**：「设置」Tab 设为系统常驻锚点（不可被隐藏），防止用户误操作丢失全局入口。
- **长按触发**：在底栏长按设置图标（350ms 触觉响应），即可呼出 `TabManagerModal`，支持用户按需实时开启或隐藏「服务器管理」与「当前状态」底栏选项。

---

## 二、 移动端全屏幕比例自适应引擎 (Responsive Layout Engine)

针对不同厂商手机屏幕宽高比差异巨大（从早期 16:9、主流 19.5:9 到超长 21:9 异形屏、挖孔/水滴/药丸灵动岛、以及底部全面屏手势横条），UNUS 实现了全链路响应式适配系统。

### 2.1 比例判定与核心 Hook (`src/hooks/useResponsive.ts`)
通过 `useWindowDimensions` 与 `react-native-safe-area-context` 的 `useSafeAreaInsets`，动态派生视口几何特征：

```typescript
export interface ResponsiveInfo {
  width: number;
  height: number;
  aspectRatio: number;      // 屏幕高宽比 (height / width)
  isLandscape: boolean;     // 横屏模式
  isSmallScreen: boolean;   // height < 700 (紧凑型手机)
  isTallScreen: boolean;    // aspectRatio > 2.05 (超长带鱼屏)
  insets: EdgeInsets;       // 顶部刘海、底部手势条避让尺寸
  tabBarHeight: number;     // 动态推导的底栏安全高度
  fontSizeScale: number;    // 根据 DPI/宽度自适应文本比例
}
```

### 2.2 多层级安全避让策略
1. **顶层容器安全区**：在根组件使用 `<SafeAreaProvider>` 并在 `App.tsx` 内使用 `<SafeAreaView edges={['top', 'left', 'right']}>`，确保顶部状态栏、摄像头挖孔不与应用 Header 发生视觉冲突。
2. **底部手势条避让**：底栏 `BottomTabBar` 严格采用 `paddingBottom: Math.max(insets.bottom, isSmallScreen ? 6 : 10)`，无论用户开启传统三键虚拟导航还是手势滑条，文字与按钮均不被裁切。
3. **软键盘防遮挡边界**：针对终端输入条，使用 `<KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>` 配合动态高度计算，确保弹出虚拟键盘时，常用快捷键栏（`ls`, `uptime`, `whoami`）和命令输入框始终精准悬浮在软键盘正上方。
4. **控制台日志自适应滚动**：终端输出容器基于 Flex 弹性约束，无论屏幕长短均填满可视可用高度，并集成自动探底机制（`scrollToEnd`），新日志进入时平滑定位。

---

## 三、 模块划分与源码目录结构

```text
UNUS/
├── App.tsx                          # 全局状态控制器、Tab 路由分配、安全区 Provider
├── app.json                         # Expo SDK 58 配置与 Android 包名 (com.kx.unus)
├── package.json                     # 依赖项 (@expo/vector-icons, safe-area-context 等)
├── tsconfig.json                    # 严格模式 TypeScript 编译配置
├── docs/
│   └── TECHNICAL_SPEC.md            # 完整系统技术架构设计规范 (本文档)
└── src/
    ├── types/
    │   └── index.ts                 # 领域模型 (ServerConfig, SshSession, AppTabId)
    ├── hooks/
    │   └── useResponsive.ts         # 屏幕比例检测与安全区域自适应计算引擎
    ├── components/
    │   ├── BottomTabBar.tsx         # 核心底栏: 单终端 Tab 挂载、长按触发与返回变形
    │   └── TabManagerModal.tsx      # Tab 增减管理自定义弹窗 (长按设置呼出)
    └── screens/
        ├── ServerListScreen.tsx     # 服务器管理: 主机增删改查、认证配置、连接发起
        ├── StatusDashboardScreen.tsx# 当前状态: 资源总览、并发会话、平均延迟、一键跳转
        ├── SshTerminalScreen.tsx    # 终端控制台: 快捷按键、日志回显、多会话切换胶囊
        └── SettingsScreen.tsx       # 设置中心: TabBar 自定义入口、终端首选项
```

---

## 四、 核心接口与状态数据模型

### 4.1 服务器配置 (`ServerConfig`)
```typescript
export interface ServerConfig {
  id: string;             // 唯一主机标识符 (如 srv_172800000)
  name: string;           // 用户友好的显示别名 (如 "Cloud Dev")
  host: string;           // 域名或 IPv4/IPv6 地址
  port: number;           // 目标端口 (默认 22)
  username: string;       // SSH 登录账户名 (默认 root)
  authType: 'password' | 'privateKey';
  password?: string;      // 密码登录凭据
  privateKey?: string;    // PEM 格式 OpenSSH 私钥
  tagColor?: string;      // 视觉主题标识色
  createdAt: number;      // 创建时间戳
}
```

### 4.2 运行时 SSH 会话 (`SshSession`)
```typescript
export interface SshSession {
  id: string;             // 独立会话 ID (sess_...)
  server: ServerConfig;   // 关联的主机配置引用
  status: 'connecting' | 'connected' | 'error' | 'disconnected';
  logs: string[];         // 终端输出流缓冲区 (按行记录)
  connectedAt: number;    // 连接建立时刻
  latencyMs: number;      // 实时心跳往返延迟
  lastCommand?: string;   // 最近执行的历史命令
}
```

### 4.3 路由状态栈 (`AppTabId` & `previousTabId`)
- `activeTabId`: `'servers' | 'status' | 'settings' | 'terminal'`
- `previousTabId`: 记录最后一次非 terminal 的基础页面，供变形返回按钮消费。

---

## 五、 构建打包与发布自动化 (CI/CD)

项目在 `.github/workflows/build-android.yml` 中建立了全自动化的云端 Release 构建流：

1. **环境初始化**：使用 Ubuntu Runner 原生自带的 Android SDK、Java 17 (Temurin) 及 Node.js 20。
2. **原生工程生成**：通过 `npx expo prebuild --platform android --clean` 自动产出完全吻合本地硬件架构的 Android 工程代码。
3. **独立离线打包 (Standalone)**：
   - 执行 `./gradlew assembleRelease --no-daemon`。
   - 完整编译 React Native Hermes 离线 JS Bytecode Bundle，将所有界面资源打入 APK assets。
   - 挂载标准 Debug Keystore 签名，允许在任何安卓真机脱机环境下直接安装运行，免除应用商店证书限制。
4. **GitHub Releases 自动挂载**：
   - 每次推送到 `master` 时，自动生成版本号 Tag（如 `v1.0.0-build.N`）。
   - 将打包好的 `dist/unus.apk` 直接上传到 GitHub Releases 供用户下载使用。
