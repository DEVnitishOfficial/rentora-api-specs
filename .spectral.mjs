import { oas } from '@stoplight/spectral-rulesets'
import { falsy, pattern } from '@stoplight/spectral-functions'
import { access, idempotentMoney, noOrgInput } from './contract-rules.mjs'

const error = (given, then, description) => ({ severity: 'error', description, given, then, message: '{{error}}' })

export default {
  extends: [[oas, 'recommended']],
  rules: {
    'info-contact': 'off',
    'operation-description': 'off', // the summary is enough when it says everything
    'rentora-access': error('$.paths', { function: access }, 'Public on purpose, or named roles'),
    'rentora-org-from-token': error('$.paths', { function: noOrgInput }, 'No org ID in the input'),
    'rentora-idempotent-money': error('$.paths', { function: idempotentMoney }, 'Double taps are safe'),
    'rentora-no-decimals': {
      severity: 'error',
      description: 'Decimals lose money. Use whole paise',
      message: 'use integer, not number',
      given: "$..[?(@ && @.type === 'number')]",
      then: { function: falsy },
    },
    'rentora-versioned-paths': {
      severity: 'error',
      description: 'Every path starts with its version',
      message: 'the path must start with /v1/',
      given: '$.paths[*]~',
      then: { function: pattern, functionOptions: { match: '^/v1/' } },
    },
  },
}
