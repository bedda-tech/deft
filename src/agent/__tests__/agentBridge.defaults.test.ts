// Regression: with default settings (retryOnError: 0) the real AgentLoop must
// still call the model. Before the fix, agentBridge passed `undefined` for a
// zero retry setting; AgentLoop then computed `1 + undefined` = NaN attempts
// and never called the provider.

jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('react-native', () => ({
  NativeModules: {},
  Platform: { OS: 'android' },
  AppState: { addEventListener: () => ({ remove: () => {} }), currentState: 'active' },
  Vibration: { vibrate: () => {} },
}));

jest.mock('expo-haptics', () => ({}), { virtual: true });

// The real AgentLoop lazy-requires the accessibility controller; give it an
// empty screen so the loop can reach the model.
jest.mock(
  'react-native-accessibility-controller',
  () => ({
    __esModule: true,
    default: {
      getAccessibilityTree: async () => [],
      takeScreenshot: async () => '',
    },
    getAccessibilityTree: async () => [],
    takeScreenshot: async () => '',
  }),
  { virtual: true },
);

jest.mock('../foregroundService', () => ({
  startForegroundService: jest.fn(),
  updateForegroundService: jest.fn(),
  stopForegroundService: jest.fn(),
  completeForegroundService: jest.fn(),
}));

const mockGenerate = jest.fn(
  async () => '{"name":"task_complete","arguments":{"summary":"ok"}}',
);
jest.mock('../llmBridge', () => ({
  getGenerateFn: () => mockGenerate,
  getGenerateWithImageFn: () => null,
}));

jest.mock('../../store/settingsStore', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const actual = jest.requireActual('../../store/settingsStore');
  return {
    ...actual,
    // Default settings exactly as shipped (retryOnError: 0), minus the wait.
    getSettings: () => ({ ...actual.DEFAULT_SETTINGS, settleMs: 0 }),
  };
});

import { processCommand } from '../agentBridge';
import * as chatStore from '../../store/chatStore';

describe('agentBridge with default settings', () => {
  it('calls the model once for the first command (retryOnError defaults to 0)', async () => {
    await processCommand('open settings');

    expect(mockGenerate).toHaveBeenCalledTimes(1);
    const replies = chatStore.getMessages().filter((m) => m.role === 'agent');
    expect(replies.some((m) => m.text.includes('inference failed'))).toBe(false);
  });
});
