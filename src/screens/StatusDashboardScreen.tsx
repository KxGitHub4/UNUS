import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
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
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      {/* 顶部现代标题栏 */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>网络与会话监控</Text>
          <View style={styles.liveIndicatorPill}>
            <View style={styles.livePulseDot} />
            <Text style={styles.liveText}>实时在线</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>
          底层 SSH 活跃链路、延迟遥测与并发会话看板
        </Text>
      </View>

      {/* 核心指标 3 宫格 */}
      <View style={styles.metricsRow}>
        <View style={styles.metricCard}>
          <View style={[styles.metricIconBg, { backgroundColor: 'rgba(5, 255, 161, 0.12)' }]}>
            <Ionicons name="terminal" size={17} color="#05ffa1" />
          </View>
          <Text style={[styles.metricVal, { color: '#05ffa1' }]}>{sessions.length}</Text>
          <Text style={styles.metricLabel}>活跃 Shell 链路</Text>
        </View>

        <View style={styles.metricCard}>
          <View style={[styles.metricIconBg, { backgroundColor: 'rgba(0, 240, 255, 0.12)' }]}>
            <Ionicons name="wifi" size={17} color="#00f0ff" />
          </View>
          <Text style={[styles.metricVal, { color: '#00f0ff' }]}>{avgLatency}<Text style={styles.metricUnit}> ms</Text></Text>
          <Text style={styles.metricLabel}>平均心跳延迟</Text>
        </View>

        <View style={styles.metricCard}>
          <View style={[styles.metricIconBg, { backgroundColor: 'rgba(192, 132, 252, 0.12)' }]}>
            <Ionicons name="server" size={17} color="#c084fc" />
          </View>
          <Text style={[styles.metricVal, { color: '#c084fc' }]}>{servers.length}</Text>
          <Text style={styles.metricLabel}>集群已纳管节点</Text>
        </View>
      </View>

      {/* 活跃会话列表 */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>并发 Shell 隧道 ({sessions.length})</Text>
          <Text style={styles.sectionTip}>点击卡片即可直接切换进入终端交互</Text>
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
                      styles.statusDot,
                      { backgroundColor: isConnected ? '#05ffa1' : '#f59e0b' },
                    ]}
                  />
                  <Text style={styles.sessionName} numberOfLines={1}>
                    {sess.server.name}
                  </Text>
                  <View style={styles.latencyPill}>
                    <Text style={styles.latencyText}>{sess.latencyMs}ms</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => onDisconnectSession(sess.id)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="power" size={15} color="#f43f5e" />
                </TouchableOpacity>
              </View>

              <Text style={styles.hostAddressText}>
                {sess.server.username}@{sess.server.host}:{sess.server.port}
              </Text>

              {/* 最近输出预览条 */}
              <View style={styles.logPreviewBox}>
                <Text style={styles.promptSymbol}>$</Text>
                <Text style={styles.recentLog} numberOfLines={1}>
                  {sess.logs[sess.logs.length - 1] || 'Session link established.'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {sessions.length === 0 && (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconBox}>
              <Ionicons name="pulse" size={28} color="#475569" />
            </View>
            <Text style={styles.emptyTitle}>当前未建立 SSH 隧道</Text>
            <Text style={styles.emptyDesc}>
              前往「服务器管理」选择节点发起连接，连接建立后底栏将出现终端入口
            </Text>
            <TouchableOpacity
              style={styles.goServersBtn}
              onPress={onNavigateToServers}
              activeOpacity={0.8}
            >
              <Ionicons name="server-outline" size={15} color="#08090d" />
              <Text style={styles.goServersBtnText}>前往服务器集群</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* 响应式导航守护卡片 */}
      <View style={styles.healthCard}>
        <View style={styles.healthHeader}>
          <Ionicons name="sparkles" size={16} color="#00f0ff" />
          <Text style={styles.healthTitle}>动态底栏流转机制</Text>
        </View>
        <Text style={styles.healthDesc}>
          • 无连接状态：底栏精简常驻显示「服务器」、「状态」与「设置」。{'\n'}
          • 建立连接后：底栏右侧自动唤出单一「终端」Tab 图标。{'\n'}
          • 进入终端交互：底栏就地转化为「返回按钮」与当前 Shell 状态指示器。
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#f8fafc',
    letterSpacing: -0.3,
  },
  liveIndicatorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(5, 255, 161, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(5, 255, 161, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 5,
  },
  livePulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#05ffa1',
  },
  liveText: {
    color: '#05ffa1',
    fontSize: 10,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 4,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#0f121d',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    padding: 12,
    alignItems: 'center',
  },
  metricIconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  metricVal: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  metricUnit: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748b',
  },
  metricLabel: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 3,
    textAlign: 'center',
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#f8fafc',
  },
  sectionTip: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  sessionCard: {
    backgroundColor: '#0f121d',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    padding: 14,
    marginBottom: 10,
  },
  sessionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sessionName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#f8fafc',
    flexShrink: 1,
  },
  latencyPill: {
    backgroundColor: '#161a29',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  latencyText: {
    color: '#05ffa1',
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '600',
  },
  closeBtn: {
    padding: 6,
    backgroundColor: 'rgba(244, 63, 94, 0.1)',
    borderRadius: 8,
  },
  hostAddressText: {
    fontSize: 11,
    color: '#64748b',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginTop: 6,
  },
  logPreviewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#080a12',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 8,
    gap: 6,
  },
  promptSymbol: {
    color: '#00f0ff',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  recentLog: {
    fontSize: 11,
    color: '#05ffa1',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    flex: 1,
  },
  emptyCard: {
    backgroundColor: '#0f121d',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    padding: 28,
    alignItems: 'center',
  },
  emptyIconBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#161a29',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#94a3b8',
  },
  emptyDesc: {
    fontSize: 11,
    color: '#475569',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 17,
  },
  goServersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00f0ff',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 14,
    gap: 6,
  },
  goServersBtnText: {
    color: '#08090d',
    fontSize: 12,
    fontWeight: '700',
  },
  healthCard: {
    backgroundColor: '#08121f',
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.2)',
    borderRadius: 14,
    padding: 14,
  },
  healthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  healthTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#00f0ff',
  },
  healthDesc: {
    fontSize: 11,
    color: '#94a3b8',
    lineHeight: 18,
  },
});
