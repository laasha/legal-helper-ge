// FIX: Explicitly extend vitest's `expect` with jest-dom matchers to resolve type errors.
import { expect, vi } from 'vitest';
import * as matchers from '@testing-library/jest-dom/matchers';

expect.extend(matchers);

// Mock Browser APIs
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

Object.defineProperty(window, 'SpeechRecognition', {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    start: vi.fn(),
    stop: vi.fn(),
    onresult: null,
    onerror: null,
    onend: null,
  })),
});

Object.defineProperty(window, 'webkitSpeechRecognition', {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    start: vi.fn(),
    stop: vi.fn(),
    onresult: null,
    onerror: null,
    onend: null,
  })),
});


// Mock external modules
vi.mock('@google/genai', () => ({
  GoogleGenAI: vi.fn(() => ({
    chats: {
      create: vi.fn(() => ({
        sendMessage: vi.fn().mockResolvedValue({ text: 'Mock AI response.' }),
      })),
    },
    models: {
        generateContent: vi.fn().mockResolvedValue({ text: '{"ok": true, "title": "Mock Title", "preview_html": "<div>Mock HTML</div>", "plain_text": "Mock Text"}'})
    }
  })),
  Type: {
    OBJECT: 'OBJECT',
    STRING: 'STRING',
    BOOLEAN: 'BOOLEAN',
    ARRAY: 'ARRAY',
  }
}));

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: null,
    loading: false,
    login: vi.fn(),
    signup: vi.fn(),
    logout: vi.fn(),
  }),
}));

vi.mock('../services/firestoreService', () => ({
  getProfile: vi.fn().mockResolvedValue({}),
  getContractors: vi.fn().mockResolvedValue([]),
  getAllDocuments: vi.fn().mockResolvedValue([]),
  getProjects: vi.fn().mockResolvedValue([]),
  addProject: vi.fn().mockResolvedValue('new-project-id'),
  addHistoryItem: vi.fn().mockResolvedValue('new-doc-id'),
  deleteDocument: vi.fn().mockResolvedValue(undefined),
  moveDocument: vi.fn().mockResolvedValue(undefined),
  saveProfile: vi.fn().mockResolvedValue(undefined),
  saveContractors: vi.fn().mockResolvedValue(undefined),
  clearHistory: vi.fn().mockResolvedValue(undefined),
  addDocumentRequest: vi.fn().mockResolvedValue(undefined),
}));