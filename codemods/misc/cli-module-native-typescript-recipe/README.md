# cli-module-native-typescript-recipe

Makes the TypeScript source of workspace Backstage CLI modules loadable by Node.js with native type stripping, which is how the Backstage CLI loads them. Use it on CLI modules that were scaffolded with `yarn new` before the template was updated, and that fail with `ERR_IMPORT_ATTRIBUTE_MISSING`, `ERR_MODULE_NOT_FOUND` or `ERR_UNSUPPORTED_DIR_IMPORT`.

Only packages with `backstage.role` set to `cli-module` and a `main` that points at a `.ts` file are changed. CLI modules published as `@backstage/*` packages are skipped.

## What it runs

| #   | Local script                                                                                             | Scope                                                                                                                               |
| --- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 1   | [`scripts/add-cli-module-import-extensions.ts`](scripts/add-cli-module-import-extensions.ts)             | Adds `.ts`/`.tsx` extensions, or `/index.ts`, to extensionless relative imports and exports that resolve to an existing source file |
| 2   | [`scripts/replace-cli-module-package-json-import.ts`](scripts/replace-cli-module-package-json-import.ts) | Replaces `import packageJson from '../package.json'` with a `createRequire(import.meta.url)` read                                   |

## Usage

```bash
# Dry-run first

yarn dlx codemod@latest run @backstage/cli-module-native-typescript-recipe \
  --target /path/to/backstage-app \
  --dry-run

# Apply

yarn dlx codemod@latest run @backstage/cli-module-native-typescript-recipe \
  --target /path/to/backstage-app
```

## Running a single script

To run one transform, copy its `js-ast-grep` step from `workflow.yaml` into a minimal workflow, preserving `js_file`, `language`, selectors, and any step options. Point `js_file` at the bundled script, then run `codemod workflow run -w <your-workflow.yaml> --target /path/to/backstage-app --dry-run` before applying.

## AI behavior and review

None. The transforms are deterministic and do not expose an `aiFixup` parameter.

- The `package.json` rewrite only applies to the generated shape, where the imported binding is used once as the shorthand `packageJson` property. Other usages are left untouched; read `package.json` with `createRequire` by hand in that case.
- Imports are only rewritten when the target file exists on disk, so unresolved or generated imports are left as they are.
