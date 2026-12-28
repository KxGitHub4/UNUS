import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import {
  ServerConfig,
  SshSession,
  AppSettings,
  BaseTabId,
  AppTabId,
} from './src/types';
import { BottomTabBar } from './src/components/BottomTabBar';
import { TabManagerModal } from './src/components/TabManagerModal';
import { ServerListScreen } from './src/screens/ServerListScreen';
import { StatusDashboardScreen } from './src/screens/StatusDashboardScreen';
import { SshTerminalScreen } from './src/screens/SshTerminalScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

// 预设通用演示服务器配置 (纯本地安全虚拟地址)
const INITIAL_SERVERS: ServerConfig[] = [
  {
    id: 'srv_demo_1',
    name: 'Demo Node 1',
    host: '192.168.1.100',
    port: 22,
    username: 'admin',
    authType: 'password',
    tagColor: '#34d399',
    createdAt: Date.now() - 86400000,
  },
  {
    id: 'srv_demo_2',
    name: 'Cloud Dev',
    host: '10.0.0.1',
    port: 22,
    username: 'developer',
    authType: 'privateKey',
    tagColor: '#38bdf8',
    createdAt: Date.now() - 172800000,
  },
];

function MainApp() {
  // 服务器管理列表
  const [servers, setServers] = useState<ServerConfig[]>(INITIAL_SERVERS);

  // 活跃 SSH 会话列表
  const [sessions, setSessions] = useState<SshSession[]>([]);

  // 当前主选中的会话 ID
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // 当前活跃的 Tab ('servers' | 'status' | 'settings' | 'terminal')
  const [activeTabId, setActiveTabId] = useState<AppTabId>('servers');

  // 记录上一次所处的 Tab，用于 Terminal 转化为返回按钮时精准返回
  const [previousTabId, setPreviousTabId] = useState<BaseTabId>('servers');

  // 用户设置与底栏自定义配置
  const [settings, setSettings] = useState<AppSettings>({
    enabledBaseTabs: ['servers', 'status', 'settings'],
    fontSize: 12,
    theme: 'dark',
    keepAliveSec: 30,
  });

  // Tab 管理浮层可见性
  const [tabManagerVisible, setTabManagerVisible] = useState(false);

  // 切换 Tab 处理 (如果是从非 terminal 切到其他 base tab，则更新 previousTabId)
  const handleSelectTab = (tabId: AppTabId) => {
    if (tabId !== 'terminal' && activeTabId !== 'terminal') {
      setPreviousTabId(activeTabId as BaseTabId);
    } else if (tabId === 'terminal' && activeTabId !== 'terminal') {
      setPreviousTabId(activeTabId as BaseTabId);
    }
    setActiveTabId(tabId);
  };

  // 从 Terminal 返回上一个 Tab
  const handleBackFromTerminal = () => {
    // 优先返回上一次的 Tab，若已被用户关闭则回退到当前首个可用 Tab
    if (settings.enabledBaseTabs.includes(previousTabId)) {
      setActiveTabId(previousTabId);
    } else if (settings.enabledBaseTabs.includes('servers')) {
      setActiveTabId('servers');
    } else {
      setActiveTabId('settings');
    }
  };

  // 发起连接 -> 开启 Session，底栏出现单个终端 Tab，并自动切换进入
  const handleConnectServer = (server: ServerConfig) => {
    // 记录来源页面
    if (activeTabId !== 'terminal') {
      setPreviousTabId(activeTabId as BaseTabId);
    }

    const sessionId = `sess_${Date.now()}`;
    const newSession: SshSession = {
      id: sessionId,
      server,
      status: 'connecting',
      logs: [
        `[UNUS SSH Engine] Initializing link to ${server.username}@${server.host}:${server.port}...`,
        `[Auth] Handshake with ${server.authType === 'password' ? 'Password' : 'Key'}...`,
      ],
      connectedAt: Date.now(),
      latencyMs: Math.floor(Math.random() * 35) + 25,
    };

    setSessions((prev) => [...prev, newSession]);
    setCurrentSessionId(sessionId);

    // 自动切换到底栏【唯一的终端 Tab】
    setActiveTabId('terminal');

    // 模拟连接成功
    setTimeout(() => {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== sessionId) return s;
          return {
            ...s,
            status: 'connected',
            logs: [
              ...s.logs,
              `[Success] Authenticated to ${server.name} (${server.host}).`,
              `Welcome to Linux node (x86_64)`,
              `Type 'help' or standard commands to interact.`,
              `${server.username}@${server.name.toLowerCase()}:~$ `,
            ],
          };
        })
      );
    }, 600);
  };

  // 关闭会话
  const handleCloseSession = (sessionId: string) => {
    const remaining = sessions.filter((s) => s.id !== sessionId);
    setSessions(remaining);

    if (remaining.length === 0) {
      setCurrentSessionId(null);
      // 若无活跃会话，自动退出终端页面并返回上一个 Tab
      handleBackFromTerminal();
    } else if (currentSessionId === sessionId) {
      setCurrentSessionId(remaining[0].id);
    }
  };

  // 发送执行 SSH 命令
  const handleSendCommand = (sessionId: string, cmd: string) => {
    setSessions((prev) =>
      prev.map((sess) => {
        if (sess.id !== sessionId) return sess;

        const updatedLogs = [
          ...sess.logs,
          `${sess.server.username}@${sess.server.name.toLowerCase()}:~$ ${cmd}`,
        ];

        if (cmd === 'clear') {
          return { ...sess, logs: [`Console cleared.`] };
        } else if (cmd === 'uptime') {
          updatedLogs.push(' 20:10:05 up 45 days, 2 users, load average: 0.08, 0.05, 0.01');
        } else if (cmd === 'free -m') {
          updatedLogs.push('               total        used        free      shared  buff/cache   available\nMem:            1982         380        1190          10         412        1560\nSwap:           1024           0        1024');
        } else if (cmd === 'whoami') {
          updatedLogs.push(sess.server.username);
        } else if (cmd.startsWith('ls')) {
          updatedLogs.push('drwxr-xr-x  4 root root 4096 Dec 27 00:00 .\ndrwxr-xr-x 22 root root 4096 Dec 25 12:00 ..\n-rw-r--r--  1 root root  220 Dec 25 12:00 .bashrc\ndrwxr-xr-x  2 root root 4096 Dec 27 10:00 app');
        } else if (cmd === 'df -h') {
          updatedLogs.push('Filesystem      Size  Used Avail Use% Mounted on\n/dev/vda1        40G   11G   27G  29% /\ntmpfs           992M     0  992M   0% /dev/shm');
        } else {
          updatedLogs.push(`[stdout]: Command '${cmd}' processed.`);
        }

        return {
          ...sess,
          logs: updatedLogs,
          lastCommand: cmd,
          latencyMs: Math.floor(Math.random() * 20) + 20,
        };
      })
    );
  };

  // 基础 Tab 开关
  const handleToggleBaseTab = (tabId: BaseTabId) => {
    if (tabId === 'settings') return;

    setSettings((prev) => {
      const exists = prev.enabledBaseTabs.includes(tabId);
      const nextTabs = exists
        ? prev.enabledBaseTabs.filter((t) => t !== tabId)
        : [...prev.enabledBaseTabs, tabId];

      if (exists && activeTabId === tabId) {
        setActiveTabId('settings');
      }

      return { ...prev, enabledBaseTabs: nextTabs };
    });
  };

  // 服务器增删改
  const handleSaveServer = (server: ServerConfig) => {
    setServers((prev) => {
      const idx = prev.findIndex((s) => s.id === server.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = server;
        return updated;
      }
      return [...prev, server];
    });
  };

  const handleDeleteServer = (serverId: string) => {
    setServers((prev) => prev.filter((s) => s.id !== serverId));
  };

  // 获取当前查看的终端会话对象
  const activeSession =
    sessions.find((s) => s.id === currentSessionId) || sessions[0] || null;

  const getPreviousTabLabel = (id: BaseTabId) => {
    switch (id) {
      case 'servers':
        return '服务器';
      case 'status':
        return '状态';
      case 'settings':
        return '设置';
      default:
        return '主页';
    }
  };

  // 渲染当前主体工作界面
  const renderScreen = () => {
    // 1. 终端界面 (当活跃 Tab 为 terminal 时)
    if (activeTabId === 'terminal' && activeSession) {
      return (
        <SshTerminalScreen
          session={activeSession}
          allSessions={sessions}
          previousTabLabel={getPreviousTabLabel(previousTabId)}
          onSwitchSession={(sid) => setCurrentSessionId(sid)}
          onSendCommand={handleSendCommand}
          onCloseSession={handleCloseSession}
          onGoBack={handleBackFromTerminal}
        />
      );
    }

    // 2. 服务器管理界面
    if (activeTabId === 'servers' && settings.enabledBaseTabs.includes('servers')) {
      return (
        <ServerListScreen
          servers={servers}
          onConnectServer={handleConnectServer}
          onSaveServer={handleSaveServer}
          onDeleteServer={handleDeleteServer}
        />
      );
    }

    // 3. 当前状态监控界面
    if (activeTabId === 'status' && settings.enabledBaseTabs.includes('status')) {
      return (
        <StatusDashboardScreen
          sessions={sessions}
          servers={servers}
          onSelectSession={(sid) => {
            setCurrentSessionId(sid);
            setPreviousTabId('status');
            setActiveTabId('terminal');
          }}
          onDisconnectSession={handleCloseSession}
          onNavigateToServers={() => {
            setActiveTabId('servers');
          }}
        />
      );
    }

    // 4. 设置界面 (常驻)
    return (
      <SettingsScreen
        settings={settings}
        onOpenTabManager={() => setTabManagerVisible(true)}
        onUpdateSettings={(p) => setSettings((prev) => ({ ...prev, ...p }))}
      />
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        {/* 内容工作区 */}
        <View style={styles.screenWrapper}>{renderScreen()}</View>

        {/* 
          底部导航栏:
          - 链接 terminal 时，只创建一个终端图标 Tab
          - 当切换到 terminal 图标时，Tab 转化为返回按钮，按返回时返回上次 Tab
        */}
        <BottomTabBar
          enabledBaseTabs={settings.enabledBaseTabs}
          activeTabId={activeTabId}
          previousTabId={previousTabId}
          activeSession={activeSession}
          sessions={sessions}
          onSelectTab={handleSelectTab}
          onBackFromTerminal={handleBackFromTerminal}
          onLongPressSettings={() => setTabManagerVisible(true)}
          onSwitchSession={(sid) => setCurrentSessionId(sid)}
        />

        {/* 长按设置弹出的 Tab 自定义管理浮层 */}
        <TabManagerModal
          visible={tabManagerVisible}
          enabledTabs={settings.enabledBaseTabs}
          onToggleTab={handleToggleBaseTab}
          onClose={() => setTabManagerVisible(false)}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#020617',
  },
  container: {
    flex: 1,
  },
  screenWrapper: {
    flex: 1,
  },
});
