// The jssg runtime types declare the bare `fs` and `path` modules only.
// oxlint-disable-next-line unicorn/prefer-node-protocol
import { readFileSync } from 'fs'
// oxlint-disable-next-line unicorn/prefer-node-protocol
import { dirname, resolve } from 'path'

/**
 * Finds the workspace CLI module package that a source file belongs to.
 *
 * Only packages with the `cli-module` role that are loaded from TypeScript
 * source (`main` pointing at a `.ts` file) are returned. CLI modules published
 * by the Backstage project itself are skipped, since they are built before use.
 */
export function findWorkspaceCliModuleDir(filename: string): string | null {
  let dir = dirname(resolve(filename))
  for (;;) {
    let content: string | undefined
    try {
      content = readFileSync(resolve(dir, 'package.json'), 'utf8')
    } catch {
      content = undefined
    }

    if (content !== undefined) {
      const pkg = JSON.parse(content) as { name?: string; main?: string; backstage?: { role?: string } }
      const isWorkspaceModule =
        pkg.backstage?.role === 'cli-module' &&
        typeof pkg.main === 'string' &&
        pkg.main.endsWith('.ts') &&
        !pkg.name?.startsWith('@backstage/')
      return isWorkspaceModule ? dir : null
    }

    const parent = dirname(dir)
    if (parent === dir) {
      return null
    }
    dir = parent
  }
}
