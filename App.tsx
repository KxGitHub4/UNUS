import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import {
  ServerConfig,
  SshSession,
  AppSettings,
  BaseTabId,
  TabItem,
} from './src/types';
import { BottomTabBar } from './src/components/BottomTabBar';
import { TabManagerModal } from './src/components/TabManagerModal';
import { ServerListScreen } from './src/screens/ServerListScreen';
import { StatusDashboardScreen } from './src/screens/StatusDashboardScreen';
import { SshTerminalScreen } from './src/screens/SshTerminalScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

// 预设样例服务器 (虚拟演示数据)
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

export default function App() {
  // 服务器管理状态
  const [servers, setServers] = useState<ServerConfig[]>(INITIAL_SERVERS);

  // 动态 SSH 会话列表 (每一个生成一个底部动态 Tab)
  const [sessions, setSessions] = useState<SshSession[]>([]);

  // 当前选中的 Tab ID ('servers' | 'status' | 'settings' | 'session_<id>')
  const [activeTabId, setActiveTabId] = useState<string>('servers');

  // 用户设置与底栏 Tab 自定义配置
  const [settings, setSettings] = useState<AppSettings>({
    enabledBaseTabs: ['servers', 'status', 'settings'],
    fontSize: 12,
    theme: 'dark',
    keepAliveSec: 30,
  });

  // Tab 自定义弹窗可见性 (长按设置触发)
  const [tabManagerVisible, setTabManagerVisible] = useState(false);

  // 动态计算底部 TabBar 列表
  const computeTabs = (): TabItem[] => {
    const list: TabItem[] = [];

    // 1. 基础 Tab: 服务器管理 (若已启用)
    if (settings.enabledBaseTabs.includes('servers')) {
      list.push({
        id: 'servers',
        type: 'base',
        baseTabId: 'servers',
        title: '服务器',
        iconName: 'server-outline',
      });
    }

    // 2. 基础 Tab: 当前状态 (若已启用)
    if (settings.enabledBaseTabs.includes('status')) {
      list.push({
        id: 'status',
        type: 'base',
        baseTabId: 'status',
        title: '状态',
        iconName: 'pulse-outline',
      });
    }

    // 3. 基础 Tab: 设置 (常驻保留)
    list.push({
      id: 'settings',
      type: 'base',
      baseTabId: 'settings',
      title: '设置',
      iconName: 'settings-outline',
    });

    // 4. 动态会话 Tab: 连接中的每一个 SSH 会话独占一个图标 Tab
    sessions.forEach((sess) => {
      list.push({
        id: `session_${sess.id}`,
        type: 'session',
        sessionId: sess.id,
        title: sess.server.name,
        iconName: 'terminal-outline',
        closable: true,
      });
    });

    return list;
  };

  // 发起服务器连接 -> 创建新的动态图标 Tab 并自动切换进入
  const handleConnectServer = (server: ServerConfig) => {
    const sessionId = `sess_${Date.now()}`;
    const newSession: SshSession = {
      id: sessionId,
      server,
      status: 'connecting',
      logs: [
        `[UNUS SSH Engine] Initializing session to ${server.username}@${server.host}:${server.port}...`,
        `[Handshake] Using ${server.authType === 'password' ? 'Password' : 'Ed25519 Key'} credential...`,
      ],
      connectedAt: Date.now(),
      latencyMs: Math.floor(Math.random() * 45) + 35,
    };

    // 追加新会话
    setSessions((prev) => [...prev, newSession]);

    // 立即激活并切换到新创建的会话 Tab
    setActiveTabId(`session_${sessionId}`);

    // 模拟连接建立完成
    setTimeout(() => {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== sessionId) return s;
          return {
            ...s,
            status: 'connected',
            logs: [
              ...s.logs,
              `[Success] Connected to ${server.name} (${server.host}).`,
              `Linux ${server.name.toLowerCase()} 6.12.88-amd64 #1 SMP PREEMPT_DYNAMIC`,
              `Last login: ${new Date().toLocaleString()} from UNUS Client`,
              `${server.username}@${server.name.toLowerCase()}:~$ `,
            ],
          };
        })
      );
    }, 700);
  };

  // 关闭并注销会话 Tab
  const handleCloseSession = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));

    // 若当前正在查看被关闭的 Tab，自动回退到第一个可用 Tab
    if (activeTabId === `session_${sessionId}`) {
      if (settings.enabledBaseTabs.includes('servers')) {
        setActiveTabId('servers');
      } else {
        setActiveTabId('settings');
      }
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
          return { ...sess, logs: [`Terminal cleared on ${sess.server.name}.`] };
        } else if (cmd === 'uptime') {
          updatedLogs.push(' 18:35:10 up 32 days, 3 users, load average: 0.12, 0.08, 0.05');
        } else if (cmd === 'free -m') {
          updatedLogs.push('               total        used        free      shared  buff/cache   available\nMem:            1982         432        1120          12         430        1510\nSwap:           1024           0        1024');
        } else if (cmd === 'whoami') {
          updatedLogs.push(sess.server.username);
        } else if (cmd.startsWith('ls')) {
          updatedLogs.push('drwxr-xr-x  5 root root  4096 Dec  2 00:00 .\ndrwxr-xr-x 22 root root  4096 Dec  1 12:00 ..\n-rw-r--r--  1 root root   220 Dec  1 12:00 .bashrc\ndrwxr-xr-x  3 root root  4096 Dec  2 10:00 app\n-rw-r--r--  1 root root  1024 Dec  2 11:30 config.yaml');
        } else if (cmd === 'df -h') {
          updatedLogs.push('Filesystem      Size  Used Avail Use% Mounted on\n/dev/vda1        40G   12G   26G  32% /\ntmpfs           992M     0  992M   0% /dev/shm');
        } else {
          updatedLogs.push(`[stdout]: Command '${cmd}' executed.`);
        }

        return {
          ...sess,
          logs: updatedLogs,
          lastCommand: cmd,
          latencyMs: Math.floor(Math.random() * 30) + 30,
        };
      })
    );
  };

  // 切换基础 Tab 开关
  const handleToggleBaseTab = (tabId: BaseTabId) => {
    if (tabId === 'settings') return; // 设置常驻不可关

    setSettings((prev) => {
      const exists = prev.enabledBaseTabs.includes(tabId);
      const nextTabs = exists
        ? prev.enabledBaseTabs.filter((t) => t !== tabId)
        : [...prev.enabledBaseTabs, tabId];

      // 若禁用了当前处于激活状态的 Tab，则切回 settings
      if (exists && activeTabId === tabId) {
        setActiveTabId('settings');
      }

      return {
        ...prev,
        enabledBaseTabs: nextTabs,
      };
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

  // 根据当前 activeTabId 渲染对应界面
  const renderCurrentScreen = () => {
    // 1. 若为动态会话 Tab ('session_<id>')
    if (activeTabId.startsWith('session_')) {
      const sessId = activeTabId.replace('session_', '');
      const activeSession = sessions.find((s) => s.id === sessId);
      if (activeSession) {
        return (
          <SshTerminalScreen
            session={activeSession}
            onSendCommand={handleSendCommand}
            onCloseSession={handleCloseSession}
          />
        );
      }
    }

    // 2. 基础 Tab: 服务器管理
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

    // 3. 基础 Tab: 当前状态
    if (activeTabId === 'status' && settings.enabledBaseTabs.includes('status')) {
      return (
        <StatusDashboardScreen
          sessions={sessions}
          servers={servers}
          onSelectSession={(sessId) => setActiveTabId(`session_${sessId}`)}
          onDisconnectSession={handleCloseSession}
          onNavigateToServers={() => setActiveTabId('servers')}
        />
      );
    }

    // 4. 基础 Tab: 设置 (常驻保留)
    return (
      <SettingsScreen
        settings={settings}
        onOpenTabManager={() => setTabManagerVisible(true)}
        onUpdateSettings={(part) => setSettings((p) => ({ ...p, ...part }))}
      />
    );
  };

  const currentTabs = computeTabs();

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        {/* 主内容工作区 */}
        <View style={styles.screenWrapper}>{renderCurrentScreen()}</View>

        {/* 底部功能与动态会话 TabBar */}
        <BottomTabBar
          tabs={currentTabs}
          activeTabId={activeTabId}
          onSelectTab={(tabId) => setActiveTabId(tabId)}
          onLongPressTab={() => setTabManagerVisible(true)}
          onCloseSessionTab={handleCloseSession}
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
