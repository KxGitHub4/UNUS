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

interface Props {
  session: SshSession;
  onSendCommand: (sessionId: string, cmd: string) => void;
  onCloseSession: (sessionId: string) => void;
}

export const SshTerminalScreen: React.FC<Props> = ({
  session,
  onSendCommand,
  onCloseSession,
}) => {
  const [cmdInput, setCmdInput] = useState('');
  const scrollViewRef = useRef<React.ElementRef<typeof ScrollView>>(null);

  useEffect(() => {
    // Auto scroll to bottom when logs change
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
      {/* 终端顶部操作栏 */}
      <View style={styles.headerBar}>
        <View style={styles.headerInfo}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor:
                  session.status === 'connected' ? '#10b981' : '#f59e0b',
              },
            ]}
          />
          <View>
            <Text style={styles.headerTitle}>
              {session.server.name} ({session.server.username}@{session.server.host})
            </Text>
            <Text style={styles.headerMeta}>
              状态: {session.status} | 延迟: {session.latencyMs}ms | 端口: {session.server.port}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.closeTabBtn}
          onPress={() => {
            Alert.alert(
              '断开连接',
              `是否断开并关闭当前 Tab [${session.server.name}]？`,
              [
                { text: '取消', style: 'cancel' },
                {
                  text: '确认关闭 Tab',
                  style: 'destructive',
                  onPress: () => onCloseSession(session.id),
                },
              ]
            );
          }}
        >
          <Ionicons name="close-circle-outline" size={20} color="#f87171" />
        </TouchableOpacity>
      </View>

      {/* 控制台滚动输出窗口 */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.console}
        contentContainerStyle={styles.consoleContent}
      >
        {session.logs.map((log, index) => (
          <Text key={index} style={styles.logLine}>
            {log}
          </Text>
        ))}
      </ScrollView>

      {/* 快捷常用命令工具栏 */}
      <View style={styles.shortcutsBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {quickShortcuts.map((s, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.shortcutBtn}
              onPress={() => handleSend(s.cmd)}
            >
              <Text style={styles.shortcutText}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 交互命令输入栏 */}
      <View style={styles.inputBar}>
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
  },
  headerInfo: {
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
  headerTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#f8fafc',
  },
  headerMeta: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  closeTabBtn: {
    padding: 6,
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
