import { Schema } from 'effect'

const TitleSchema = Schema.String.check(Schema.isMinCodePoints(1)).annotate({
  message: 'Enter a title',
})

export const SurveySchema = Schema.Struct({
  title: TitleSchema.annotateKey({ messageMissingKey: 'Enter a title' }),
  summary: TitleSchema.annotate({ description: 'What the survey is about.' }).annotateKey({
    messageMissingKey: 'Enter a title',
  }),
  body: Schema.String.annotate({ message: 'Enter a body' }).annotateKey({
    messageMissingKey: 'Enter a body',
  }),
  note: Schema.String,
})

export type Survey = typeof SurveySchema.Type
