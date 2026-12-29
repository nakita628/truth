import * as z from 'zod'

export const RequestSchema = z.object({
  closed: z
    .tuple([z.string().optional()], {
      error: (issue) => (issue.code === 'too_big' ? 'extra' : undefined),
    })
    .exactOptional(),
  rest: (() => {
    const Schema = z.tuple([z.string().optional()], z.number())
    return z
      .unknown()
      .check((ctx) => {
        const result = Schema.safeParse(ctx.value)
        if (!result.success) {
          for (const issue of result.error.issues) {
            if (issue.code === 'invalid_type') {
              ctx.issues.push({
                ...issue,
                input: issue.input,
                message: globalThis.Number(issue.path[0]) >= 1 ? 'extra' : issue.message,
              })
            } else if (issue.code === 'too_big') {
              ctx.issues.push({
                ...issue,
                input: issue.input,
                message: globalThis.Number(issue.path[0]) >= 1 ? 'extra' : issue.message,
              })
            } else if (issue.code === 'too_small') {
              ctx.issues.push({
                ...issue,
                input: issue.input,
                message: globalThis.Number(issue.path[0]) >= 1 ? 'extra' : issue.message,
              })
            } else if (issue.code === 'invalid_format') {
              ctx.issues.push({
                ...issue,
                input: issue.input,
                message: globalThis.Number(issue.path[0]) >= 1 ? 'extra' : issue.message,
              })
            } else if (issue.code === 'not_multiple_of') {
              ctx.issues.push({
                ...issue,
                input: issue.input,
                message: globalThis.Number(issue.path[0]) >= 1 ? 'extra' : issue.message,
              })
            } else if (issue.code === 'unrecognized_keys') {
              ctx.issues.push({
                ...issue,
                input: issue.input,
                message: globalThis.Number(issue.path[0]) >= 1 ? 'extra' : issue.message,
              })
            } else if (issue.code === 'invalid_union') {
              ctx.issues.push({
                ...issue,
                input: issue.input,
                message: globalThis.Number(issue.path[0]) >= 1 ? 'extra' : issue.message,
              })
            } else if (issue.code === 'invalid_key') {
              ctx.issues.push({
                ...issue,
                input: issue.input,
                message: globalThis.Number(issue.path[0]) >= 1 ? 'extra' : issue.message,
              })
            } else if (issue.code === 'invalid_element') {
              ctx.issues.push({
                ...issue,
                input: issue.input,
                message: globalThis.Number(issue.path[0]) >= 1 ? 'extra' : issue.message,
              })
            } else if (issue.code === 'invalid_value') {
              ctx.issues.push({
                ...issue,
                input: issue.input,
                message: globalThis.Number(issue.path[0]) >= 1 ? 'extra' : issue.message,
              })
            } else if (issue.code === 'custom') {
              ctx.issues.push({
                ...issue,
                input: issue.input,
                message: globalThis.Number(issue.path[0]) >= 1 ? 'extra' : issue.message,
              })
            }
          }
        }
      })
      .pipe(Schema)
  })().exactOptional(),
  unevaluated: z
    .tuple([z.string().optional()], {
      error: (issue) => (issue.code === 'too_big' ? 'extra' : undefined),
    })
    .exactOptional(),
  node: z.tuple([z.string().optional()], { error: 'extra' }).exactOptional(),
  most: z
    .tuple([z.string().optional()], {
      error: (issue) => (issue.code === 'too_big' ? 'extra' : undefined),
    })
    .exactOptional(),
})

export type RequestType = z.infer<typeof RequestSchema>
