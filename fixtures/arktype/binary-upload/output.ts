import { type } from 'arktype'

export const Upload = type({ file: 'File' })

export type Upload = typeof Upload.infer
