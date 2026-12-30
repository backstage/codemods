import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { parse } from 'yaml'

test('cli-module-native-typescript-recipe runs the import extension step before the package.json step', () => {
  const workflow = parse(readFileSync('workflow.yaml', 'utf8'))
  assert.deepEqual(
    workflow.nodes.map((node) => node.id),
    ['apply-recipe'],
  )
  const transforms = workflow.nodes[0].steps.map((step) => step['js-ast-grep'])
  assert.deepEqual(
    transforms.map((step) => step.js_file),
    ['scripts/add-cli-module-import-extensions.ts', 'scripts/replace-cli-module-package-json-import.ts'],
  )
  for (const step of transforms) {
    assert.equal(step.language, 'tsx')
    assert.deepEqual(step.include, ['**/*.ts', '**/*.tsx'])
    assert.ok(step.exclude.includes('**/node_modules/**'))
  }
})
