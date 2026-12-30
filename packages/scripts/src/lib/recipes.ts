import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

function subdirectories(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
}

/** Published recipes: one per version, plus every nested recipe under misc. */
export function recipeDirs(root = 'codemods'): string[] {
  return subdirectories(root)
    .flatMap((name) =>
      name === 'misc' ? subdirectories(join(root, name)).map((nested) => join(root, name, nested)) : [join(root, name)],
    )
    .filter((directory) => existsSync(join(directory, 'package.json')))
    .sort()
}

/** Package root for a changed file in either supported recipe layout. */
export function recipeDirForFile(file: string): string {
  const parts = file.replaceAll('\\', '/').split('/')
  return parts.slice(0, parts[1] === 'misc' ? 3 : 2).join('/')
}
