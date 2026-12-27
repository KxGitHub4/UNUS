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
    { label: 'uptime', cmd: 'uptime' },
    { label: 'free -m', cmd: 'free -m' },
    { label: 'whoami', cmd: 'whoami' },
    { label: 'df -h', cmd: 'df -h' },
    { label: 'clear', cmd: 'clear' },
  ];

  return (
    <View style={styles.container}>
      {/* 顶部多功能导航栏 (包含返回按钮与会话状态) */}
      <View style={[styles.headerBar, isSmallScreen && styles.headerBarSmall]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onGoBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={isSmallScreen ? 18 : 20} color="#38bdf8" />
          <Text style={styles.backText} numberOfLines={1}>
            返回{previousTabLabel}
          </Text>
        </TouchableOpacity>

        <View style={styles.headerTitleBox}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor:
                  session.status === 'connected' ? '#10b981' : '#f59e0b',
              },
            ]}
          />
          <Text style={styles.headerTitle} numberOfLines={1}>
            {session.server.name} ({session.server.username}@{session.server.host})
          </Text>
        </View>

        <TouchableOpacity
          style={styles.closeTabBtn}
          onPress={() => {
            Alert.alert(
              '断开连接',
              `是否断开会话 [${session.server.name}] 并返回？`,
              [
                { text: '取消', style: 'cancel' },
                {
                  text: '确认关闭',
                  style: 'destructive',
                  onPress: () => onCloseSession(session.id),
                },
              ]
            );
          }}
        >
          <Ionicons name="power-outline" size={18} color="#f87171" />
        </TouchableOpacity>
      </View>

      {/* 当存在多个并发连接时，展示会话快速切换条 */}
      {allSessions.length > 1 && (
        <View style={styles.multiSessionBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {allSessions.map((s) => {
              const isCurrent = s.id === session.id;
              return (
                <TouchableOpacity
                  key={s.id}
                  style={[
                    styles.sessionPill,
                    isCurrent && styles.sessionPillActive,
                  ]}
                  onPress={() => onSwitchSession(s.id)}
                >
                  <View
                    style={[
                      styles.pillDot,
                      { backgroundColor: isCurrent ? '#38bdf8' : '#64748b' },
                    ]}
                  />
                  <Text
                    style={[
                      styles.pillText,
                      isCurrent && styles.pillTextActive,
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

      {/* 控制台滚动输出窗口 */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.console}
        contentContainerStyle={[
          styles.consoleContent,
          isSmallScreen && { paddingVertical: 6 },
        ]}
      >
        {session.logs.map((log, index) => (
          <Text
            key={index}
            style={[
              styles.logLine,
              { fontSize: Math.round(12 * fontSizeScale) },
            ]}
          >
            {log}
          </Text>
        ))}
      </ScrollView>

      {/* 快捷常用命令工具栏 */}
      <View style={[styles.shortcutsBar, isSmallScreen && { paddingVertical: 4 }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {quickShortcuts.map((s, idx) => (
            <TouchableOpacity
              key={idx}
              style={[styles.shortcutBtn, isSmallScreen && { paddingVertical: 3, paddingHorizontal: 8 }]}
              onPress={() => handleSend(s.cmd)}
            >
              <Text style={styles.shortcutText}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 交互命令输入栏 */}
      <View style={[styles.inputBar, isSmallScreen && { paddingVertical: 6 }]}>
        <Text style={styles.promptSign}>$</Text>
        <TextInput
          style={styles.textInput}
          placeholder="输入 SSH 命令并回车..."
          placeholderTextColor="#475569"
          value={cmdInput}
          onChangeText={setCmdInput}
          onSubmitEditing={() => handleSend()}
          returnKeyType="send"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={() => handleSend()}>
          <Ionicons name="arrow-up" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#090d16',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    gap: 8,
  },
  headerBarSmall: {
    paddingVertical: 6,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  backText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '600',
  },
  headerTitleBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f8fafc',
  },
  closeTabBtn: {
    padding: 5,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 6,
  },
  multiSessionBar: {
    backgroundColor: '#070a12',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  sessionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: '#0f172a',
    borderRadius: 12,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#1e293b',
    gap: 5,
  },
  sessionPillActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderColor: '#38bdf8',
  },
  pillDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  pillText: {
    fontSize: 11,
    color: '#64748b',
  },
  pillTextActive: {
    color: '#38bdf8',
    fontWeight: '600',
  },
  console: {
    flex: 1,
    backgroundColor: '#020617',
    paddingHorizontal: 12,
  },
  consoleContent: {
    paddingVertical: 10,
  },
  logLine: {
    color: '#34d399',
    fontSize: 12,
    lineHeight: 18,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  shortcutsBar: {
    backgroundColor: '#090d16',
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  shortcutBtn: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
  },
  shortcutText: {
    color: '#94a3b8',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#090d16',
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  promptSign: {
    color: '#38bdf8',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  textInput: {
    flex: 1,
    color: '#f8fafc',
    fontSize: 13,
    paddingVertical: 4,
  },
  sendBtn: {
    backgroundColor: '#2563eb',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
