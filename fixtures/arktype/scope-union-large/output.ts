import { scope } from 'arktype'

const types = scope({
  NodeSchema: [
    [
      [
        [
          [
            ['Kind00Schema', '&', { type: "'KIND_00'" }],
            '|',
            ['Kind01Schema', '&', { type: "'KIND_01'" }],
          ],
          '|',
          [
            ['Kind02Schema', '&', { type: "'KIND_02'" }],
            '|',
            ['Kind03Schema', '&', { type: "'KIND_03'" }],
          ],
        ],
        '|',
        [
          [
            ['Kind04Schema', '&', { type: "'KIND_04'" }],
            '|',
            ['Kind05Schema', '&', { type: "'KIND_05'" }],
          ],
          '|',
          [
            ['Kind06Schema', '&', { type: "'KIND_06'" }],
            '|',
            ['Kind07Schema', '&', { type: "'KIND_07'" }],
          ],
        ],
      ],
      '|',
      [
        [
          [
            ['Kind08Schema', '&', { type: "'KIND_08'" }],
            '|',
            ['Kind09Schema', '&', { type: "'KIND_09'" }],
          ],
          '|',
          [
            ['Kind10Schema', '&', { type: "'KIND_10'" }],
            '|',
            ['Kind11Schema', '&', { type: "'KIND_11'" }],
          ],
        ],
        '|',
        [
          [
            ['Kind12Schema', '&', { type: "'KIND_12'" }],
            '|',
            ['Kind13Schema', '&', { type: "'KIND_13'" }],
          ],
          '|',
          [
            ['Kind14Schema', '&', { type: "'KIND_14'" }],
            '|',
            ['Kind15Schema', '&', { type: "'KIND_15'" }],
          ],
        ],
      ],
    ],
    '|',
    [
      [
        [
          [
            ['Kind16Schema', '&', { type: "'KIND_16'" }],
            '|',
            ['Kind17Schema', '&', { type: "'KIND_17'" }],
          ],
          '|',
          [
            ['Kind18Schema', '&', { type: "'KIND_18'" }],
            '|',
            ['Kind19Schema', '&', { type: "'KIND_19'" }],
          ],
        ],
        '|',
        [
          [
            ['Kind20Schema', '&', { type: "'KIND_20'" }],
            '|',
            ['Kind21Schema', '&', { type: "'KIND_21'" }],
          ],
          '|',
          [
            ['Kind22Schema', '&', { type: "'KIND_22'" }],
            '|',
            ['Kind23Schema', '&', { type: "'KIND_23'" }],
          ],
        ],
      ],
      '|',
      [
        [
          [
            ['Kind24Schema', '&', { type: "'KIND_24'" }],
            '|',
            ['Kind25Schema', '&', { type: "'KIND_25'" }],
          ],
          '|',
          [
            ['Kind26Schema', '&', { type: "'KIND_26'" }],
            '|',
            ['Kind27Schema', '&', { type: "'KIND_27'" }],
          ],
        ],
        '|',
        [
          [
            ['Kind28Schema', '&', { type: "'KIND_28'" }],
            '|',
            ['Kind29Schema', '&', { type: "'KIND_29'" }],
          ],
          '|',
          [
            ['Kind30Schema', '&', { type: "'KIND_30'" }],
            '|',
            ['Kind31Schema', '&', { type: "'KIND_31'" }],
          ],
        ],
      ],
    ],
  ],
  BaseSchema: { id: 'string', name: 'string', 'visible?': 'boolean' },
  Kind00Schema: [
    ['BaseSchema', '&', 'HasChildrenSchema'],
    '&',
    { type: "'KIND_00'", 'field00?': 'number' },
  ],
  Kind01Schema: ['BaseSchema', '&', { type: "'KIND_01'", 'field01?': 'number' }],
  Kind02Schema: ['BaseSchema', '&', { type: "'KIND_02'", 'field02?': 'number' }],
  Kind03Schema: [
    ['BaseSchema', '&', 'HasChildrenSchema'],
    '&',
    { type: "'KIND_03'", 'field03?': 'number' },
  ],
  Kind04Schema: ['BaseSchema', '&', { type: "'KIND_04'", 'field04?': 'number' }],
  Kind05Schema: ['BaseSchema', '&', { type: "'KIND_05'", 'field05?': 'number' }],
  Kind06Schema: [
    ['BaseSchema', '&', 'HasChildrenSchema'],
    '&',
    { type: "'KIND_06'", 'field06?': 'number' },
  ],
  Kind07Schema: ['BaseSchema', '&', { type: "'KIND_07'", 'field07?': 'number' }],
  Kind08Schema: ['BaseSchema', '&', { type: "'KIND_08'", 'field08?': 'number' }],
  Kind09Schema: [
    ['BaseSchema', '&', 'HasChildrenSchema'],
    '&',
    { type: "'KIND_09'", 'field09?': 'number' },
  ],
  Kind10Schema: ['BaseSchema', '&', { type: "'KIND_10'", 'field10?': 'number' }],
  Kind11Schema: ['BaseSchema', '&', { type: "'KIND_11'", 'field11?': 'number' }],
  Kind12Schema: [
    ['BaseSchema', '&', 'HasChildrenSchema'],
    '&',
    { type: "'KIND_12'", 'field12?': 'number' },
  ],
  Kind13Schema: ['BaseSchema', '&', { type: "'KIND_13'", 'field13?': 'number' }],
  Kind14Schema: ['BaseSchema', '&', { type: "'KIND_14'", 'field14?': 'number' }],
  Kind15Schema: [
    ['BaseSchema', '&', 'HasChildrenSchema'],
    '&',
    { type: "'KIND_15'", 'field15?': 'number' },
  ],
  Kind16Schema: ['BaseSchema', '&', { type: "'KIND_16'", 'field16?': 'number' }],
  Kind17Schema: ['BaseSchema', '&', { type: "'KIND_17'", 'field17?': 'number' }],
  Kind18Schema: [
    ['BaseSchema', '&', 'HasChildrenSchema'],
    '&',
    { type: "'KIND_18'", 'field18?': 'number' },
  ],
  Kind19Schema: ['BaseSchema', '&', { type: "'KIND_19'", 'field19?': 'number' }],
  Kind20Schema: ['BaseSchema', '&', { type: "'KIND_20'", 'field20?': 'number' }],
  Kind21Schema: [
    ['BaseSchema', '&', 'HasChildrenSchema'],
    '&',
    { type: "'KIND_21'", 'field21?': 'number' },
  ],
  Kind22Schema: ['BaseSchema', '&', { type: "'KIND_22'", 'field22?': 'number' }],
  Kind23Schema: ['BaseSchema', '&', { type: "'KIND_23'", 'field23?': 'number' }],
  Kind24Schema: [
    ['BaseSchema', '&', 'HasChildrenSchema'],
    '&',
    { type: "'KIND_24'", 'field24?': 'number' },
  ],
  Kind25Schema: ['BaseSchema', '&', { type: "'KIND_25'", 'field25?': 'number' }],
  Kind26Schema: ['BaseSchema', '&', { type: "'KIND_26'", 'field26?': 'number' }],
  Kind27Schema: [
    ['BaseSchema', '&', 'HasChildrenSchema'],
    '&',
    { type: "'KIND_27'", 'field27?': 'number' },
  ],
  Kind28Schema: ['BaseSchema', '&', { type: "'KIND_28'", 'field28?': 'number' }],
  Kind29Schema: ['BaseSchema', '&', { type: "'KIND_29'", 'field29?': 'number' }],
  Kind30Schema: [
    ['BaseSchema', '&', 'HasChildrenSchema'],
    '&',
    { type: "'KIND_30'", 'field30?': 'number' },
  ],
  Kind31Schema: ['BaseSchema', '&', { type: "'KIND_31'", 'field31?': 'number' }],
  HasChildrenSchema: { children: 'NodeSchema[]' },
  DocumentSchema: { root: 'NodeSchema' },
}).export()

export const DocumentSchema = types.DocumentSchema

export type Document = typeof DocumentSchema.infer
