---
'@backstage/cli-module-native-typescript-recipe': minor
---

Added a recipe that updates workspace Backstage CLI modules so that Node.js can load their TypeScript source directly. It adds explicit file extensions to relative imports and replaces the `package.json` import with a `createRequire` based read.
