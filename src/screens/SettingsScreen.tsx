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
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={styles.header}>
        <Text style={styles.title}>系统偏好与底栏设置</Text>
        <Text style={styles.subtitle}>
          定制底栏常驻功能、终端字体及 SSH 会话心跳
        </Text>
      </View>

      {/* 核心亮点功能：底栏 Tab 自定义 */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="apps-outline" size={18} color="#38bdf8" />
          <Text style={styles.cardTitle}>底栏 Tab 自定义管理</Text>
        </View>

        <Text style={styles.tipText}>
          提示：直接在底栏【长按设置图标】，亦可随时唤出 Tab 增减管理浮层。
        </Text>

        <View style={styles.tabTagsRow}>
          <View
            style={[
              styles.tabTag,
              isEnabled('servers') ? styles.tabTagActive : styles.tabTagInactive,
            ]}
          >
            <Ionicons
              name="server-outline"
              size={13}
              color={isEnabled('servers') ? '#38bdf8' : '#64748b'}
            />
            <Text
              style={[
                styles.tabTagText,
                isEnabled('servers') && styles.tabTagTextActive,
              ]}
            >
              服务器管理 ({isEnabled('servers') ? '已显示' : '已隐藏'})
            </Text>
          </View>

          <View
            style={[
              styles.tabTag,
              isEnabled('status') ? styles.tabTagActive : styles.tabTagInactive,
            ]}
          >
            <Ionicons
              name="pulse-outline"
              size={13}
              color={isEnabled('status') ? '#34d399' : '#64748b'}
            />
            <Text
              style={[
                styles.tabTagText,
                isEnabled('status') && styles.tabTagTextActive,
              ]}
            >
              当前状态 ({isEnabled('status') ? '已显示' : '已隐藏'})
            </Text>
          </View>

          <View style={[styles.tabTag, styles.tabTagLocked]}>
            <Ionicons name="settings-outline" size={13} color="#fbbf24" />
            <Text style={[styles.tabTagText, { color: '#fbbf24' }]}>
              设置 (常驻底栏)
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.manageBtn} onPress={onOpenTabManager}>
          <Ionicons name="options-outline" size={16} color="#fff" />
          <Text style={styles.manageBtnText}>打开 Tab 增减设置</Text>
        </TouchableOpacity>
      </View>

      {/* 终端首选项 */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="text-outline" size={18} color="#a78bfa" />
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
          <Text style={styles.itemLabel}>SSH Keep-Alive 心跳保活</Text>
          <View style={styles.optionsRow}>
            {[15, 30, 60].map((sec) => (
              <TouchableOpacity
                key={sec}
                style={[
                  styles.optionBtn,
                  settings.keepAliveSec === sec && styles.optionBtnActive,
                ]}
                onPress={() => onUpdateSettings({ keepAliveSec: sec })}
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
          <Ionicons name="information-circle-outline" size={18} color="#10b981" />
          <Text style={styles.cardTitle}>关于 UNUS SSH Client</Text>
        </View>
        <Text style={styles.aboutText}>
          版本: v1.0.0{'\n'}
          架构: React Native 0.88 + TypeScript + Expo SDK 58{'\n'}
          特性: 动态会话底栏路由、自定义长按 Tab 管理、多主机并发独立控制台。
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', paddingHorizontal: 14, paddingTop: 10 },
  header: { marginBottom: 14 },
  title: { fontSize: 18, fontWeight: '700', color: '#f8fafc' },
  subtitle: { fontSize: 11, color: '#64748b', marginTop: 2 },
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 14,
    marginBottom: 12,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  cardTitle: { fontSize: 14, fontWeight: '600', color: '#f8fafc' },
  tipText: { fontSize: 11, color: '#94a3b8', lineHeight: 16, marginBottom: 12 },
  tabTagsRow: { flexDirection: 'column', gap: 6, marginBottom: 12 },
  tabTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
  },
  tabTagActive: { backgroundColor: '#1e293b', borderColor: '#38bdf8' },
  tabTagInactive: { backgroundColor: '#090d16', borderColor: '#334155', opacity: 0.6 },
  tabTagLocked: { backgroundColor: '#1e293b', borderColor: '#f59e0b' },
  tabTagText: { fontSize: 12, color: '#94a3b8' },
  tabTagTextActive: { color: '#f8fafc', fontWeight: '500' },
  manageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingVertical: 9,
    gap: 6,
  },
  manageBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  settingItem: { marginTop: 10 },
  itemLabel: { fontSize: 12, color: '#94a3b8', marginBottom: 6 },
  optionsRow: { flexDirection: 'row', gap: 8 },
  optionBtn: {
    flex: 1,
    backgroundColor: '#1e293b',
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  optionBtnActive: { borderColor: '#a78bfa', backgroundColor: 'rgba(167, 139, 250, 0.12)' },
  optionText: { color: '#94a3b8', fontSize: 11 },
  optionTextActive: { color: '#a78bfa', fontWeight: '600' },
  aboutText: { fontSize: 11, color: '#64748b', lineHeight: 18 },
});
