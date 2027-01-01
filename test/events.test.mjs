import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import Ajv from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const read = (file) => JSON.parse(readFileSync(`events/${file}`, 'utf8'))
const types = readdirSync('events').filter((f) => f !== 'subscriptions.json').map((f) => f.replace('.json', ''))
const ajv = addFormats(new Ajv({ allErrors: true }))

for (const type of types) {
  test(type, () => {
    const schema = read(`${type}.json`)
    const valid = ajv.compile(schema)
    const [example] = schema.examples
    assert.equal(schema.title, type)
    assert.ok(valid(example), ajv.errorsText(valid.errors))

    // Personal data must never fit into an event.
    for (const field of ['name', 'phone', 'email', 'address']) {
      assert.ok(!valid({ ...example, data: { ...example.data, [field]: 'x' } }), `${field} was accepted`)
    }
  })
}

test('each event is received by someone, and each subscription exists', () => {
  const wanted = Object.values(read('subscriptions.json')).flat()
  assert.deepEqual([...new Set(wanted)].sort(), [...types].sort())
})
