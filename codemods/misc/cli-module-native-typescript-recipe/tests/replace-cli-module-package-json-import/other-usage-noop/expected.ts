import { createCliModule } from '@backstage/cli-node';
import packageJson from '../package.json';

console.log(packageJson.version);

export default createCliModule({
  packageJson,
  init: async () => {},
});
