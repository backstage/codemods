// The jssg runtime types declare the bare `fs` and `path` modules only.
// oxlint-disable-next-line unicorn/prefer-node-protocol
import { statSync } from 'fs'
// oxlint-disable-next-line unicorn/prefer-node-protocol
import { dirname, extname, resolve } from 'path'

import type { Codemod, Edit, SgNode } from 'codemod:ast-grep'
import type TSX from 'codemod:ast-grep/langs/tsx'
import { useMetricAtom } from 'codemod:metrics'

import { findWorkspaceCliModuleDir } from './cli-module-package.ts'

const migrationMetric = useMetricAtom('add-cli-module-import-extensions')

const KNOWN_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx', '.json', '.cjs', '.mjs'])

function isFile(path: string): boolean {
  try {
    return statSync(path).isFile()
  } catch {
    return false
  }
}

/** Resolves an extensionless relative specifier the way Node.js needs it spelled out. */
function withExtension(fileDir: string, specifier: string): string | null {
  if (!specifier.startsWith('.') || specifier.endsWith('/') || KNOWN_EXTENSIONS.has(extname(specifier))) {
    return null
  }

  const target = resolve(fileDir, specifier)
  for (const ext of ['.ts', '.tsx']) {
    if (isFile(`${target}${ext}`)) {
      return `${specifier}${ext}`
    }
  }
  for (const ext of ['.ts', '.tsx']) {
    if (isFile(resolve(target, `index${ext}`))) {
      return `${specifier}/index${ext}`
    }
  }
  return null
}

/** The string literals of `import ... from`, `export ... from` and `import()`. */
function findSpecifierStrings(rootNode: SgNode<TSX>): SgNode<TSX>[] {
  const strings: SgNode<TSX>[] = []

  for (const statement of rootNode.findAll({
    rule: { any: [{ kind: 'import_statement' }, { kind: 'export_statement' }] },
  })) {
    const source = statement.field('source')
    if (source?.is('string')) {
      strings.push(source)
    }
  }

  for (const call of rootNode.findAll({ rule: { kind: 'call_expression' } })) {
    if (call.field('function')?.text() !== 'import') {
      continue
    }
    const first = call
      .field('arguments')
      ?.children()
      .find((child) => child.is('string'))
    if (first) {
      strings.push(first)
    }
  }

  return strings
}

const transform: Codemod<TSX> = async (root) => {
  const filename = root.filename()
  if (findWorkspaceCliModuleDir(filename) === null) {
    return null
  }

  const rootNode = root.root()
  const fileDir = dirname(resolve(filename))
  const edits: Edit[] = []

  for (const literal of findSpecifierStrings(rootNode)) {
    const text = literal.text()
    const quote = text.charAt(0)
    const fixed = withExtension(fileDir, text.slice(1, -1))
    if (fixed !== null) {
      edits.push(literal.replace(`${quote}${fixed}${quote}`))
      migrationMetric.increment({ action: 'extension-added' })
    }
  }

  if (edits.length === 0) {
    return null
  }

  const result = await Promise.resolve(rootNode.commitEdits(edits))
  return result
}

export default transform
