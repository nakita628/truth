import { scope } from 'arktype'

const types = scope({
  AnimalSchema: {
    name: 'string',
    species: 'string',
    'offspring?': 'AnimalSchema[]',
    '+': 'reject',
  },
  CommentSchema: { author: 'string', text: 'string', 'replies?': 'CommentSchema[]', '+': 'reject' },
  FolderSchema: [
    { name: 'string', 'children?': 'FolderSchema[]', '+': 'reject' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  PersonSchema: {
    name: 'string',
    position: 'string',
    'subordinates?': 'PersonSchema[]',
    '+': 'reject',
  },
  SelfReferencingEntitiesSchema: [
    [
      {
        'animal?': 'AnimalSchema',
        'person?': 'PersonSchema',
        'folder?': 'FolderSchema',
        'comment?': 'CommentSchema',
        '+': 'reject',
      },
      '&',
      [
        'object',
        ':',
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ],
    ],
    '@',
    'Examples of animal, person, folder, and comment structures with self-references.',
  ],
}).export()

export const SelfReferencingEntitiesSchema = types.SelfReferencingEntitiesSchema
