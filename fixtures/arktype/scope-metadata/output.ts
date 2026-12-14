import { scope, type } from 'arktype'

const types = scope({
  Member: [
    {
      userId: ['string.uuid', '@', "The user's id."],
      'invitedBy?': ['Member', '@', 'The member who invited this user.'],
    },
    '@',
    'A person who is a member of the organization.',
  ],
  Organization: [
    [
      {
        name: type('string')
          .narrow(
            (data, ctx) =>
              globalThis.Array.from(data).length >= 1 ||
              ctx.reject({
                code: 'minLength',
                rule: 1,
                actual: globalThis.String(globalThis.Array.from(data).length),
              }),
          )
          .describe('The organization name.'),
        'members?': [['Member[]', '&', 'unknown[] >= 1'], '@', 'The members of the organization.'],
        'parent?': ['Organization', '@', 'An optional parent organization.'],
        'audited?': [
          'Member',
          '&',
          [
            { 'note?': 'string' },
            '&',
            [
              'object',
              ':',
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ],
          ],
        ],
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
    'An organization and its members.',
  ],
}).export()

export const Organization = types.Organization

export type Organization = typeof Organization.infer
