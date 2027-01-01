import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'

test('every Rentora rule catches a bad contract', () => {
  const cli = 'node_modules/@stoplight/spectral-cli/dist/index.js'
  const run = spawnSync(process.execPath, [cli, 'lint', 'test/broken.yaml', '-f', 'json', '-q'], { encoding: 'utf8' })
  const found = JSON.parse(run.stdout)
  const has = (code, text) =>
    assert.ok(found.some((p) => p.code === code && p.message.includes(text)), `${code}: ${text}`)

  has('rentora-access', 'x-allowed-roles is missing')
  has('rentora-access', 'only /v1/public/')
  for (const status of ['400', '401', '403', '404', '422', 'default']) has('rentora-access', `response ${status} `)
  has('rentora-org-from-token', 'not from a parameter')
  has('rentora-org-from-token', 'not from the body')
  has('rentora-idempotent-money', 'Idempotency-Key')
  has('rentora-no-decimals', 'integer')
  has('rentora-versioned-paths', '/v1/')
  assert.equal(run.status, 1)
})
