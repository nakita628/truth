import * as z from 'zod'

type _Lengths = {
  max?: string
  min?: string
  nonEmpty?: string
  empty?: string
  exact?: string
  messages?: string
  member?: _Text & unknown
}

type _Text = string

const Text: z.ZodType<_Text> = z.string()

export const Lengths: z.ZodType<_Lengths> = z.object({
  max: z
    .string()
    .check((ctx) => {
      if ([...ctx.value].length > 1)
        ctx.issues.push({
          code: 'too_big',
          maximum: 1,
          origin: 'string',
          inclusive: true,
          input: ctx.value,
        })
    })
    .exactOptional(),
  min: z
    .string()
    .check((ctx) => {
      if ([...ctx.value].length < 2)
        ctx.issues.push({
          code: 'too_small',
          minimum: 2,
          origin: 'string',
          inclusive: true,
          input: ctx.value,
        })
    })
    .exactOptional(),
  nonEmpty: z.string().min(1).exactOptional(),
  empty: z.string().max(0).exactOptional(),
  exact: z
    .string()
    .check((ctx) => {
      if ([...ctx.value].length < 2)
        ctx.issues.push({
          code: 'too_small',
          minimum: 2,
          origin: 'string',
          inclusive: true,
          exact: true,
          input: ctx.value,
        })
    })
    .check((ctx) => {
      if ([...ctx.value].length > 2)
        ctx.issues.push({
          code: 'too_big',
          maximum: 2,
          origin: 'string',
          inclusive: true,
          exact: true,
          input: ctx.value,
        })
    })
    .exactOptional(),
  messages: z
    .string()
    .check((ctx) => {
      if ([...ctx.value].length < 2)
        ctx.issues.push({
          code: 'too_small',
          minimum: 2,
          origin: 'string',
          inclusive: true,
          input: ctx.value,
          message: 'too short',
        })
    })
    .check((ctx) => {
      if ([...ctx.value].length > 3)
        ctx.issues.push({
          code: 'too_big',
          maximum: 3,
          origin: 'string',
          inclusive: true,
          input: ctx.value,
          message: 'too long',
        })
    })
    .exactOptional(),
  member: z
    .intersection(
      z.lazy(() => Text),
      z.any().refine((val) => typeof val !== 'string' || [...val].length <= 1),
    )
    .exactOptional(),
})

export type Lengths = z.infer<typeof Lengths>
