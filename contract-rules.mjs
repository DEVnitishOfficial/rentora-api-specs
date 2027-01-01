// Rentora rules that Spectral cannot express by itself. See docs/rules.md.
const ROLES = ['org-owner', 'platform-admin', 'registered']
const METHODS = ['get', 'put', 'post', 'patch', 'delete']

/** Every operation is either public on purpose or names who may call it. */
export function access(paths, _, context) {
  const problems = []
  for (const [path, item] of Object.entries(paths)) {
    for (const method of METHODS.filter((m) => item[m])) {
      const op = item[method]
      const add = (message) => problems.push({ message, path: [...context.path, path, method] })
      const roles = op['x-allowed-roles']
      const open = Array.isArray(op.security) && op.security.length === 0
      const expected = []

      if (path.startsWith('/v1/public/')) {
        if (!open || roles) add('a /v1/public/ operation needs "security: []" and no roles')
        expected.push('429')
      } else {
        if (op.security) add('only /v1/public/ operations may change security')
        if (!Array.isArray(roles) || roles.length === 0) add('x-allowed-roles is missing')
        else if (roles.some((r) => !ROLES.includes(r))) add(`roles must be one of ${ROLES.join(', ')}`)
        if (path.startsWith('/v1/admin/') !== (roles ?? []).includes('platform-admin')) {
          add('platform-admin and /v1/admin/ always go together')
        }
        expected.push('401', '403')
      }
      if (path.includes('{')) expected.push('404')
      if (op.requestBody) expected.push('400', '422')
      for (const status of [...expected, 'default']) {
        if (!op.responses?.[status]) add(`response ${status} is missing`)
      }
    }
  }
  return problems
}

/** The org comes from the token, so only admin paths may name one. */
export function noOrgInput(paths, _, context) {
  const problems = []
  const visit = (node, at) => {
    if (node === null || typeof node !== 'object') return
    if (node.in && node.name && /org_?id/i.test(node.name)) {
      problems.push({ message: 'the org ID must come from the token, not from a parameter', path: at })
    }
    for (const key of Object.keys(node.properties ?? {})) {
      if (/^org_?id$/i.test(key)) {
        problems.push({ message: 'the org ID must come from the token, not from the body', path: at })
      }
    }
    for (const [key, value] of Object.entries(node)) visit(value, [...at, key])
  }
  for (const [path, item] of Object.entries(paths)) {
    if (path.startsWith('/v1/admin/')) continue
    const at = [...context.path, path]
    visit(item.parameters, [...at, 'parameters'])
    for (const method of METHODS.filter((m) => item[m])) {
      visit(item[method].parameters, [...at, method, 'parameters'])
      visit(item[method].requestBody, [...at, method, 'requestBody'])
    }
  }
  return problems
}

/** Recording money twice is the worst bug we can have. */
export function idempotentMoney(paths, _, context) {
  const problems = []
  for (const [path, item] of Object.entries(paths)) {
    if (!item.post || !/\/(payments|deposit-entries|adjustments|leases|rent-changes|end|reverse|readings)$/.test(path)) continue
    const all = [...(item.parameters ?? []), ...(item.post.parameters ?? [])]
    if (!all.some((p) => p.name === 'Idempotency-Key' && p.required)) {
      problems.push({ message: 'Idempotency-Key is required here', path: [...context.path, path, 'post'] })
    }
  }
  return problems
}
