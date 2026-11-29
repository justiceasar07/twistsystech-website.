export type ChatModelId = 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

export interface ChatRequestPayload {
  message: string;
  history: ChatTurn[];
  model?: ChatModelId;
}

export const ALLOWED_CHAT_MODELS: Record<ChatModelId, { label: string; description: string }> = {
  'gemini-4-hydrogen': {
    label: 'Standard IT Advisor',
    description: 'Balanced diagnostic guidance and service recommendations',
  },
  'gemini-3.1-flash-lite': {
    label: 'Fast Quick-Help',
    description: 'Low-latency answers for quick questions and hours',
  },
};

export const MAX_CHAT_MESSAGE_LENGTH = 1500;
export const MAX_HISTORY_TURNS = 16;

export function resolveChatModel(requested?: string): ChatModelId {
  if (requested === 'gemini-3.1-flash-lite') {
    return 'gemini-3.1-flash-lite';
  }
  return 'gemini-4-hydrogen';
}

export function sanitizeChatHistory(rawHistory: unknown): ChatTurn[] {
  if (!Array.isArray(rawHistory)) return [];
  const cleaned: ChatTurn[] = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;
    if ((role === 'user' || role === 'model') && typeof text === 'string') {
      const trimmed = text.trim();
      if (trimmed.length > 0) {
        cleaned.push({
          role,
          text: trimmed.slice(0, MAX_CHAT_MESSAGE_LENGTH * 2),
        });
      }
    }
  }
  return cleaned.slice(-MAX_HISTORY_TURNS);
}

export function validateChatRequest(payload: unknown): {
  valid: boolean;
  error?: string;
  message: string;
  history: ChatTurn[];
  model: ChatModelId;
} {
  if (!payload || typeof payload !== 'object') {
    return {
      valid: false,
      error: 'Invalid chat request.',
      message: '',
      history: [],
      model: 'gemini-4-hydrogen',
    };
  }

  const rawMessage = (payload as { message?: unknown }).message;
  if (typeof rawMessage !== 'string' || rawMessage.trim().length === 0) {
    return {
      valid: false,
      error: 'Please enter a message before sending.',
      message: '',
      history: [],
      model: 'gemini-4-hydrogen',
    };
  }

  const trimmed = rawMessage.trim();
  if (trimmed.length > MAX_CHAT_MESSAGE_LENGTH) {
    return {
      valid: false,
      error: `Messages must be ${MAX_CHAT_MESSAGE_LENGTH} characters or fewer.`,
      message: '',
      history: [],
      model: 'gemini-4-hydrogen',
    };
  }

  const history = sanitizeChatHistory((payload as { history?: unknown }).history);
  const model = resolveChatModel((payload as { model?: string }).model);

  return {
    valid: true,
    message: trimmed,
    history,
    model,
  };
}
