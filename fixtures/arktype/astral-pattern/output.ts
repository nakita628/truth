import { type } from 'arktype'

export const Astral = type({
  'text?': type('string').and(/^[😀-😂]+$/u),
  'keys?': type({}).narrow((data) =>
    ((re) => Object.keys(data).every((key) => re.test(key)))(new RegExp('^[😀-😂]+$', 'u')),
  ),
})

export type Astral = typeof Astral.infer
