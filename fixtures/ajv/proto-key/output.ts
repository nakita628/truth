import Ajv from 'ajv'

const ajv = new Ajv()

export const schema = {
  type: 'object',
  properties: {
    ['__proto__']: { type: 'object', properties: { a: { type: 'string' } }, required: ['a'] },
    opts: { type: 'object' },
  },
  required: ['__proto__'],
}

export const validate = ajv.compile(schema)
