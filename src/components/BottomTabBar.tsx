import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BaseTabId, AppTabId, SshSession } from '../types';
import { useResponsive } from '../hooks/useResponsive';

interface Props {
  enabledBaseTabs: BaseTabId[];
  activeTabId: AppTabId;
  previousTabId: BaseTabId;
  activeSession: SshSession | null;
  sessions: SshSession[];
  onSelectTab: (tabId: AppTabId) => void;
  onBackFromTerminal: () => void;
  onLongPressSettings: () => void;
  onSwitchSession?: (sessionId: string) => void;
}

export const BottomTabBar: React.FC<Props> = ({
  enabledBaseTabs,
  activeTabId,
  previousTabId,
  activeSession,
  sessions,
  onSelectTab,
  onBackFromTerminal,
  onLongPressSettings,
  onSwitchSession,
}) => {
  const { insets, isSmallScreen } = useResponsive();
  const isTerminalActive = activeTabId === 'terminal';
  const hasConnectedShells = sessions.length > 0;

  const getPreviousTabLabel = (id: BaseTabId) => {
    switch (id) {
      case 'servers':
        return '服务器';
      case 'status':
        return '状态';
      case 'settings':
        return '设置';
      default:
        return '返回';
    }
  };

  const safeBottom = Math.max(insets.bottom, isSmallScreen ? 6 : 10);

  // -------------------------------------------------------------
  // 模式 2: 当在 terminal 时，整个导航栏变为【开启的连接 shell】+【返回按钮】
  // -------------------------------------------------------------
  if (isTerminalActive) {
    return (
      <View style={[styles.terminalBarContainer, { paddingBottom: safeBottom }]}>
        {/* 返回按钮 (由原 terminal 图标转化而来) */}
        <TouchableOpacity
          style={styles.backButtonPill}
          onPress={onBackFromTerminal}
          activeOpacity={0.7}
        >
          <View style={styles.backIconCircle}>
            <Ionicons name="arrow-back" size={16} color="#00f0ff" />
          </View>
          <View style={styles.backLabelCol}>
            <Text style={styles.backMainText}>返回{getPreviousTabLabel(previousTabId)}</Text>
            <Text style={styles.backSubText}>退出终端视图</Text>
          </View>
        </TouchableOpacity>

        {/* 导航栏主体展示当前开启的连接 shell */}
        {activeSession ? (
          <TouchableOpacity
            style={styles.shellStatusCard}
            activeOpacity={0.8}
            onPress={() => {
              // 多会话时循环切换
              if (sessions.length > 1 && onSwitchSession) {
                const currentIdx = sessions.findIndex((s) => s.id === activeSession.id);
                const nextIdx = (currentIdx + 1) % sessions.length;
                onSwitchSession(sessions[nextIdx].id);
              }
            }}
          >
            <View style={styles.shellHeaderRow}>
              <View style={styles.pulseDotWrapper}>
                <View style={styles.pulseDot} />
                <View style={styles.pulseDotGlow} />
              </View>
              <Text style={styles.shellNameText} numberOfLines={1}>
                {activeSession.server.name}
              </Text>
              {sessions.length > 1 && (
                <View style={styles.multiTagBadge}>
                  <Text style={styles.multiTagText}>{sessions.length}个Shell</Text>
                </View>
              )}
            </View>

            <View style={styles.shellMetaRow}>
              <Text style={styles.shellHostText} numberOfLines={1}>
                {activeSession.server.username}@{activeSession.server.host}:{activeSession.server.port}
              </Text>
              <Text style={styles.shellLatencyText}>{activeSession.latencyMs}ms</Text>
            </View>
          </TouchableOpacity>
        ) : (
          <View style={styles.shellStatusCard}>
            <Text style={styles.shellHostText}>无活跃会话</Text>
          </View>
        )}
      </View>
    );
  }

  // -------------------------------------------------------------
  // 模式 1: 常规导航栏
  // - 没有连接 shell 时: 不显示 terminal 图标
  // - 连接后: 显示 terminal 图标
  // -------------------------------------------------------------
  return (
    <View style={[styles.defaultBarContainer, { paddingBottom: safeBottom }]}>
      {/* 基础 Tab: 服务器管理 */}
      {enabledBaseTabs.includes('servers') && (
        <TouchableOpacity
          style={[styles.tabItem, activeTabId === 'servers' && styles.tabItemActive]}
          onPress={() => onSelectTab('servers')}
          activeOpacity={0.7}
        >
          <View style={[styles.iconBox, activeTabId === 'servers' && styles.iconBoxActive]}>
            <Ionicons
              name={activeTabId === 'servers' ? 'server' : 'server-outline'}
              size={19}
              color={activeTabId === 'servers' ? '#00f0ff' : '#64748b'}
            />
          </View>
          <Text style={[styles.tabText, activeTabId === 'servers' && styles.tabTextActive]}>
            服务器
          </Text>
        </TouchableOpacity>
      )}

      {/* 基础 Tab: 当前状态 */}
      {enabledBaseTabs.includes('status') && (
        <TouchableOpacity
          style={[styles.tabItem, activeTabId === 'status' && styles.tabItemActive]}
          onPress={() => onSelectTab('status')}
          activeOpacity={0.7}
        >
          <View style={[styles.iconBox, activeTabId === 'status' && styles.iconBoxActive]}>
            <Ionicons
              name={activeTabId === 'status' ? 'pulse' : 'pulse-outline'}
              size={19}
              color={activeTabId === 'status' ? '#10b981' : '#64748b'}
            />
          </View>
          <Text style={[styles.tabText, activeTabId === 'status' && styles.tabTextActive]}>
            状态
          </Text>
        </TouchableOpacity>
      )}

      {/* 基础 Tab: 设置 (常驻锚点，长按触发增减 Tab) */}
      <TouchableOpacity
        style={[styles.tabItem, activeTabId === 'settings' && styles.tabItemActive]}
        onPress={() => onSelectTab('settings')}
        onLongPress={onLongPressSettings}
        delayLongPress={350}
        activeOpacity={0.7}
      >
        <View style={[styles.iconBox, activeTabId === 'settings' && styles.iconBoxActive]}>
          <Ionicons
            name={activeTabId === 'settings' ? 'settings' : 'settings-outline'}
            size={19}
            color={activeTabId === 'settings' ? '#fbbf24' : '#64748b'}
          />
        </View>
        <Text style={[styles.tabText, activeTabId === 'settings' && styles.tabTextActive]}>
          设置
        </Text>
      </TouchableOpacity>

      {/* 
        核心规则: 没有连接 shell 时，完全不显示 terminal 图标！
        只有存在已连接的 shell (hasConnectedShells) 时，才显示终端图标！
      */}
      {hasConnectedShells && (
        <TouchableOpacity
          style={[styles.tabItem, styles.terminalPillTab]}
          onPress={() => onSelectTab('terminal')}
          activeOpacity={0.7}
        >
          <View style={styles.terminalIconBox}>
            <Ionicons name="terminal" size={20} color="#05ffa1" />
            <View style={styles.onlineBadge}>
              <View style={styles.onlineDot} />
            </View>
          </View>
          <Text style={styles.terminalTabText}>
            终端 ({sessions.length})
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // 常规底栏容器
  defaultBarContainer: {
    flexDirection: 'row',
    backgroundColor: '#0a0c14',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    paddingTop: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    marginHorizontal: 4,
    borderRadius: 10,
  },
  tabItemActive: {
    backgroundColor: 'rgba(0, 240, 255, 0.06)',
  },
  iconBox: {
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: {},
  tabText: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 3,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  tabTextActive: {
    color: '#f8fafc',
    fontWeight: '700',
  },
  terminalPillTab: {
    backgroundColor: 'rgba(5, 255, 161, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(5, 255, 161, 0.25)',
    borderRadius: 12,
  },
  terminalIconBox: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineBadge: {
    position: 'absolute',
    top: -3,
    right: -5,
    backgroundColor: '#0a0c14',
    padding: 1.5,
    borderRadius: 5,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#05ffa1',
  },
  terminalTabText: {
    fontSize: 10,
    color: '#05ffa1',
    marginTop: 2,
    fontWeight: '700',
  },

  // Terminal 激活模式下的转化底栏
  terminalBarContainer: {
    flexDirection: 'row',
    backgroundColor: '#07090f',
    borderTopWidth: 1,
    borderTopColor: '#00f0ff33',
    paddingTop: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 10,
  },
  backButtonPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 240, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.35)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 8,
  },
  backIconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 240, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backLabelCol: {
    justifyContent: 'center',
  },
  backMainText: {
    color: '#00f0ff',
    fontSize: 12,
    fontWeight: '700',
  },
  backSubText: {
    color: '#94a3b8',
    fontSize: 9,
    marginTop: 1,
  },
  shellStatusCard: {
    flex: 1,
    backgroundColor: '#101422',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    justifyContent: 'center',
  },
  shellHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pulseDotWrapper: {
    position: 'relative',
    width: 8,
    height: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#05ffa1',
  },
  pulseDotGlow: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(5, 255, 161, 0.3)',
  },
  shellNameText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  multiTagBadge: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  multiTagText: {
    color: '#38bdf8',
    fontSize: 9,
    fontWeight: '600',
  },
  shellMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  shellHostText: {
    color: '#64748b',
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    flex: 1,
  },
  shellLatencyText: {
    color: '#05ffa1',
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '600',
    marginLeft: 6,
  },
});
