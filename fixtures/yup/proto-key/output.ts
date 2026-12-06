import * as yup from 'yup'

export const Proto = yup.object({
  ['__proto__']: yup.object({ a: yup.string().required() }).required(),
  opts: yup.object({}),
})

export type Proto = yup.InferType<typeof Proto>
