import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BaseTabId, AppTabId, SshSession } from '../types';
import { useResponsive } from '../hooks/useResponsive';

interface Props {
  enabledBaseTabs: BaseTabId[];
  activeTabId: AppTabId;
  previousTabId: BaseTabId;
  activeSession: SshSession | null;
  sessionsCount: number;
  onSelectTab: (tabId: AppTabId) => void;
  onBackFromTerminal: () => void;
  onLongPressSettings: () => void;
}

export const BottomTabBar: React.FC<Props> = ({
  enabledBaseTabs,
  activeTabId,
  previousTabId,
  activeSession,
  sessionsCount,
  onSelectTab,
  onBackFromTerminal,
  onLongPressSettings,
}) => {
  const { insets, isSmallScreen } = useResponsive();
  const isTerminalActive = activeTabId === 'terminal';

  // 获取上一次 Tab 的名称用于友好提示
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

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: Math.max(insets.bottom, isSmallScreen ? 6 : 10),
        },
      ]}
    >
      {/* 基础 Tab: 服务器管理 */}
      {enabledBaseTabs.includes('servers') && (
        <TouchableOpacity
          style={[styles.tabButton, activeTabId === 'servers' && styles.tabButtonActive]}
          onPress={() => onSelectTab('servers')}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTabId === 'servers' ? 'server' : 'server-outline'}
            size={isSmallScreen ? 18 : 20}
            color={activeTabId === 'servers' ? '#38bdf8' : '#94a3b8'}
          />
          <Text
            style={[styles.tabLabel, activeTabId === 'servers' && styles.tabLabelActive]}
            numberOfLines={1}
          >
            服务器
          </Text>
        </TouchableOpacity>
      )}

      {/* 基础 Tab: 当前状态 */}
      {enabledBaseTabs.includes('status') && (
        <TouchableOpacity
          style={[styles.tabButton, activeTabId === 'status' && styles.tabButtonActive]}
          onPress={() => onSelectTab('status')}
          activeOpacity={0.7}
        >
          <Ionicons
            name={activeTabId === 'status' ? 'pulse' : 'pulse-outline'}
            size={isSmallScreen ? 18 : 20}
            color={activeTabId === 'status' ? '#34d399' : '#94a3b8'}
          />
          <Text
            style={[styles.tabLabel, activeTabId === 'status' && styles.tabLabelActive]}
            numberOfLines={1}
          >
            状态
          </Text>
        </TouchableOpacity>
      )}

      {/* 基础 Tab: 设置 (常驻，长按增减其他 Tab) */}
      <TouchableOpacity
        style={[styles.tabButton, activeTabId === 'settings' && styles.tabButtonActive]}
        onPress={() => onSelectTab('settings')}
        onLongPress={onLongPressSettings}
        delayLongPress={350}
        activeOpacity={0.7}
      >
        <Ionicons
          name={activeTabId === 'settings' ? 'settings' : 'settings-outline'}
          size={isSmallScreen ? 18 : 20}
          color={activeTabId === 'settings' ? '#fbbf24' : '#94a3b8'}
        />
        <Text
          style={[styles.tabLabel, activeTabId === 'settings' && styles.tabLabelActive]}
          numberOfLines={1}
        >
          设置
        </Text>
      </TouchableOpacity>

      {/* 
        核心亮点需求实现:
        1. 只要存在活跃连接，底栏【只创建这一个终端图标 Tab】
        2. 当切换到该终端图标 Tab 时：Tab 实时显示连接的 Terminal，并转化为【返回按钮】
        3. 点击该返回按钮时，返回上次的 Tab！
      */}
      {sessionsCount > 0 && (
        <TouchableOpacity
          style={[
            styles.tabButton,
            styles.terminalTabButton,
            isTerminalActive && styles.terminalTabButtonActive,
          ]}
          onPress={() => {
            if (isTerminalActive) {
              onBackFromTerminal();
            } else {
              onSelectTab('terminal');
            }
          }}
          activeOpacity={0.7}
        >
          {isTerminalActive ? (
            // 处于终端中 -> 转化为【返回按钮】并显示当前链接的 terminal
            <View style={styles.backTransformWrapper}>
              <View style={styles.backIconRow}>
                <Ionicons name="arrow-back-circle" size={isSmallScreen ? 20 : 22} color="#38bdf8" />
                <Text style={styles.backButtonText} numberOfLines={1}>
                  返回{getPreviousTabLabel(previousTabId)}
                </Text>
              </View>
              <Text style={styles.terminalConnectedTag} numberOfLines={1}>
                ● {activeSession ? activeSession.server.name : 'SSH 连接'}
              </Text>
            </View>
          ) : (
            // 未处于终端 -> 仅显示为一个终端图标 Tab，带有绿点与数量标识
            <View style={styles.terminalIconWrapper}>
              <View style={styles.iconBadgeBox}>
                <Ionicons name="terminal" size={isSmallScreen ? 20 : 22} color="#10b981" />
                <View style={styles.terminalPulseDot} />
              </View>
              <Text style={styles.terminalTabLabel} numberOfLines={1}>
                {activeSession ? activeSession.server.name : '终端'}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#090d16',
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    paddingTop: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    marginHorizontal: 3,
    borderRadius: 8,
  },
  tabButtonActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
  },
  tabLabel: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 3,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: '#38bdf8',
    fontWeight: '700',
  },
  terminalTabButton: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    minWidth: 88,
  },
  terminalTabButtonActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderColor: '#38bdf8',
    flex: 1.4,
  },
  terminalIconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadgeBox: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  terminalPulseDot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10b981',
  },
  terminalTabLabel: {
    fontSize: 10,
    color: '#34d399',
    marginTop: 2,
    fontWeight: '600',
  },
  backTransformWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  backIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backButtonText: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: '700',
  },
  terminalConnectedTag: {
    color: '#10b981',
    fontSize: 9,
    fontFamily: 'monospace',
    marginTop: 1,
  },
});
