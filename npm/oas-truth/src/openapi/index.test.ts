import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vite-plus/test'

import { parseOpenAPI } from './index.js'

type OpenAPIInput = Parameters<typeof parseOpenAPI>[0]

describe('parseOpenAPI', () => {
  it.concurrent('should return ok for a valid OpenAPI YAML string', async () => {
    const result = await parseOpenAPI({
      openapi: '3.0.0',
      info: {
        title: 'Test API',
        version: '1.0.0',
      },
      components: {
        schemas: {
          Test: {
            type: 'object',
            required: ['test'],
            properties: {
              test: {
                type: 'string',
              },
            },
          },
        },
      },
      paths: {
        '/test': {
          post: {
            summary: 'Test endpoint',
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/Test',
                  },
                },
              },
            },
            responses: {
              '200': {
                description: 'Successful test',
              },
            },
          },
        },
      },
    } as unknown as OpenAPIInput)
    expect(result.ok).toBe(true)
  })

  it.concurrent('should return err for a completely invalid input', async () => {
    const result = await parseOpenAPI('not yaml nor json' as OpenAPIInput)
    expect(result).toStrictEqual({
      ok: false,
      error:
        'Unsupported input: not yaml nor json (expected a .yaml, .yml, .json or .tsp file, or an http(s) URL)',
    })
  })

  it.concurrent('folds a missing file into err with the reason', async () => {
    const result = await parseOpenAPI('does-not-exist.yaml')
    expect(result).toStrictEqual({ ok: false, error: expect.stringContaining('does-not-exist') })
  })

  it.concurrent('folds a missing TypeSpec file into err', async () => {
    const result = await parseOpenAPI('does-not-exist.tsp')
    expect(result).toStrictEqual({ ok: false, error: expect.any(String) })
  })

  it.concurrent('reads a .yml file', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oas-truth-yml-'))
    const file = path.join(dir, 'openapi.yml')
    fs.writeFileSync(file, 'openapi: 3.1.0\ninfo:\n  title: T\n  version: 1.0.0\npaths: {}\n')
    const result = await parseOpenAPI(file as OpenAPIInput)
    fs.rmSync(dir, { recursive: true, force: true })
    expect(result).toStrictEqual({
      ok: true,
      value: { openapi: '3.1.0', info: { title: 'T', version: '1.0.0' }, paths: {} },
    })
  })

  it.concurrent('returns the bundled document as value (faithful round-trip)', async () => {
    const doc = {
      openapi: '3.0.0',
      info: { title: 'T', version: '1.0.0' },
      paths: {
        '/items': {
          get: { responses: { '200': { description: 'ok' } } },
        },
      },
    }
    const result = await parseOpenAPI(doc as unknown as OpenAPIInput)
    expect(result).toStrictEqual({ ok: true, value: doc })
  })

  it.concurrent('folds an unresolvable URL into err instead of throwing', async () => {
    const result = await parseOpenAPI('http://example.invalid/openapi.json')
    expect(result).toStrictEqual({ ok: false, error: expect.any(String) })
  })

  it.concurrent('rejects an internal-address URL (swagger-parser safe resolver)', async () => {
    const result = await parseOpenAPI('http://127.0.0.1:1/openapi.json')
    expect(result).toStrictEqual({ ok: false, error: expect.any(String) })
  })
})

describe('parseOpenAPI OpenAPI 3.2 (#205)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oas-truth-3-2-'))
  afterAll(() => {
    fs.rmSync(dir, { recursive: true, force: true })
  })

  it.concurrent('reads a 3.2.0 document and hands it back as 3.2.0', async () => {
    const result = await parseOpenAPI({
      openapi: '3.2.0',
      info: { title: 'Example', version: '1' },
      paths: {},
    } as unknown as OpenAPIInput)
    expect(result).toStrictEqual({
      ok: true,
      value: { openapi: '3.2.0', info: { title: 'Example', version: '1' }, paths: {} },
    })
  })

  it.concurrent('bundles the external $ref of a 3.2 file from the file it names', async () => {
    const file = `${dir}/openapi.yaml` as const
    fs.writeFileSync(`${dir}/pet.yaml`, 'type: object\nproperties:\n  name:\n    type: string\n')
    fs.writeFileSync(
      file,
      [
        'openapi: 3.2.1',
        'info: { title: Example, version: "1" }',
        'paths:',
        '  /pets:',
        '    query:',
        '      responses:',
        '        "200":',
        '          description: ok',
        '          content:',
        '            application/json:',
        '              schema: { $ref: "./pet.yaml" }',
      ].join('\n'),
    )
    const result = await parseOpenAPI(file)
    expect(result).toStrictEqual({
      ok: true,
      value: {
        openapi: '3.2.1',
        info: { title: 'Example', version: '1' },
        paths: {
          '/pets': {
            query: {
              responses: {
                '200': {
                  description: 'ok',
                  content: {
                    'application/json': {
                      schema: { type: 'object', properties: { name: { type: 'string' } } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    })
  })

  it.concurrent('keeps what swagger-parser asks of a document: paths or webhooks', async () => {
    const result = await parseOpenAPI({
      openapi: '3.2.0',
      info: { title: 'Example', version: '1' },
    } as unknown as OpenAPIInput)
    expect(result).toStrictEqual({
      ok: false,
      error: expect.stringContaining('is not a valid Openapi API definition'),
    })
  })

  it.concurrent.each(['3.3.0', '4.0.0', '3.2'])(
    'still refuses %s, a version it does not read',
    async (openapi) => {
      const result = await parseOpenAPI({
        openapi,
        info: { title: 'Example', version: '1' },
        paths: {},
      } as unknown as OpenAPIInput)
      expect(result).toStrictEqual({
        ok: false,
        error: expect.stringContaining(`Unsupported OpenAPI version: ${openapi}`),
      })
    },
  )
})

describe('parseOpenAPI pointers that name no component (#203)', () => {
  const body = { type: 'object', required: ['name'], properties: { name: { type: 'string' } } }
  const pointer = '#/paths/~1pets/post/requestBody/content/application~1json/schema'

  it.concurrent('writes the schema a pointer into paths names where the pointer stood', async () => {
    const result = await parseOpenAPI({
      openapi: '3.0.3',
      info: { title: 't', version: '1' },
      paths: {
        '/pets': {
          post: {
            requestBody: {
              content: {
                'application/json': { schema: body },
                'application/x-www-form-urlencoded': { schema: { $ref: pointer } },
              },
            },
            responses: {
              '201': {
                description: 'created',
                content: { 'application/json': { schema: { $ref: pointer } } },
              },
            },
          },
        },
      },
    } as unknown as OpenAPIInput)
    expect(result).toStrictEqual({
      ok: true,
      value: {
        openapi: '3.0.3',
        info: { title: 't', version: '1' },
        paths: {
          '/pets': {
            post: {
              requestBody: {
                content: {
                  'application/json': { schema: body },
                  'application/x-www-form-urlencoded': { schema: body },
                },
              },
              responses: {
                '201': {
                  description: 'created',
                  content: { 'application/json': { schema: body } },
                },
              },
            },
          },
        },
      },
    })
  })

  it.concurrent('declares a schema pointed at inside a component schema as a component', async () => {
    const result = await parseOpenAPI({
      openapi: '3.0.3',
      info: { title: 't', version: '1' },
      paths: {},
      components: {
        schemas: {
          Account: {
            type: 'object',
            properties: { status: { $ref: '#/components/schemas/Account/definitions/status' } },
            definitions: { status: { type: 'string', enum: ['Active', 'Archived'] } },
          },
          Payment: {
            type: 'object',
            properties: { status: { $ref: '#/components/schemas/Account/definitions/status' } },
          },
        },
      },
    } as unknown as OpenAPIInput)
    expect(result).toStrictEqual({
      ok: true,
      value: {
        openapi: '3.0.3',
        info: { title: 't', version: '1' },
        paths: {},
        components: {
          schemas: {
            Account: {
              type: 'object',
              properties: { status: { $ref: '#/components/schemas/AccountStatus' } },
              definitions: { status: { $ref: '#/components/schemas/AccountStatus' } },
            },
            Payment: {
              type: 'object',
              properties: { status: { $ref: '#/components/schemas/AccountStatus' } },
            },
            AccountStatus: { type: 'string', enum: ['Active', 'Archived'] },
          },
        },
      },
    })
  })

  it.concurrent('returns a document without such a pointer as it was bundled', async () => {
    const document = {
      openapi: '3.0.3',
      info: { title: 't', version: '1' },
      paths: {},
      components: {
        schemas: {
          Pet: { type: 'object', properties: { friend: { $ref: '#/components/schemas/Pet' } } },
        },
      },
    }
    const result = await parseOpenAPI(structuredClone(document) as unknown as OpenAPIInput)
    expect(result).toStrictEqual({ ok: true, value: document })
  })
})

describe('parseOpenAPI input check', () => {
  it.concurrent.each(['openapi.txt', 'ftp://example.com/openapi.yaml.gz', ''])(
    'rejects %o before reading it',
    async (value) => {
      const result = await parseOpenAPI(value as OpenAPIInput)
      expect(result).toStrictEqual({
        ok: false,
        error: expect.stringContaining('Unsupported input'),
      })
    },
  )
})

// TypeSpec test
// Temp files live under the system temporary directory (the source tree is read-only when the
// suite runs under Bazel). The TypeSpec compiler resolves `import "@typespec/..."` from the
// node_modules directories above the .tsp file, so the directory gets a link to this package's.
const PACKAGE_DIR = path.resolve(import.meta.dirname, '../..')
const TSP_TEST_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'oas-truth-tsp-'))
fs.symlinkSync(
  path.join(PACKAGE_DIR, 'node_modules'),
  path.join(TSP_TEST_DIR, 'node_modules'),
  'dir',
)
const TSP_TEST_FILE = `${TSP_TEST_DIR}/tmp-spec.tsp` as const
const TSP_TEST_SUBDIR = `${TSP_TEST_DIR}/tmp`

describe('parseOpenAPI TypeSpec', () => {
  beforeEach(() => {
    fs.rmSync(TSP_TEST_FILE, { force: true })
    fs.rmSync(TSP_TEST_SUBDIR, { recursive: true, force: true })
  })
  afterEach(() => {
    fs.rmSync(TSP_TEST_FILE, { force: true })
    fs.rmSync(TSP_TEST_SUBDIR, { recursive: true, force: true })
  })
  afterAll(() => {
    fs.rmSync(TSP_TEST_DIR, { recursive: true, force: true })
  })
  it('typeSpecToOpenAPI not Error', { timeout: 30_000 }, async () => {
    const tmpTsp = `import "@typespec/http";
import "@typespec/rest";
import "@typespec/openapi3";

@service(#{ title: "Widget Service" })
namespace DemoService;
using Rest;
using Http;
using OpenAPI;

model WidgetBase {
  @key id: string;
  weight: int32;
  color: "red" | "blue";
}

enum WidgetKind {
  Heavy,
  Light,
}

model HeavyWidget extends WidgetBase {
  kind: WidgetKind.Heavy;
}

model LightWidget extends WidgetBase {
  kind: WidgetKind.Light;
}

@discriminated
union Widget {
  heavy: HeavyWidget,
  light: LightWidget,
}

@error
model Error {
  code: int32;
  message: string;
}

@get op read(@path id: string): Widget | Error;
`
    fs.writeFileSync(TSP_TEST_FILE, tmpTsp)
    const result = await parseOpenAPI(TSP_TEST_FILE)
    // Matching the whole result prints the compiler's message when the case fails.
    expect(result).toMatchObject({
      ok: true,
      value: {
        openapi: '3.0.0',
        info: { title: 'Widget Service' },
        paths: { '/{id}': { get: expect.any(Object) } },
      },
    })
  })

  it('typeSpecToOpenAPI dir not Error', { timeout: 30_000 }, async () => {
    const tmpTsp = `import "@typespec/http";
import "@typespec/rest";
import "@typespec/openapi3";

@service(#{ title: "Widget Service" })
namespace DemoService;
using Rest;
using Http;
using OpenAPI;

model WidgetBase {
  @key id: string;
  weight: int32;
  color: "red" | "blue";
}

enum WidgetKind {
  Heavy,
  Light,
}

model HeavyWidget extends WidgetBase {
  kind: WidgetKind.Heavy;
}

model LightWidget extends WidgetBase {
  kind: WidgetKind.Light;
}

@discriminated
union Widget {
  heavy: HeavyWidget,
  light: LightWidget,
}

@error
model Error {
  code: int32;
  message: string;
}

@get op read(@path id: string): Widget | Error;
`
    fs.mkdirSync(TSP_TEST_SUBDIR, { recursive: true })
    fs.writeFileSync(`${TSP_TEST_SUBDIR}/tmp-spec.tsp`, tmpTsp)
    const result = await parseOpenAPI(`${TSP_TEST_SUBDIR}/tmp-spec.tsp`)
    expect(result.ok).toBe(true)
  })

  it('typeSpecToOpenAPI Error', { timeout: 10_000 }, async () => {
    const tmpTsp = `import "@typespec`
    fs.writeFileSync(TSP_TEST_FILE, tmpTsp)
    const result = await parseOpenAPI(TSP_TEST_FILE)
    expect(result.ok).toBe(false)
  })

  it('resolves the first document of a @versioned namespace', { timeout: 30_000 }, async () => {
    const tmpTsp = `import "@typespec/http";
import "@typespec/versioning";

using Http;
using Versioning;

@service(#{ title: "Versioned" })
@versioned(Versions)
namespace VersionedService;

enum Versions {
  v1,
  v2,
}

@get op read(): string;
`
    fs.writeFileSync(TSP_TEST_FILE, tmpTsp)
    const result = await parseOpenAPI(TSP_TEST_FILE)
    expect(result).toMatchObject({ ok: true })
  })
})
