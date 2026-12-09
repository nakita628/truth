import { scope } from 'arktype'

const types = scope({
  Node: [
    [
      [
        [
          [['Kind00', '&', { type: "'KIND_00'" }], '|', ['Kind01', '&', { type: "'KIND_01'" }]],
          '|',
          [['Kind02', '&', { type: "'KIND_02'" }], '|', ['Kind03', '&', { type: "'KIND_03'" }]],
        ],
        '|',
        [
          [['Kind04', '&', { type: "'KIND_04'" }], '|', ['Kind05', '&', { type: "'KIND_05'" }]],
          '|',
          [['Kind06', '&', { type: "'KIND_06'" }], '|', ['Kind07', '&', { type: "'KIND_07'" }]],
        ],
      ],
      '|',
      [
        [
          [['Kind08', '&', { type: "'KIND_08'" }], '|', ['Kind09', '&', { type: "'KIND_09'" }]],
          '|',
          [['Kind10', '&', { type: "'KIND_10'" }], '|', ['Kind11', '&', { type: "'KIND_11'" }]],
        ],
        '|',
        [
          [['Kind12', '&', { type: "'KIND_12'" }], '|', ['Kind13', '&', { type: "'KIND_13'" }]],
          '|',
          [['Kind14', '&', { type: "'KIND_14'" }], '|', ['Kind15', '&', { type: "'KIND_15'" }]],
        ],
      ],
    ],
    '|',
    [
      [
        [
          [['Kind16', '&', { type: "'KIND_16'" }], '|', ['Kind17', '&', { type: "'KIND_17'" }]],
          '|',
          [['Kind18', '&', { type: "'KIND_18'" }], '|', ['Kind19', '&', { type: "'KIND_19'" }]],
        ],
        '|',
        [
          [['Kind20', '&', { type: "'KIND_20'" }], '|', ['Kind21', '&', { type: "'KIND_21'" }]],
          '|',
          [['Kind22', '&', { type: "'KIND_22'" }], '|', ['Kind23', '&', { type: "'KIND_23'" }]],
        ],
      ],
      '|',
      [
        [
          [['Kind24', '&', { type: "'KIND_24'" }], '|', ['Kind25', '&', { type: "'KIND_25'" }]],
          '|',
          [['Kind26', '&', { type: "'KIND_26'" }], '|', ['Kind27', '&', { type: "'KIND_27'" }]],
        ],
        '|',
        [
          [['Kind28', '&', { type: "'KIND_28'" }], '|', ['Kind29', '&', { type: "'KIND_29'" }]],
          '|',
          [['Kind30', '&', { type: "'KIND_30'" }], '|', ['Kind31', '&', { type: "'KIND_31'" }]],
        ],
      ],
    ],
  ],
  Base: { id: 'string', name: 'string', 'visible?': 'boolean' },
  Kind00: [['Base', '&', 'HasChildren'], '&', { type: "'KIND_00'", 'field00?': 'number' }],
  Kind01: ['Base', '&', { type: "'KIND_01'", 'field01?': 'number' }],
  Kind02: ['Base', '&', { type: "'KIND_02'", 'field02?': 'number' }],
  Kind03: [['Base', '&', 'HasChildren'], '&', { type: "'KIND_03'", 'field03?': 'number' }],
  Kind04: ['Base', '&', { type: "'KIND_04'", 'field04?': 'number' }],
  Kind05: ['Base', '&', { type: "'KIND_05'", 'field05?': 'number' }],
  Kind06: [['Base', '&', 'HasChildren'], '&', { type: "'KIND_06'", 'field06?': 'number' }],
  Kind07: ['Base', '&', { type: "'KIND_07'", 'field07?': 'number' }],
  Kind08: ['Base', '&', { type: "'KIND_08'", 'field08?': 'number' }],
  Kind09: [['Base', '&', 'HasChildren'], '&', { type: "'KIND_09'", 'field09?': 'number' }],
  Kind10: ['Base', '&', { type: "'KIND_10'", 'field10?': 'number' }],
  Kind11: ['Base', '&', { type: "'KIND_11'", 'field11?': 'number' }],
  Kind12: [['Base', '&', 'HasChildren'], '&', { type: "'KIND_12'", 'field12?': 'number' }],
  Kind13: ['Base', '&', { type: "'KIND_13'", 'field13?': 'number' }],
  Kind14: ['Base', '&', { type: "'KIND_14'", 'field14?': 'number' }],
  Kind15: [['Base', '&', 'HasChildren'], '&', { type: "'KIND_15'", 'field15?': 'number' }],
  Kind16: ['Base', '&', { type: "'KIND_16'", 'field16?': 'number' }],
  Kind17: ['Base', '&', { type: "'KIND_17'", 'field17?': 'number' }],
  Kind18: [['Base', '&', 'HasChildren'], '&', { type: "'KIND_18'", 'field18?': 'number' }],
  Kind19: ['Base', '&', { type: "'KIND_19'", 'field19?': 'number' }],
  Kind20: ['Base', '&', { type: "'KIND_20'", 'field20?': 'number' }],
  Kind21: [['Base', '&', 'HasChildren'], '&', { type: "'KIND_21'", 'field21?': 'number' }],
  Kind22: ['Base', '&', { type: "'KIND_22'", 'field22?': 'number' }],
  Kind23: ['Base', '&', { type: "'KIND_23'", 'field23?': 'number' }],
  Kind24: [['Base', '&', 'HasChildren'], '&', { type: "'KIND_24'", 'field24?': 'number' }],
  Kind25: ['Base', '&', { type: "'KIND_25'", 'field25?': 'number' }],
  Kind26: ['Base', '&', { type: "'KIND_26'", 'field26?': 'number' }],
  Kind27: [['Base', '&', 'HasChildren'], '&', { type: "'KIND_27'", 'field27?': 'number' }],
  Kind28: ['Base', '&', { type: "'KIND_28'", 'field28?': 'number' }],
  Kind29: ['Base', '&', { type: "'KIND_29'", 'field29?': 'number' }],
  Kind30: [['Base', '&', 'HasChildren'], '&', { type: "'KIND_30'", 'field30?': 'number' }],
  Kind31: ['Base', '&', { type: "'KIND_31'", 'field31?': 'number' }],
  HasChildren: { children: 'Node[]' },
  Document: { root: 'Node' },
}).export()

export const Document = types.Document

export type Document = typeof Document.infer
