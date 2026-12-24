export type AuthType = 'password' | 'privateKey';

export interface ServerConfig {
  id: string;
  name: string;
  host: string;
  port: number;
  username: string;
  authType: AuthType;
  password?: string;
  privateKey?: string;
  tagColor?: string;
  createdAt: number;
}

export type SessionStatus = 'connecting' | 'connected' | 'error' | 'disconnected';

export interface SshSession {
  id: string;
  server: ServerConfig;
  status: SessionStatus;
  logs: string[];
  connectedAt: number;
  latencyMs: number;
  lastCommand?: string;
}

export type BaseTabId = 'servers' | 'status' | 'settings';

export interface TabItem {
  id: string;
  type: 'base' | 'session';
  baseTabId?: BaseTabId;
  sessionId?: string;
  title: string;
  iconName: string;
  badge?: string;
  closable?: boolean;
}

export interface AppSettings {
  enabledBaseTabs: BaseTabId[]; // 用户自定义显示的 Tab: 必须包含 'settings'
  fontSize: number;
  theme: 'dark' | 'matrix' | 'cyberpunk';
  keepAliveSec: number;
}
