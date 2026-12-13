import { execFileSync } from 'node:child_process'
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

describe('parseOpenAPI hands back what swagger-parser returns', () => {
  it.concurrent('refuses a version swagger-parser refuses', async () => {
    const result = await parseOpenAPI({
      openapi: '3.2.0',
      info: { title: 'Example', version: '1' },
      paths: {},
    } as unknown as OpenAPIInput)
    expect(result).toStrictEqual({
      ok: false,
      error:
        'Unsupported OpenAPI version: 3.2.0. Swagger Parser only supports versions 3.1.0, 3.1.1, 3.1.2, 3.0.0, 3.0.1, 3.0.2, 3.0.3, 3.0.4',
    })
  })

  it.concurrent('leaves a pointer that names no component as it is written', async () => {
    const document = {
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
        },
      },
    }
    const result = await parseOpenAPI(structuredClone(document) as unknown as OpenAPIInput)
    expect(result).toStrictEqual({ ok: true, value: document })
  })
})

describe('parseOpenAPI hands back a document the OpenAPI type describes', () => {
  // The promise is in the type, so it is checked by compiling a consumer against it. The files
  // go to the system temporary directory (the source tree is read-only under Bazel) and import
  // the model by its absolute path; the link lets tsc find `@types/node` for the model's imports.
  const typesDir = fs.mkdtempSync(path.join(os.tmpdir(), 'oas-truth-types-'))
  fs.symlinkSync(
    path.resolve(import.meta.dirname, '../../node_modules'),
    path.join(typesDir, 'node_modules'),
    'dir',
  )
  const header = `import type { OpenAPI, Operation } from ${JSON.stringify(path.join(import.meta.dirname, 'index.js'))}\ndeclare const document: OpenAPI\ndeclare const operation: Operation\n`

  afterAll(() => {
    fs.rmSync(typesDir, { recursive: true, force: true })
  })

  function typecheck(fileName: string, body: string) {
    const file = path.join(typesDir, fileName)
    fs.writeFileSync(file, `${header}${body}\n`)
    try {
      execFileSync(
        path.resolve(import.meta.dirname, '../../node_modules/typescript/bin/tsc'),
        [
          '--pretty',
          'false',
          '--ignoreConfig',
          '--noEmit',
          '--strict',
          '--noUncheckedIndexedAccess',
          '--exactOptionalPropertyTypes',
          '--skipLibCheck',
          '--module',
          'nodenext',
          '--moduleResolution',
          'nodenext',
          '--target',
          'es2022',
          '--types',
          'node',
          file,
        ],
        { encoding: 'utf8', cwd: typesDir },
      )
      return ''
    } catch (error) {
      return error instanceof Error && 'stdout' in error ? String(error.stdout) : String(error)
    }
  }

  it.concurrent.each([
    [
      'a specification extension under paths, whatever its value',
      {
        openapi: '3.0.0',
        info: { title: 'Thing API', version: '0.0.0' },
        paths: {
          'x-an-extension-null': null,
          'x-codegen-contextRoot': '/apis/registry/v2',
          '/thing': { get: { responses: { default: { description: 'ok' } } } },
        },
      },
    ],
    [
      'webhooks and no paths',
      {
        openapi: '3.1.0',
        info: { title: 'Thing API', version: '0.0.0' },
        webhooks: { thing: { post: { responses: { '200': { description: 'ok' } } } } },
      },
    ],
    [
      'an operation with no responses',
      {
        openapi: '3.1.0',
        info: { title: 'Thing API', version: '0.0.0' },
        paths: { '/': { get: {} } },
      },
    ],
  ])('keeps %s as written', async (_title, document) => {
    const result = await parseOpenAPI(structuredClone(document) as unknown as OpenAPIInput)
    expect(result).toStrictEqual({ ok: true, value: document })
  })

  it.each([
    [
      'a document may have no paths',
      'no-paths.ts',
      'export const keys = Object.keys(document.paths)',
      "'OpenAPIPaths | undefined' is not assignable",
    ],
    [
      'a key of paths may be a specification extension',
      'extension.ts',
      'export const operations = Object.values(document.paths ?? {}).map((pathItem) => pathItem.get)',
      "'pathItem' is of type 'unknown'",
    ],
    [
      'an operation may have no responses',
      'no-responses.ts',
      'export const statuses = Object.keys(operation.responses)',
      "'{ readonly [k: string]: Responses; } | undefined' is not assignable",
    ],
  ])('the type says %s', { timeout: 30_000 }, (_title, fileName, body, message) => {
    expect(typecheck(fileName, body)).toContain(message)
  })

  it('a consumer that reads path items through their keys compiles', { timeout: 30_000 }, () => {
    expect(
      typecheck(
        'guarded.ts',
        [
          'function isPath(key: string): key is `/${string}` {',
          "  return key.startsWith('/')",
          '}',
          'const paths = document.paths ?? {}',
          'export const statuses = Object.keys(paths)',
          '  .filter(isPath)',
          '  .flatMap((key) => Object.keys(paths[key]?.get?.responses ?? {}))',
          'export const extension: unknown = paths["x-an-extension-null"]',
          'export const declared = Object.keys(operation.responses ?? {})',
        ].join('\n'),
      ),
    ).toBe('')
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
