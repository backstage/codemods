import type { Codemod, Edit, SgNode } from 'codemod:ast-grep'
import type TSX from 'codemod:ast-grep/langs/tsx'
import { useMetricAtom } from 'codemod:metrics'

import { findWorkspaceCliModuleDir } from './cli-module-package.ts'

const migrationMetric = useMetricAtom('replace-cli-module-package-json-import')

const CREATE_REQUIRE_IMPORT = "import { createRequire } from 'node:module';\n"

/** Matches `import packageJson from '../package.json'` and returns the binding and path. */
function parsePackageJsonImport(statement: SgNode<TSX>): { name: string; path: string } | null {
  const path = statement.field('source')?.text().slice(1, -1)
  if (path === undefined || !/^(\.\.\/)+package\.json$/.test(path)) {
    return null
  }
  const clause = statement.children().find((child) => child.is('import_clause'))
  const identifiers = clause?.children() ?? []
  const [binding] = identifiers
  if (identifiers.length !== 1 || !binding?.is('identifier')) {
    return null
  }
  return { name: binding.text(), path }
}

const transform: Codemod<TSX> = async (root) => {
  if (findWorkspaceCliModuleDir(root.filename()) === null) {
    return null
  }

  const rootNode = root.root()
  const source = rootNode.text()
  const imports = rootNode.findAll({ rule: { kind: 'import_statement' } })
  const jsonImport = imports.find((statement) => parsePackageJsonImport(statement) !== null)
  const parsed = jsonImport && parsePackageJsonImport(jsonImport)
  const [firstImport] = imports
  if (!jsonImport || !parsed || !firstImport) {
    return null
  }

  // Only rewrite the generated shape, where the binding is used once as a
  // shorthand property such as `createCliModule({ packageJson, ... })`.
  const usages = [
    ...rootNode.findAll({ rule: { kind: 'identifier', regex: `^${parsed.name}$` } }),
    ...rootNode.findAll({ rule: { kind: 'shorthand_property_identifier', regex: `^${parsed.name}$` } }),
  ].filter((node) => node.range().start.index > jsonImport.range().end.index)
  const [shorthand] = usages
  if (usages.length !== 1 || !shorthand?.is('shorthand_property_identifier')) {
    return null
  }

  const indent = source.slice(
    source.lastIndexOf('\n', shorthand.range().start.index) + 1,
    shorthand.range().start.index,
  )
  const edits: Edit[] = [
    shorthand.replace(
      `${parsed.name}: createRequire(import.meta.url)('${parsed.path}') as {\n${indent}  name: string;\n${indent}}`,
    ),
  ]

  const importRange = jsonImport.range()
  if (jsonImport.id() === firstImport.id()) {
    edits.push({
      startPos: importRange.start.index,
      endPos: importRange.end.index,
      insertedText: CREATE_REQUIRE_IMPORT.trimEnd(),
    })
  } else {
    const end = source.charAt(importRange.end.index) === '\n' ? importRange.end.index + 1 : importRange.end.index
    edits.push({ startPos: importRange.start.index, endPos: end, insertedText: '' })
    edits.push({
      startPos: firstImport.range().start.index,
      endPos: firstImport.range().start.index,
      insertedText: CREATE_REQUIRE_IMPORT,
    })
  }

  migrationMetric.increment({ action: 'package-json-import-replaced' })
  const result = await Promise.resolve(rootNode.commitEdits(edits))
  return result
}

export default transform
