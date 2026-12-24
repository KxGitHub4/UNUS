import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TabItem } from '../types';

interface Props {
  tabs: TabItem[];
  activeTabId: string;
  onSelectTab: (tabId: string) => void;
  onLongPressTab: (tab: TabItem) => void;
  onCloseSessionTab: (sessionId: string) => void;
}

export const BottomTabBar: React.FC<Props> = ({
  tabs,
  activeTabId,
  onSelectTab,
  onLongPressTab,
  onCloseSessionTab,
}) => {
  const handleLongPress = (tab: TabItem) => {
    if (tab.id === 'settings') {
      onLongPressTab(tab);
    } else if (tab.type === 'session' && tab.sessionId) {
      Alert.alert(
        '会话管理',
        `是否关闭会话 [${tab.title}]？`,
        [
          { text: '取消', style: 'cancel' },
          {
            text: '关闭并移除 Tab',
            style: 'destructive',
            onPress: () => onCloseSessionTab(tab.sessionId!),
          },
        ]
      );
    }
  };

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTabId;
        const isSession = tab.type === 'session';

        return (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tabButton, isActive && styles.tabButtonActive]}
            onPress={() => onSelectTab(tab.id)}
            onLongPress={() => handleLongPress(tab)}
            delayLongPress={350}
            activeOpacity={0.7}
          >
            <View style={styles.iconWrapper}>
              <Ionicons
                name={tab.iconName as any}
                size={isSession ? 22 : 20}
                color={isActive ? '#38bdf8' : isSession ? '#10b981' : '#94a3b8'}
              />
              {/* 会话活跃绿点指示器 */}
              {isSession && <View style={styles.activeDot} />}
            </View>

            <Text
              style={[
                styles.tabLabel,
                isActive && styles.tabLabelActive,
                isSession && styles.sessionLabel,
              ]}
              numberOfLines={1}
            >
              {tab.title}
            </Text>

            {/* 会话 Tab 关闭小按钮 */}
            {isSession && isActive && tab.sessionId && (
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => onCloseSessionTab(tab.sessionId!)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={12} color="#f87171" />
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#090d16',
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    paddingTop: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    marginHorizontal: 3,
    borderRadius: 8,
    position: 'relative',
  },
  tabButtonActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
  },
  iconWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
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
  sessionLabel: {
    color: '#34d399',
  },
  closeBtn: {
    position: 'absolute',
    top: 2,
    right: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderRadius: 8,
    padding: 2,
  },
});
