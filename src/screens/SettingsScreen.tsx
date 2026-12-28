import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppSettings, BaseTabId } from '../types';

interface Props {
  settings: AppSettings;
  onOpenTabManager: () => void;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
}

export const SettingsScreen: React.FC<Props> = ({
  settings,
  onOpenTabManager,
  onUpdateSettings,
}) => {
  const isEnabled = (id: BaseTabId) => settings.enabledBaseTabs.includes(id);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 36 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>系统偏好与导航定制</Text>
        <Text style={styles.subtitle}>
          自定义底栏常驻功能、终端字体及 SSH 链路保活策略
        </Text>
      </View>

      {/* 核心亮点功能：底栏 Tab 自定义 */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="apps" size={17} color="#00f0ff" />
          <Text style={styles.cardTitle}>底栏 Tab 动态增减管理</Text>
        </View>

        <Text style={styles.tipText}>
          手势提示：在任何界面直接【长按底栏设置图标】，即可唤出管理浮层。
        </Text>

        <View style={styles.tabTagsRow}>
          <View
            style={[
              styles.tabTag,
              isEnabled('servers') ? styles.tabTagActive : styles.tabTagInactive,
            ]}
          >
            <Ionicons
              name="server"
              size={13}
              color={isEnabled('servers') ? '#00f0ff' : '#475569'}
            />
            <Text
              style={[
                styles.tabTagText,
                isEnabled('servers') && styles.tabTagTextActive,
              ]}
            >
              服务器集群 ({isEnabled('servers') ? '已启用显示' : '已隐藏'})
            </Text>
          </View>

          <View
            style={[
              styles.tabTag,
              isEnabled('status') ? styles.tabTagActive : styles.tabTagInactive,
            ]}
          >
            <Ionicons
              name="pulse"
              size={13}
              color={isEnabled('status') ? '#05ffa1' : '#475569'}
            />
            <Text
              style={[
                styles.tabTagText,
                isEnabled('status') && styles.tabTagTextActive,
              ]}
            >
              当前状态看板 ({isEnabled('status') ? '已启用显示' : '已隐藏'})
            </Text>
          </View>

          <View style={[styles.tabTag, styles.tabTagLocked]}>
            <Ionicons name="settings" size={13} color="#fbbf24" />
            <Text style={[styles.tabTagText, { color: '#fbbf24', fontWeight: '700' }]}>
              设置 (系统常驻锚点)
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.manageBtn}
          onPress={onOpenTabManager}
          activeOpacity={0.8}
        >
          <Ionicons name="options-outline" size={16} color="#08090d" />
          <Text style={styles.manageBtnText}>打开底栏 Tab 增减设置</Text>
        </TouchableOpacity>
      </View>

      {/* 终端首选项 */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="text" size={17} color="#c084fc" />
          <Text style={styles.cardTitle}>终端界面与渲染</Text>
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.itemLabel}>终端字体字号</Text>
          <View style={styles.optionsRow}>
            {[11, 12, 13, 14].map((size) => (
              <TouchableOpacity
                key={size}
                style={[
                  styles.optionBtn,
                  settings.fontSize === size && styles.optionBtnActive,
                ]}
                onPress={() => onUpdateSettings({ fontSize: size })}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.optionText,
                    settings.fontSize === size && styles.optionTextActive,
                  ]}
                >
                  {size}px
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.itemLabel}>SSH Keep-Alive 心跳周期</Text>
          <View style={styles.optionsRow}>
            {[15, 30, 60].map((sec) => (
              <TouchableOpacity
                key={sec}
                style={[
                  styles.optionBtn,
                  settings.keepAliveSec === sec && styles.optionBtnActive,
                ]}
                onPress={() => onUpdateSettings({ keepAliveSec: sec })}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.optionText,
                    settings.keepAliveSec === sec && styles.optionTextActive,
                  ]}
                >
                  {sec}秒
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* 关于软件 */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="shield-checkmark" size={17} color="#05ffa1" />
          <Text style={styles.cardTitle}>关于 UNUS SSH Client</Text>
        </View>
        <Text style={styles.aboutText}>
          版本: v1.1.0{'\n'}
          架构: React Native 0.88 + TypeScript + Expo SDK 58{'\n'}
          特性: 动态单终端 Tab 状态变形、全机型比例适配引擎、多主机独立隧道。
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#08090d',
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  header: {
    marginBottom: 16,
    paddingVertical: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#f8fafc',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#0f121d',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    padding: 14,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#f8fafc',
  },
  tipText: {
    fontSize: 11,
    color: '#94a3b8',
    lineHeight: 16,
    marginBottom: 12,
  },
  tabTagsRow: {
    flexDirection: 'column',
    gap: 7,
    marginBottom: 12,
  },
  tabTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  tabTagActive: {
    backgroundColor: '#131826',
    borderColor: 'rgba(0, 240, 255, 0.3)',
  },
  tabTagInactive: {
    backgroundColor: '#090b12',
    borderColor: 'rgba(255, 255, 255, 0.05)',
    opacity: 0.6,
  },
  tabTagLocked: {
    backgroundColor: 'rgba(251, 191, 36, 0.08)',
    borderColor: 'rgba(251, 191, 36, 0.25)',
  },
  tabTagText: {
    fontSize: 12,
    color: '#64748b',
  },
  tabTagTextActive: {
    color: '#f8fafc',
    fontWeight: '600',
  },
  manageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00f0ff',
    borderRadius: 8,
    paddingVertical: 9,
    gap: 6,
    marginTop: 4,
  },
  manageBtnText: {
    color: '#08090d',
    fontSize: 12,
    fontWeight: '700',
  },
  settingItem: {
    marginTop: 10,
  },
  itemLabel: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '600',
    marginBottom: 6,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  optionBtn: {
    flex: 1,
    backgroundColor: '#141824',
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  optionBtnActive: {
    borderColor: '#c084fc',
    backgroundColor: 'rgba(192, 132, 252, 0.12)',
  },
  optionText: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '500',
  },
  optionTextActive: {
    color: '#c084fc',
    fontWeight: '700',
  },
  aboutText: {
    fontSize: 11,
    color: '#64748b',
    lineHeight: 18,
  },
});
