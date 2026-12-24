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
      Alert.alert('提示', '主机地址和用户名不能为空');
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
      tagColor: '#38bdf8',
      createdAt: Date.now(),
    };

    onSaveServer(newServer);
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      {/* 顶部标题与新建按钮 */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.screenTitle}>服务器管理</Text>
          <Text style={styles.screenSubtitle}>
            点击服务器连接将自动在底栏新建动态会话 Tab
          </Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openAddModal}>
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={styles.addBtnText}>添加</Text>
        </TouchableOpacity>
      </View>

      {/* 服务器列表卡片 */}
      <ScrollView style={styles.list} contentContainerStyle={{ paddingBottom: 20 }}>
        {servers.map((s) => (
          <View key={s.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardHeaderLeft}>
                <View style={[styles.serverDot, { backgroundColor: s.tagColor || '#38bdf8' }]} />
                <Text style={styles.serverName}>{s.name}</Text>
              </View>
              <View style={styles.authBadge}>
                <Ionicons
                  name={s.authType === 'password' ? 'key-outline' : 'document-text-outline'}
                  size={12}
                  color="#94a3b8"
                />
                <Text style={styles.authText}>
                  {s.authType === 'password' ? '密码' : '私钥'}
                </Text>
              </View>
            </View>

            <Text style={styles.serverHost}>
              {s.username}@{s.host}:{s.port}
            </Text>

            {/* 操作按键栏 */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.connectBtn}
                onPress={() => onConnectServer(s)}
              >
                <Ionicons name="terminal-outline" size={15} color="#fff" />
                <Text style={styles.connectBtnText}>连接会话 (新建Tab)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.iconBtn}
                onPress={() => openEditModal(s)}
              >
                <Ionicons name="pencil-outline" size={16} color="#94a3b8" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.iconBtn, styles.deleteBtn]}
                onPress={() => {
                  Alert.alert('确认删除', `删除服务器 [${s.name}]？`, [
                    { text: '取消', style: 'cancel' },
                    { text: '删除', style: 'destructive', onPress: () => onDeleteServer(s.id) },
                  ]);
                }}
              >
                <Ionicons name="trash-outline" size={16} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {servers.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="server-outline" size={48} color="#334155" />
            <Text style={styles.emptyText}>暂无已保存服务器，点击右上角添加</Text>
          </View>
        )}
      </ScrollView>

      {/* 添加/编辑弹窗 */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBody}>
            <Text style={styles.modalTitle}>
              {editingServerId ? '编辑服务器配置' : '新建服务器配置'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="自定义名称 (如: 主控服 / SG Node)"
              placeholderTextColor="#64748b"
              value={name}
              onChangeText={setName}
            />

            <View style={styles.row}>
              <TextInput
                style={[styles.input, { flex: 2 }]}
                placeholder="主机 IP / 域名"
                placeholderTextColor="#64748b"
                value={host}
                onChangeText={setHost}
                autoCapitalize="none"
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="端口 (22)"
                placeholderTextColor="#64748b"
                value={port}
                onChangeText={setPort}
                keyboardType="numeric"
              />
            </View>

            <TextInput
              style={styles.input}
              placeholder="SSH 用户名 (root)"
              placeholderTextColor="#64748b"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />

            {/* 认证选项 */}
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
                  私钥认证
                </Text>
              </TouchableOpacity>
            </View>

            {authType === 'password' ? (
              <TextInput
                style={styles.input}
                placeholder="SSH 登录密码"
                placeholderTextColor="#64748b"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            ) : (
              <TextInput
                style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
                placeholder="粘贴 OpenSSH PEM 私钥内容..."
                placeholderTextColor="#64748b"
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
                <Text style={styles.confirmBtnText}>保存</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617', paddingHorizontal: 14, paddingTop: 10 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  screenTitle: { fontSize: 18, fontWeight: '700', color: '#f8fafc' },
  screenSubtitle: { fontSize: 11, color: '#64748b', marginTop: 2 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563eb',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4,
  },
  addBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  list: { flex: 1 },
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 14,
    marginBottom: 10,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  serverDot: { width: 8, height: 8, borderRadius: 4 },
  serverName: { fontSize: 15, fontWeight: '600', color: '#f8fafc' },
  authBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#1e293b', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  authText: { fontSize: 11, color: '#94a3b8' },
  serverHost: { fontSize: 12, color: '#64748b', marginTop: 4, fontFamily: 'monospace' },
  actionsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  connectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10b981',
    paddingVertical: 8,
    borderRadius: 6,
    gap: 6,
  },
  connectBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  iconBtn: { padding: 8, backgroundColor: '#1e293b', borderRadius: 6 },
  deleteBtn: { backgroundColor: 'rgba(239, 68, 68, 0.12)' },
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 60, gap: 12 },
  emptyText: { color: '#64748b', fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.8)', justifyContent: 'center', padding: 20 },
  modalBody: { backgroundColor: '#0f172a', borderRadius: 12, padding: 18, borderWidth: 1, borderColor: '#1e293b' },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#f8fafc', marginBottom: 14 },
  input: {
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#334155',
    color: '#f8fafc',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    marginBottom: 10,
  },
  row: { flexDirection: 'row', gap: 10 },
  tabBar: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  tab: { flex: 1, paddingVertical: 6, alignItems: 'center', backgroundColor: '#020617', borderRadius: 6 },
  tabActive: { backgroundColor: '#2563eb' },
  tabTxt: { color: '#94a3b8', fontSize: 12 },
  tabTxtActive: { color: '#fff', fontWeight: '600' },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 10 },
  modalBtn: { flex: 1, paddingVertical: 10, borderRadius: 6, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#1e293b' },
  cancelBtnText: { color: '#94a3b8', fontSize: 13 },
  confirmBtn: { backgroundColor: '#2563eb' },
  confirmBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
});
