import { io, type Socket } from 'socket.io-client';

let socketInstance: Socket | null = null;

export function getSocket(): Socket {
  if (!socketInstance) {
    socketInstance = io({
      autoConnect: true,
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 12,
      reconnectionDelay: 600,
    });
  }
  return socketInstance;
}

const TOKEN_KEY = 'rb_player_token';
const NAME_KEY = 'rb_player_name';
const COLOR_KEY = 'rb_player_color';
const LOW_POWER_KEY = 'rb_low_power';

export function getOrCreatePlayerToken(): string {
  try {
    let token = localStorage.getItem(TOKEN_KEY);
    if (!token || token.length < 6) {
      token =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `tok_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(TOKEN_KEY, token);
    }
    return token;
  } catch {
    return `tok_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function loadSavedName(): string {
  try {
    return localStorage.getItem(NAME_KEY) || '';
  } catch {
    return '';
  }
}

export function saveName(name: string): void {
  try {
    localStorage.setItem(NAME_KEY, name);
  } catch {
    // ignore
  }
}

export function loadSavedColor(): string {
  try {
    return localStorage.getItem(COLOR_KEY) || '#3B82F6';
  } catch {
    return '#3B82F6';
  }
}

export function saveColor(color: string): void {
  try {
    localStorage.setItem(COLOR_KEY, color);
  } catch {
    // ignore
  }
}

export function loadLowPower(): boolean {
  try {
    return localStorage.getItem(LOW_POWER_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveLowPower(val: boolean): void {
  try {
    localStorage.setItem(LOW_POWER_KEY, val ? '1' : '0');
  } catch {
    // ignore
  }
}
