import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ServerConfig, AuthType } from '../types';

interface Props {
  servers: ServerConfig[];
  onConnectServer: (server: ServerConfig) => void;
  onSaveServer: (server: ServerConfig) => void;
  onDeleteServer: (serverId: string) => void;
}

export const ServerListScreen: React.FC<Props> = ({
  servers,
  onConnectServer,
  onSaveServer,
  onDeleteServer,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [editingServerId, setEditingServerId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [host, setHost] = useState('');
  const [port, setPort] = useState('22');
  const [username, setUsername] = useState('root');
  const [authType, setAuthType] = useState<AuthType>('password');
  const [password, setPassword] = useState('');
  const [privateKey, setPrivateKey] = useState('');

  const openAddModal = () => {
    setEditingServerId(null);
    setName('');
    setHost('');
    setPort('22');
    setUsername('root');
    setAuthType('password');
    setPassword('');
    setPrivateKey('');
    setModalVisible(true);
  };

  const openEditModal = (s: ServerConfig) => {
    setEditingServerId(s.id);
    setName(s.name);
    setHost(s.host);
    setPort(String(s.port));
    setUsername(s.username);
    setAuthType(s.authType);
    setPassword(s.password || '');
    setPrivateKey(s.privateKey || '');
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!host.trim() || !username.trim()) {
      Alert.alert('提示', '主机地址与用户名不能为空');
      return;
    }

    const newServer: ServerConfig = {
      id: editingServerId || `srv_${Date.now()}`,
      name: name.trim() || host.trim(),
      host: host.trim(),
      port: parseInt(port.trim(), 10) || 22,
      username: username.trim(),
      authType,
      password: authType === 'password' ? password : undefined,
      privateKey: authType === 'privateKey' ? privateKey : undefined,
      tagColor: authType === 'password' ? '#00f0ff' : '#a78bfa',
      createdAt: Date.now(),
    };

    onSaveServer(newServer);
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      {/* 顶部现代控制栏 */}
      <View style={styles.topBar}>
        <View>
          <View style={styles.titleRow}>
            <Text style={styles.screenTitle}>服务器集群</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{servers.length} 节点</Text>
            </View>
          </View>
          <Text style={styles.screenSubtitle}>
            点击发起 SSH 隧道，连接后底栏自动出现独立终端图标
          </Text>
        </View>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={openAddModal}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={17} color="#08090d" />
          <Text style={styles.addBtnText}>添加主机</Text>
        </TouchableOpacity>
      </View>

      {/* 服务器列表卡片 */}
      <ScrollView
        style={styles.list}
        contentContainerStyle={{ paddingBottom: 28 }}
        showsVerticalScrollIndicator={false}
      >
        {servers.map((s) => (
          <View key={s.id} style={styles.card}>
            {/* 卡片顶部名称与认证标签 */}
            <View style={styles.cardHeader}>
              <View style={styles.serverTitleGroup}>
                <View style={[styles.serverDot, { backgroundColor: s.tagColor || '#00f0ff' }]}>
                  <View style={[styles.serverDotPulse, { backgroundColor: s.tagColor || '#00f0ff' }]} />
                </View>
                <Text style={styles.serverName}>{s.name}</Text>
              </View>

              <View style={styles.authBadge}>
                <Ionicons
                  name={s.authType === 'password' ? 'key' : 'shield-checkmark'}
                  size={11}
                  color={s.authType === 'password' ? '#38bdf8' : '#c084fc'}
                />
                <Text
                  style={[
                    styles.authText,
                    { color: s.authType === 'password' ? '#38bdf8' : '#c084fc' },
                  ]}
                >
                  {s.authType === 'password' ? '密码认证' : 'Ed25519/RSA'}
                </Text>
              </View>
            </View>

            {/* 主机与地址信息 */}
            <View style={styles.addressPill}>
              <Ionicons name="terminal-outline" size={13} color="#64748b" />
              <Text style={styles.serverHost}>
                {s.username}@{s.host}:{s.port}
              </Text>
            </View>

            {/* 操作按键栏 */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.connectBtn}
                onPress={() => onConnectServer(s)}
                activeOpacity={0.75}
              >
                <Ionicons name="flash" size={14} color="#05ffa1" />
                <Text style={styles.connectBtnText}>建立连接进入终端</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.iconBtn}
                onPress={() => openEditModal(s)}
                activeOpacity={0.7}
              >
                <Ionicons name="create-outline" size={16} color="#94a3b8" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.iconBtn, styles.deleteBtn]}
                onPress={() => {
                  Alert.alert('确认删除', `删除服务器 [${s.name}]？`, [
                    { text: '取消', style: 'cancel' },
                    {
                      text: '删除',
                      style: 'destructive',
                      onPress: () => onDeleteServer(s.id),
                    },
                  ]);
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={16} color="#f43f5e" />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {servers.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconBox}>
              <Ionicons name="server" size={32} color="#475569" />
            </View>
            <Text style={styles.emptyTitle}>暂无已配置的主机</Text>
            <Text style={styles.emptyDesc}>点击上方「添加主机」录入你的第一台 VPS 节点</Text>
          </View>
        )}
      </ScrollView>

      {/* 极简高质感添加/编辑弹窗 */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBody}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingServerId ? '编辑主机节点' : '录入新主机节点'}
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>节点名称</Text>
            <TextInput
              style={styles.input}
              placeholder="如: Production VPS / Singapore Edge"
              placeholderTextColor="#475569"
              value={name}
              onChangeText={setName}
            />

            <View style={styles.row}>
              <View style={{ flex: 2 }}>
                <Text style={styles.fieldLabel}>IP 或 域名</Text>
                <TextInput
                  style={styles.input}
                  placeholder="192.168.1.100"
                  placeholderTextColor="#475569"
                  value={host}
                  onChangeText={setHost}
                  autoCapitalize="none"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>端口</Text>
                <TextInput
                  style={styles.input}
                  placeholder="22"
                  placeholderTextColor="#475569"
                  value={port}
                  onChangeText={setPort}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>SSH 用户名</Text>
            <TextInput
              style={styles.input}
              placeholder="root"
              placeholderTextColor="#475569"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />

            {/* 认证选项 Tab */}
            <Text style={styles.fieldLabel}>认证方式</Text>
            <View style={styles.tabBar}>
              <TouchableOpacity
                style={[styles.tab, authType === 'password' && styles.tabActive]}
                onPress={() => setAuthType('password')}
              >
                <Text style={[styles.tabTxt, authType === 'password' && styles.tabTxtActive]}>
                  密码认证
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, authType === 'privateKey' && styles.tabActive]}
                onPress={() => setAuthType('privateKey')}
              >
                <Text style={[styles.tabTxt, authType === 'privateKey' && styles.tabTxtActive]}>
                  私钥认证 (PEM)
                </Text>
              </TouchableOpacity>
            </View>

            {authType === 'password' ? (
              <TextInput
                style={styles.input}
                placeholder="SSH 登录密码"
                placeholderTextColor="#475569"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            ) : (
              <TextInput
                style={[styles.input, { height: 75, textAlignVertical: 'top' }]}
                placeholder="在此粘贴 OpenSSH 私钥 (-----BEGIN OPENSSH PRIVATE KEY-----)..."
                placeholderTextColor="#475569"
                multiline
                value={privateKey}
                onChangeText={setPrivateKey}
              />
            )}

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.confirmBtn]}
                onPress={handleSave}
              >
                <Text style={styles.confirmBtnText}>保存节点</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#08090d',
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#f8fafc',
    letterSpacing: -0.3,
  },
  countBadge: {
    backgroundColor: 'rgba(0, 240, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  countText: {
    color: '#00f0ff',
    fontSize: 11,
    fontWeight: '700',
  },
  screenSubtitle: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 4,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00f0ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  addBtnText: {
    color: '#08090d',
    fontSize: 12,
    fontWeight: '700',
  },
  list: {
    flex: 1,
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
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serverTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  serverDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  serverDotPulse: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    opacity: 0.25,
  },
  serverName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#f8fafc',
  },
  authBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#161a29',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  authText: {
    fontSize: 10,
    fontWeight: '600',
  },
  addressPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#080a12',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 10,
    gap: 6,
  },
  serverHost: {
    fontSize: 12,
    color: '#94a3b8',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  connectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(5, 255, 161, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(5, 255, 161, 0.35)',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  connectBtnText: {
    color: '#05ffa1',
    fontSize: 12,
    fontWeight: '700',
  },
  iconBtn: {
    padding: 8,
    backgroundColor: '#161a29',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  deleteBtn: {
    backgroundColor: 'rgba(244, 63, 94, 0.1)',
    borderColor: 'rgba(244, 63, 94, 0.2)',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    paddingHorizontal: 20,
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#101422',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyDesc: {
    color: '#475569',
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 4, 10, 0.85)',
    justifyContent: 'center',
    padding: 18,
  },
  modalBody: {
    backgroundColor: '#0f121d',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
  },
  fieldLabel: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '600',
    marginBottom: 4,
    marginTop: 6,
  },
  input: {
    backgroundColor: '#080a12',
    borderWidth: 1,
    borderColor: '#1e2438',
    color: '#f8fafc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  tabBar: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    backgroundColor: '#080a12',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1e2438',
  },
  tabActive: {
    backgroundColor: 'rgba(0, 240, 255, 0.12)',
    borderColor: '#00f0ff',
  },
  tabTxt: {
    color: '#64748b',
    fontSize: 12,
  },
  tabTxtActive: {
    color: '#00f0ff',
    fontWeight: '700',
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: '#161a29',
  },
  cancelBtnText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
  },
  confirmBtn: {
    backgroundColor: '#00f0ff',
  },
  confirmBtnText: {
    color: '#08090d',
    fontSize: 13,
    fontWeight: '700',
  },
});
