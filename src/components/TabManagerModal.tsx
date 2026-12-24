import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BaseTabId } from '../types';

interface Props {
  visible: boolean;
  enabledTabs: BaseTabId[];
  onToggleTab: (tabId: BaseTabId) => void;
  onClose: () => void;
}

export const TabManagerModal: React.FC<Props> = ({
  visible,
  enabledTabs,
  onToggleTab,
  onClose,
}) => {
  const isEnabled = (tabId: BaseTabId) => enabledTabs.includes(tabId);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Ionicons name="options-outline" size={20} color="#38bdf8" />
              <Text style={styles.title}>底栏 Tab 自定义配置</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeIcon}>
              <Ionicons name="close" size={20} color="#94a3b8" />
            </TouchableOpacity>
          </View>

          <Text style={styles.tipText}>
            长按「设置」已呼出管理菜单。你可以根据使用习惯增加或减少底栏常驻功能 Tab：
          </Text>

          {/* 服务器管理 Tab 开关 */}
          <View style={styles.itemRow}>
            <View style={styles.itemMeta}>
              <Ionicons name="server-outline" size={20} color="#60a5fa" />
              <View style={styles.itemTexts}>
                <Text style={styles.itemName}>服务器管理</Text>
                <Text style={styles.itemDesc}>主机列表、配置增删与连接发起</Text>
              </View>
            </View>
            <Switch
              value={isEnabled('servers')}
              onValueChange={() => onToggleTab('servers')}
              trackColor={{ false: '#334155', true: '#2563eb' }}
              thumbColor={isEnabled('servers') ? '#38bdf8' : '#64748b'}
            />
          </View>

          {/* 当前状态 Tab 开关 */}
          <View style={styles.itemRow}>
            <View style={styles.itemMeta}>
              <Ionicons name="pulse-outline" size={20} color="#34d399" />
              <View style={styles.itemTexts}>
                <Text style={styles.itemName}>当前状态</Text>
                <Text style={styles.itemDesc}>实时监控指标、活跃会话与延迟</Text>
              </View>
            </View>
            <Switch
              value={isEnabled('status')}
              onValueChange={() => onToggleTab('status')}
              trackColor={{ false: '#334155', true: '#059669' }}
              thumbColor={isEnabled('status') ? '#34d399' : '#64748b'}
            />
          </View>

          {/* 设置 Tab (常驻锁定) */}
          <View style={[styles.itemRow, styles.lockedRow]}>
            <View style={styles.itemMeta}>
              <Ionicons name="settings-outline" size={20} color="#fbbf24" />
              <View style={styles.itemTexts}>
                <Text style={styles.itemName}>设置 (常驻锚点)</Text>
                <Text style={styles.itemDesc}>系统配置与 Tab 管理入口，不可隐藏</Text>
              </View>
            </View>
            <View style={styles.lockedBadge}>
              <Text style={styles.lockedText}>常驻</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
            <Text style={styles.doneBtnText}>完成保存</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#0f172a',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
  },
  closeIcon: {
    padding: 4,
  },
  tipText: {
    fontSize: 12,
    color: '#94a3b8',
    lineHeight: 18,
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  lockedRow: {
    borderBottomWidth: 0,
    opacity: 0.9,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  itemTexts: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f1f5f9',
  },
  itemDesc: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  lockedBadge: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  lockedText: {
    fontSize: 11,
    color: '#fbbf24',
    fontWeight: '600',
  },
  doneBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 18,
  },
  doneBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});
