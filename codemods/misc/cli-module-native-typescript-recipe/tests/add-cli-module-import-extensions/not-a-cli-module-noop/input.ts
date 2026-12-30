import { createCliModule } from '@backstage/cli-node';
import { helper } from './commands/example';
import type { Api } from './apis';
import json from './data.json';

export * from './apis';
export { default as example } from "./commands/example";

export default createCliModule({
  packageJson: { name: 'example' },
  init: async reg => {
    reg.addCommand({
      path: ['example'],
      description: 'An example command',
      execute: { loader: () => import('./commands/example') },
    });
  },
});
