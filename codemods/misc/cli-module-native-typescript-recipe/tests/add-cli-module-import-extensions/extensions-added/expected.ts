import { createCliModule } from '@backstage/cli-node';
import { helper } from './commands/example.ts';
import type { Api } from './apis/index.ts';
import json from './data.json';

export * from './apis/index.ts';
export { default as example } from "./commands/example.ts";

export default createCliModule({
  packageJson: { name: 'example' },
  init: async reg => {
    reg.addCommand({
      path: ['example'],
      description: 'An example command',
      execute: { loader: () => import('./commands/example.ts') },
    });
  },
});
