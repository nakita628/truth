import { Schema } from 'effect'

type _Survey = { readonly title: _Title; readonly body: string; readonly note: string }

type _Title = string

const Title: Schema.Schema<_Title> = Schema.String.check(Schema.isMinCodePoints(1)).annotate({
  message: 'Enter a title',
})

export const Survey: Schema.Schema<_Survey> = Schema.Struct({
  title: Schema.suspend(() => Title),
  body: Schema.String.annotate({ message: 'Enter a body' }),
  note: Schema.String,
})

export type Survey = typeof Survey.Type
