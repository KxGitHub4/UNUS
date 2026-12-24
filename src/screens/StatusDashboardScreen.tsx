import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SshSession, ServerConfig } from '../types';

interface Props {
  sessions: SshSession[];
  servers: ServerConfig[];
  onSelectSession: (sessionId: string) => void;
  onDisconnectSession: (sessionId: string) => void;
  onNavigateToServers: () => void;
}

export const StatusDashboardScreen: React.FC<Props> = ({
  sessions,
  servers,
  onSelectSession,
  onDisconnectSession,
  onNavigateToServers,
}) => {
  const activeSessions = sessions.filter((s) => s.status === 'connected');
  const avgLatency =
    activeSessions.length > 0
      ? Math.round(
          activeSessions.reduce((acc, cur) => acc + cur.latencyMs, 0) /
            activeSessions.length
        )
      : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 24 }}>
      <View style={styles.header}>
        <Text style={styles.title}>当前运行状态</Text>
        <Text style={styles.subtitle}>实时监控指标与并发 SSH 终端会话</Text>
      </View>

      {/* 核心指标 3 宫格 */}
      <View style={styles.metricsRow}>
        <View style={styles.metricCard}>
          <Ionicons name="terminal-outline" size={20} color="#10b981" />
          <Text style={styles.metricVal}>{sessions.length}</Text>
          <Text style={styles.metricLabel}>当前活跃 Tab</Text>
        </View>

        <View style={styles.metricCard}>
          <Ionicons name="wifi-outline" size={20} color="#38bdf8" />
          <Text style={styles.metricVal}>{avgLatency} ms</Text>
          <Text style={styles.metricLabel}>平均往返延迟</Text>
        </View>

        <View style={styles.metricCard}>
          <Ionicons name="server-outline" size={20} color="#a78bfa" />
          <Text style={styles.metricVal}>{servers.length}</Text>
          <Text style={styles.metricLabel}>已配置主机</Text>
        </View>
      </View>

      {/* 活跃会话列表 */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>并发会话列表 ({sessions.length})</Text>
          <Text style={styles.sectionTip}>点击会话可直接切换对应底栏 Tab</Text>
        </View>

        {sessions.map((sess) => {
          const isConnected = sess.status === 'connected';

          return (
            <TouchableOpacity
              key={sess.id}
              style={styles.sessionCard}
              onPress={() => onSelectSession(sess.id)}
              activeOpacity={0.8}
            >
              <View style={styles.sessionTop}>
                <View style={styles.sessionInfo}>
                  <View
                    style={[
                      styles.statusIndicator,
                      { backgroundColor: isConnected ? '#10b981' : '#f59e0b' },
                    ]}
                  />
                  <Text style={styles.sessionHost}>
                    {sess.server.name} ({sess.server.username}@{sess.server.host})
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => onDisconnectSession(sess.id)}
                >
                  <Ionicons name="stop-circle-outline" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>

              <View style={styles.sessionMeta}>
                <Text style={styles.metaText}>
                  端口: {sess.server.port} | 认证: {sess.server.authType}
                </Text>
                <Text style={[styles.metaText, { color: '#38bdf8' }]}>
                  {sess.latencyMs} ms
                </Text>
              </View>

              <Text style={styles.recentLog} numberOfLines={1}>
                {sess.logs[sess.logs.length - 1] || 'Session initialized.'}
              </Text>
            </TouchableOpacity>
          );
        })}

        {sessions.length === 0 && (
          <View style={styles.emptyCard}>
            <Ionicons name="analytics-outline" size={40} color="#334155" />
            <Text style={styles.emptyTitle}>暂无活跃 SSH 会话</Text>
            <Text style={styles.emptyDesc}>
              前往「服务器管理」发起连接，系统将自动在底栏生成会话 Tab
            </Text>
            <TouchableOpacity
              style={styles.goServersBtn}
              onPress={onNavigateToServers}
            >
              <Text style={styles.goServersBtnText}>进入服务器管理</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* 网络健康提示卡片 */}
      <View style={styles.healthCard}>
        <View style={styles.healthHeader}>
          <Ionicons name="shield-checkmark-outline" size={18} color="#10b981" />
          <Text style={styles.healthTitle}>UNUS 通信守护</Text>
        </View>
        <Text style={styles.healthDesc}>
          底栏采用响应式动态路由。无论打开多少个 SSH 窗口，均可通过底栏 TabBar 实时无缝切换，数据状态独立隔离保存。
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
  metricsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  metricCard: {
    flex: 1,
    backgroundColor: '#0f172a',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 12,
    alignItems: 'center',
  },
  metricVal: { fontSize: 16, fontWeight: '700', color: '#f8fafc', marginTop: 6 },
  metricLabel: { fontSize: 10, color: '#64748b', marginTop: 2 },
  section: { marginBottom: 16 },
  sectionHeader: { marginBottom: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#f8fafc' },
  sectionTip: { fontSize: 11, color: '#64748b', marginTop: 2 },
  sessionCard: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 12,
    marginBottom: 8,
  },
  sessionTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sessionInfo: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  statusIndicator: { width: 8, height: 8, borderRadius: 4 },
  sessionHost: { fontSize: 13, fontWeight: '600', color: '#f8fafc', flex: 1 },
  closeBtn: { padding: 4 },
  sessionMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  metaText: { fontSize: 11, color: '#64748b' },
  recentLog: { fontSize: 11, color: '#10b981', fontFamily: 'monospace', marginTop: 6 },
  emptyCard: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 14, fontWeight: '600', color: '#94a3b8', marginTop: 10 },
  emptyDesc: { fontSize: 11, color: '#64748b', textAlign: 'center', marginTop: 4, lineHeight: 16 },
  goServersBtn: { backgroundColor: '#2563eb', borderRadius: 6, paddingHorizontal: 14, paddingVertical: 8, marginTop: 12 },
  goServersBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  healthCard: {
    backgroundColor: '#091e1d',
    borderWidth: 1,
    borderColor: '#064e3b',
    borderRadius: 10,
    padding: 14,
  },
  healthHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  healthTitle: { fontSize: 13, fontWeight: '600', color: '#34d399' },
  healthDesc: { fontSize: 11, color: '#a7f3d0', lineHeight: 17 },
});
