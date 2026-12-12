import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

// The model is only used to record agent.act steps locally
// (DEEPSEEK_API_KEY in the environment). CI replays the committed
// recordings in .e2e/cache/ with --strict-cache and needs no key.
const deepseek = createOpenAICompatible({
  name: 'deepseek',
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY ?? '',
});

export default {
  agents: {
    default: {
      model: deepseek('deepseek-flash'),
      system: 'You are a thorough QA agent. Verify every outcome.',
    },
  },
  targets: [{
    engine: web(),
    app: {
      url: 'http://127.0.0.1:0',
      command: {
        executable: 'node',
        args: ['tests/e2e/serve.mjs'],
        env: { PORT: '{port}' },
      },
    },
  }],
} satisfies E2EConfig;
