import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SshSession } from '../types';
import { useResponsive } from '../hooks/useResponsive';

interface Props {
  session: SshSession;
  allSessions: SshSession[];
  previousTabLabel: string;
  onSwitchSession: (sessionId: string) => void;
  onSendCommand: (sessionId: string, cmd: string) => void;
  onCloseSession: (sessionId: string) => void;
  onGoBack: () => void;
}

export const SshTerminalScreen: React.FC<Props> = ({
  session,
  allSessions,
  previousTabLabel,
  onSwitchSession,
  onSendCommand,
  onCloseSession,
  onGoBack,
}) => {
  const [cmdInput, setCmdInput] = useState('');
  const scrollViewRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const { isSmallScreen, fontSizeScale } = useResponsive();

  useEffect(() => {
    const t = setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 60);
    return () => clearTimeout(t);
  }, [session.logs.length]);

  const handleSend = (textToSend?: string) => {
    const text = (textToSend !== undefined ? textToSend : cmdInput).trim();
    if (!text) return;
    onSendCommand(session.id, text);
    if (textToSend === undefined) {
      setCmdInput('');
    }
  };

  const quickShortcuts = [
    { label: 'ls -la', cmd: 'ls -la' },
    { label: 'top', cmd: 'top -b -n 1 | head -n 12' },
    { label: 'uptime', cmd: 'uptime' },
    { label: 'whoami', cmd: 'whoami' },
    { label: 'free -m', cmd: 'free -m' },
    { label: 'df -h', cmd: 'df -h' },
    { label: 'clear', cmd: 'clear' },
  ];

  return (
    <View style={styles.container}>
      {/* 极简高科技终端 Header (macOS 拟真三色点与会话状态) */}
      <View style={[styles.terminalChromeHeader, isSmallScreen && { paddingVertical: 8 }]}>
        <View style={styles.macWindowDots}>
          <TouchableOpacity
            style={[styles.macDot, { backgroundColor: '#ff5f56' }]}
            onPress={() => {
              Alert.alert('断开连接', `断开与节点 [${session.server.name}] 的 SSH 隧道？`, [
                { text: '取消', style: 'cancel' },
                {
                  text: '确认断开',
                  style: 'destructive',
                  onPress: () => onCloseSession(session.id),
                },
              ]);
            }}
          />
          <View style={[styles.macDot, { backgroundColor: '#ffbd2e' }]} />
          <View style={[styles.macDot, { backgroundColor: '#27c93f' }]} />
        </View>

        {/* 顶部中央标题 */}
        <View style={styles.chromeTitleBox}>
          <Ionicons name="terminal" size={13} color="#05ffa1" />
          <Text style={styles.chromeTitleText} numberOfLines={1}>
            {session.server.name} — {session.server.username}@{session.server.host}
          </Text>
        </View>

        {/* 右侧延迟 Pill */}
        <View style={styles.latencyPill}>
          <View style={styles.latencyPulse} />
          <Text style={styles.latencyText}>{session.latencyMs}ms</Text>
        </View>
      </View>

      {/* 多会话切换横条 (如果存在 2 个或以上并发连接) */}
      {allSessions.length > 1 && (
        <View style={styles.multiSessionPillBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {allSessions.map((s) => {
              const isCurrent = s.id === session.id;
              return (
                <TouchableOpacity
                  key={s.id}
                  style={[
                    styles.sessionCapsule,
                    isCurrent && styles.sessionCapsuleActive,
                  ]}
                  onPress={() => onSwitchSession(s.id)}
                >
                  <View
                    style={[
                      styles.capsuleDot,
                      { backgroundColor: isCurrent ? '#00f0ff' : '#475569' },
                    ]}
                  />
                  <Text
                    style={[
                      styles.capsuleText,
                      isCurrent && styles.capsuleTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {s.server.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* 控制台滚动输出窗口 (荧光黑客极客风格) */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.terminalBody}
        contentContainerStyle={[
          styles.terminalContent,
          isSmallScreen && { paddingVertical: 8 },
        ]}
        showsVerticalScrollIndicator={true}
      >
        {session.logs.map((log, index) => {
          const isPrompt = log.includes('~$');
          const isSuccess = log.includes('[Success]') || log.includes('Connected');
          const isError = log.includes('[Error]') || log.includes('Failed');

          return (
            <Text
              key={index}
              style={[
                styles.logText,
                { fontSize: Math.round(12 * fontSizeScale) },
                isPrompt && styles.logPrompt,
                isSuccess && styles.logSuccess,
                isError && styles.logError,
              ]}
            >
              {log}
            </Text>
          );
        })}
      </ScrollView>

      {/* 快捷常用命令按键栏 */}
      <View style={[styles.shortcutsContainer, isSmallScreen && { paddingVertical: 5 }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {quickShortcuts.map((s, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.keyPill}
              onPress={() => handleSend(s.cmd)}
              activeOpacity={0.7}
            >
              <Text style={styles.keyText}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 底部输入框 */}
      <View style={[styles.inputBar, isSmallScreen && { paddingVertical: 6 }]}>
        <Text style={styles.promptSign}>$</Text>
        <TextInput
          style={styles.commandInput}
          placeholder="输入 Shell 命令 (支持回车执行)..."
          placeholderTextColor="#475569"
          value={cmdInput}
          onChangeText={setCmdInput}
          onSubmitEditing={() => handleSend()}
          returnKeyType="send"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={styles.sendButton}
          onPress={() => handleSend()}
          activeOpacity={0.8}
        >
          <Ionicons name="return-down-back" size={16} color="#08090d" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05060a',
  },
  terminalChromeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#090b12',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  macWindowDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  macDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  chromeTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  chromeTitleText: {
    color: '#f8fafc',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  latencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121726',
    borderWidth: 1,
    borderColor: 'rgba(5, 255, 161, 0.25)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 5,
  },
  latencyPulse: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#05ffa1',
  },
  latencyText: {
    color: '#05ffa1',
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '700',
  },
  multiSessionPillBar: {
    backgroundColor: '#07080f',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  sessionCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#101422',
    borderRadius: 12,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    gap: 6,
  },
  sessionCapsuleActive: {
    backgroundColor: 'rgba(0, 240, 255, 0.12)',
    borderColor: '#00f0ff',
  },
  capsuleDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  capsuleText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  capsuleTextActive: {
    color: '#00f0ff',
    fontWeight: '700',
  },
  terminalBody: {
    flex: 1,
    backgroundColor: '#05060a',
    paddingHorizontal: 12,
  },
  terminalContent: {
    paddingVertical: 12,
  },
  logText: {
    color: '#34d399',
    fontSize: 12,
    lineHeight: 18,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  logPrompt: {
    color: '#00f0ff',
    fontWeight: '600',
  },
  logSuccess: {
    color: '#05ffa1',
    fontWeight: '700',
  },
  logError: {
    color: '#f43f5e',
    fontWeight: '700',
  },
  shortcutsContainer: {
    backgroundColor: '#090c14',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  keyPill: {
    backgroundColor: '#141824',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
    marginRight: 6,
  },
  keyText: {
    color: '#94a3b8',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '600',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0a0d16',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 240, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  promptSign: {
    color: '#00f0ff',
    fontSize: 15,
    fontWeight: '800',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  commandInput: {
    flex: 1,
    color: '#f8fafc',
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    paddingVertical: 4,
  },
  sendButton: {
    backgroundColor: '#00f0ff',
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
