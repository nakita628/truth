import { Schema } from 'effect'

type _Survey = {
  readonly title: _Title
  readonly summary: _Title
  readonly body: string
  readonly note: string
}

type _Title = string

const Title: Schema.Schema<_Title> = Schema.String.check(Schema.isMinCodePoints(1)).annotate({
  message: 'Enter a title',
})

export const Survey: Schema.Schema<_Survey> = Schema.Struct({
  title: Schema.suspend(() => Title).annotateKey({ messageMissingKey: 'Enter a title' }),
  summary: Schema.suspend(() => Title)
    .annotate({ description: 'What the survey is about.' })
    .annotateKey({ messageMissingKey: 'Enter a title' }),
  body: Schema.String.annotate({ message: 'Enter a body' }).annotateKey({
    messageMissingKey: 'Enter a body',
  }),
  note: Schema.String,
})

export type Survey = typeof Survey.Type
