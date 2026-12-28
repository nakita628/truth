import path from 'node:path'

import SwaggerParser from '@apidevtools/swagger-parser'

/**
 * Read an OpenAPI or TypeSpec document into a typed OpenAPI document.
 *
 * OpenAPI (a local `.yaml` / `.yml` / `.json` file or an `http(s)` URL) goes through
 * swagger-parser's `bundle()`, which resolves external `$ref`s and keeps internal ones, so
 * the code builders can emit schema variables instead of inline copies. A local `.tsp` file
 * is compiled with `@typespec/compiler` and emitted with `@typespec/openapi3`, both loaded
 * only for TypeSpec, then bundled the same way. A program with more than one `@service` is
 * refused, as each service is a document of its own.
 *
 * The input type lists what it reads: an OpenAPI file by its extension, a TypeSpec file, or an
 * `http(s)` URL whatever its path (a document served without an extension is OpenAPI by
 * content).
 *
 * The document is what swagger-parser returns, and what swagger-parser refuses is refused
 * here: an OpenAPI version outside its list, for one. Nothing is added to it or taken out, so
 * the `OpenAPI` type leaves optional what a document may leave out (`paths`, an operation's
 * `responses`) and types a specification extension under `paths` as `unknown`.
 *
 * It never throws: the document comes back as `{ ok: true, value }` and every failure as
 * `{ ok: false, error }` with a message.
 */
export async function parseOpenAPI(
  input:
    | `${string}.yaml`
    | `${string}.yml`
    | `${string}.json`
    | `${string}.tsp`
    | `http://${string}`
    | `https://${string}`,
) {
  // A document object still reaches swagger-parser, as it always has; a string must name
  // a document this function reads.
  const isURL = typeof input === 'string' && /^https?:\/\//iu.test(input)
  if (
    typeof input === 'string' &&
    !isURL &&
    !['.yaml', '.yml', '.json', '.tsp'].some((extension) => input.endsWith(extension))
  ) {
    return {
      ok: false,
      error: `Unsupported input: ${input} (expected a .yaml, .yml, .json or .tsp file, or an http(s) URL)`,
    } as const
  }
  const parser = new SwaggerParser()
  try {
    if (typeof input !== 'string' || isURL || !input.endsWith('.tsp')) {
      return { ok: true, value: (await parser.bundle(input)) as OpenAPI } as const
    }
    // The compiler and the emitter take longer to import than a whole yaml or json run, so
    // they are loaded only for a `.tsp` document.
    const [{ compile, getNamespaceFullName, NodeHost }, { getOpenAPI3 }] = await Promise.all([
      import('@typespec/compiler'),
      import('@typespec/openapi3'),
    ])
    const program = await compile(NodeHost, path.resolve(input), { noEmit: true })
    if (program.diagnostics.length > 0) {
      const errors = program.diagnostics.map((diagnostic) => diagnostic.message).join('\n')
      return { ok: false, error: `TypeSpec compile failed:\n${errors}` } as const
    }
    const records = await getOpenAPI3(program)
    // The emitter gives one document per `@service`. With more than one, the program is no
    // one document: the first would come back as if the other services' operations were
    // gone, so a caller would delete what it generated for them (#621).
    if (records.length > 1) {
      const names = records.map((service) => getNamespaceFullName(service.service.type))
      return {
        ok: false,
        error: `TypeSpec emitted ${records.length} services, and parseOpenAPI reads one: ${names.join(', ')}`,
      } as const
    }
    const [record] = records
    const emitted =
      record === undefined ? undefined : 'document' in record ? record : record.versions[0]
    if (emitted === undefined) {
      return { ok: false, error: `TypeSpec emitted no OpenAPI document: ${input}` } as const
    }
    // The emitter leaves out an operation it reports an error for, and returns the rest of the
    // document with the error beside it (`@route("/pets?active=yes")` is
    // `@typespec/openapi3/path-query`). Read as it is, the operation would look deleted, so a
    // caller would delete what it generated for it (#656). An error is what TypeSpec stops an
    // emit for; a warning is not.
    const errors = emitted.diagnostics.filter((diagnostic) => diagnostic.severity === 'error')
    if (errors.length > 0) {
      const messages = errors.map((diagnostic) => `${diagnostic.code}: ${diagnostic.message}`)
      return { ok: false, error: `TypeSpec emit failed:\n${messages.join('\n')}` } as const
    }
    // TypeSpec's document is a JS object; swagger-parser's overloads do not list that type.
    return { ok: true, value: (await parser.bundle(emitted.document as never)) as OpenAPI } as const
  } catch (error) {
    if (!(error instanceof Error)) return { ok: false, error: String(error) } as const
    // swagger-parser reports some I/O failures (a URL that does not resolve, a missing file)
    // with a message that ends before the reason and the reason in `ioErrorCode`; it is
    // appended so the message says what went wrong.
    const code = 'ioErrorCode' in error ? error.ioErrorCode : undefined
    const missingReason = error.message.trim() === '' || error.message.trimEnd().endsWith(':')
    return {
      ok: false,
      error:
        missingReason && typeof code === 'string' && code !== ''
          ? `${error.message.trimEnd()} ${code}`.trim()
          : error.message,
    } as const
  }
}

export type OpenAPI = {
  readonly openapi?: string
  readonly $self?: string
  readonly info?: {
    readonly title?: string
    readonly summary?: string
    readonly description?: string
    readonly termsOfService?: string
    readonly contact?: {
      readonly name?: string
      readonly url?: string
      readonly email?: string
    }
    readonly license?: {
      readonly name?: string
      readonly identifier?: string
      readonly url?: string
    }
    readonly version?: string
  }
  readonly jsonSchemaDialect?: string
  readonly servers?: readonly Server[]
  /** Optional since OpenAPI 3.1: a document may hold only `webhooks` or `components`. */
  readonly paths?: OpenAPIPaths
  readonly webhooks?: {
    readonly [k: string]: PathItem
  }
  readonly components?: Components
  readonly security?: readonly { readonly [k: string]: readonly string[] }[]
  readonly tags?: {
    readonly name: string
    readonly summary?: string
    readonly description?: string
    readonly externalDocs?: ExternalDocs
    readonly parent?: string
    readonly kind?: string
  }[]
  readonly externalDocs?: ExternalDocs
}

export type Components = {
  readonly schemas?: {
    readonly [k: string]: Schema
  }
  readonly responses?: {
    readonly [k: string]: Responses
  }
  readonly parameters?: {
    readonly [k: string]: Parameter | Reference
  }
  readonly examples?: {
    readonly [k: string]:
      | {
          readonly summary?: string
          readonly description?: string
          readonly dataValue?: unknown
          readonly serializedValue?: string
          readonly externalValue?: string
          readonly value?: unknown
        }
      | Reference
  }
  readonly requestBodies?: {
    readonly [k: string]: RequestBody | Reference
  }
  readonly headers?: {
    readonly [k: string]: Header | Reference
  }
  readonly securitySchemes?: {
    readonly [k: string]:
      | {
          readonly type?: string
          readonly description?: string
          readonly name?: string
          readonly in?: string
          readonly scheme?: string
          readonly bearerFormat?: string
          readonly flows?: OAuthFlow
          readonly password?: OAuthFlow
          readonly clientCredentials?: OAuthFlow
          readonly authorizationCode?: OAuthFlow
          readonly deviceAuthorization?: OAuthFlow
          readonly openIdConnectUrl?: string
          readonly oauth2MetadataUrl?: string
          readonly deprecated?: boolean
        }
      | Reference
  }
  readonly links?: {
    readonly [k: string]: Link | Reference
  }
  readonly callbacks?: {
    readonly [k: string]: Callbacks | Reference
  }
  readonly pathItems?: {
    readonly [k: string]: PathItem
  }
  readonly mediaTypes?: {
    readonly [k: string]: Media | Reference
  }
}

type OAuthFlow = {
  readonly implicit?: {
    readonly authorizationUrl: string
    readonly deviceAuthorizationUrl: string
    readonly tokenUrl: string
    readonly refreshUrl: string
    readonly scopes: {
      readonly [k: string]: string
    }
  }
}

/**
 * The Paths Object: a path (`/pets/{id}`) names a path item, and a specification extension
 * (`x-...`) holds whatever its author put there, `null` included. Read a path item through a
 * key that starts with `/`; a walk over every key meets the extensions as well.
 */
export type OpenAPIPaths = {
  readonly [k: `/${string}`]: PathItem
  readonly [k: `x-${string}`]: unknown
}

export type Type =
  | 'string'
  | 'number'
  | 'integer'
  | 'date'
  | 'boolean'
  | 'array'
  | 'object'
  | 'null'

export type Format = FormatString | FormatNumber

export type FormatString =
  | 'email'
  | 'uuid'
  | 'uuidv4'
  | 'uuidv6'
  | 'uuidv7'
  | 'url' /* Zod-aligned canonical name */
  | 'uri' /* OpenAPI/JSON Schema standard, kept for backward compatibility */
  | 'httpUrl'
  | 'hostname'
  | 'hex'
  | 'jwt'
  | 'emoji'
  | 'base64'
  | 'base64url'
  | 'nanoid'
  | 'cuid'
  | 'cuid2'
  | 'ulid'
  | 'ipv4'
  | 'ipv6'
  | 'cidrv4'
  | 'cidrv6'
  | 'date' /* ISO date format (YYYY-MM-DD) */
  | 'time' /* ISO time format (HH:mm:ss[.SSSSSS]) */
  | 'date-time' /* ISO 8601; by default only `Z` timezone allowed */
  | 'duration' /* ISO 8601 duration */
  | 'binary'
  | 'byte' /* base64-encoded octets (OpenAPI 3.0 Data Types) */
  | 'password' /* UI hint to obscure input (OpenAPI 3.0 Data Types) */
  | 'mac' /* MAC address */
  | 'hash' /* hash digest — requires x-hashAlg */
  | 'e164' /* E.164 phone */
  | 'guid' /* UUID-like without strict RFC check */
  /* transforms */
  | 'toLowerCase' /* toLowerCase */
  | 'toUpperCase' /* toUpperCase */
  | 'trim' /* trim whitespace */

export type FormatNumber =
  | 'int32'
  | 'int64'
  | 'bigint'
  | 'float'
  | 'float32'
  | 'float64'
  | 'double'
  | 'password'

export type Ref =
  | `#/components/schemas/${string}`
  | `#/components/responses/${string}`
  | `#/components/parameters/${string}`
  | `#/components/examples/${string}`
  | `#/components/requestBodies/${string}`
  | `#/components/headers/${string}`
  | `#/components/securitySchemes/${string}`
  | `#/components/links/${string}`
  | `#/components/callbacks/${string}`
  | `#/components/pathItems/${string}`
  | `#/components/mediaTypes/${string}`

type Server = {
  readonly url: string
  readonly description?: string
  readonly name?: string
  readonly variables?: {
    readonly [k: string]: {
      readonly enum?: readonly string[]
      readonly default?: string
      readonly description?: string
    }
  }
}

export type Header = {
  readonly description?: string
  readonly required?: boolean
  readonly deprecated?: boolean
  readonly example?: unknown
  readonly examples?: {
    readonly [k: string]:
      | {
          readonly summary?: string
          readonly description?: string
          readonly defaultValue?: unknown
          readonly serializedValue?: string
          readonly externalValue?: string
          readonly value?: unknown
        }
      | Reference
  }
  style?: string
  explode?: boolean
  allowReserved?: boolean
  schema?: Schema
  content?: Content
}

export type Link = {
  readonly operationRef?: string
  readonly operationId?: string
  readonly parameters?: {
    readonly [k: string]: unknown
  }
  readonly requestBody?: unknown
  readonly description?: string
  readonly server?: Server
}

export type Reference = {
  readonly $ref?: Ref
  readonly summary?: string
  readonly description?: string
}

export type Encoding = {
  readonly contentType?: string
  readonly headers?: {
    readonly [k: string]: Header | Reference
  }
  readonly encoding?: {
    readonly [k: string]: Encoding
  }
  readonly prefixEncoding?: Encoding
  readonly itemEncoding?: Encoding
}

export type Content = {
  readonly [k: string]: Media
}

export type PathItem = {
  readonly $ref?: Ref
  readonly summary?: string
  readonly description?: string
  readonly get?: Operation
  readonly put?: Operation
  readonly post?: Operation
  readonly delete?: Operation
  readonly options?: Operation
  readonly head?: Operation
  readonly patch?: Operation
  readonly trace?: Operation
  readonly query?: Operation
  readonly additionalOperations?: {
    readonly [k: string]: Operation
  }
  readonly servers?: readonly Server[]
  readonly parameters?: readonly (Parameter | Reference)[]
}

export type Operation = {
  readonly tags?: readonly string[]
  readonly summary?: string
  readonly description?: string
  readonly externalDocs?: {
    readonly description?: string
    readonly url: string
  }
  readonly operationId?: string
  readonly parameters?: readonly (Parameter | Reference)[]
  readonly requestBody?: RequestBody | Reference
  /** Required by OpenAPI 3.0 and optional since 3.1; no document is refused for leaving it out. */
  readonly responses?: {
    readonly [k: string]: Responses
  }
  readonly callbacks?: {
    readonly [k: string]: {
      readonly $ref?: string
      readonly summary?: string
      readonly description?: string
    }
  }
  readonly deprecated?: boolean
  readonly security?: readonly { readonly [scheme: string]: readonly string[] }[]
  readonly servers?: readonly {
    readonly url: string
    readonly description?: string
    readonly variables?: {
      readonly [k: string]: {
        readonly enum?: readonly string[]
        readonly default?: string
        readonly description?: string
      }
    }
  }[]
  readonly 'x-pagination'?: boolean
}

export type Responses = {
  readonly $ref?: Ref
  readonly summary?: string
  readonly description?: string
  readonly content?: Content
  readonly headers?: {
    readonly [k: string]: Header | Reference
  }
  readonly links?: {
    readonly [k: string]: Link | Reference
  }
}

type Discriminator = {
  readonly propertyName?: string
  readonly mapping?: {
    readonly [k: string]: string
  }
  readonly defaultMapping?: string
}

type ExternalDocs = {
  readonly url: string
  readonly description?: string
}

export type Schema = {
  readonly discriminator?: Discriminator
  readonly xml?: {
    readonly nodeType?: string
    readonly name?: string
    readonly namespace?: string
    readonly prefix?: string
    readonly attribute?: boolean
    readonly wrapped?: boolean
  }
  readonly externalDocs?: ExternalDocs
  readonly example?: unknown
  readonly examples?: {
    readonly [k: string]:
      | {
          readonly summary?: string
          readonly description?: string
          readonly defaultValue?: unknown
          readonly serializedValue?: string
          readonly externalValue?: string
          readonly value?: unknown
        }
      | Reference
  }
  readonly title?: string
  readonly name?: string
  readonly description?: string
  readonly type?: Type | [Type, ...Type[]]
  readonly format?: Format
  readonly pattern?: string
  readonly minLength?: number
  readonly maxLength?: number
  readonly minimum?: number
  readonly maximum?: number
  readonly exclusiveMinimum?: number | boolean
  readonly exclusiveMaximum?: number | boolean
  readonly multipleOf?: number
  readonly minItems?: number
  readonly maxItems?: number
  readonly uniqueItems?: boolean
  readonly minProperties?: number
  readonly maxProperties?: number
  readonly default?: unknown
  readonly properties?: {
    readonly [k: string]: Schema
  }
  readonly required?: readonly string[]
  /**
   * JSON Schema 2020-12 §10.3.1.2: `items` may be a schema, a tuple of schemas
   * (Draft-04 compat), or a boolean schema (`true` = any item allowed,
   * `false` = no trailing items / length cap). Boolean form is exercised when
   * paired with `prefixItems` to enforce a strict tuple shape.
   */
  readonly items?: Schema | readonly Schema[] | boolean
  /** JSON Schema 2020-12: Tuple validation */
  readonly prefixItems?: readonly Schema[]
  readonly enum?: readonly (
    | string
    | number
    | boolean
    | null
    | readonly (string | number | boolean | null)[]
  )[]
  readonly nullable?: boolean
  readonly readOnly?: boolean
  readonly writeOnly?: boolean
  readonly deprecated?: boolean
  readonly additionalProperties?: Schema | boolean
  readonly $ref?: Ref
  readonly oneOf?: readonly Schema[]
  readonly allOf?: readonly Schema[]
  readonly anyOf?: readonly Schema[]
  readonly not?: Schema
  readonly const?: unknown
  readonly patternProperties?: {
    readonly [k: string]: Schema
  }
  readonly propertyNames?: Schema
  readonly dependentRequired?: {
    readonly [k: string]: readonly string[]
  }
  // Vendor extensions for custom validation messages (OpenAPI Generator compatible).
  readonly 'x-error-message'?: string
  readonly 'x-length-message'?: string
  readonly 'x-pattern-message'?: string
  readonly 'x-minimum-message'?: string
  readonly 'x-maximum-message'?: string
  readonly 'x-exclusiveMinimum-message'?: string
  readonly 'x-exclusiveMaximum-message'?: string
  readonly 'x-multipleOf-message'?: string
  readonly 'x-dependentRequired-message'?: string
  readonly 'x-dependentSchemas-message'?: string
  readonly 'x-propertyNames-message'?: string
  readonly 'x-allOf-message'?: string
  readonly 'x-anyOf-message'?: string
  readonly 'x-oneOf-message'?: string
  readonly 'x-not-message'?: string
  readonly 'x-implication-message'?: string
  readonly 'x-required-message'?: string
  readonly 'x-additionalProperties-message'?: string
  readonly 'x-uniqueItems-message'?: string
  readonly 'x-const-message'?: string
  readonly 'x-enum-message'?: string
  readonly 'x-minLength-message'?: string
  readonly 'x-maxLength-message'?: string
  readonly 'x-minItems-message'?: string
  readonly 'x-maxItems-message'?: string
  readonly 'x-minProperties-message'?: string
  readonly 'x-maxProperties-message'?: string
  readonly 'x-patternProperties-message'?: string
  readonly 'x-contains-message'?: string
  readonly 'x-minContains-message'?: string
  readonly 'x-maxContains-message'?: string
  readonly 'x-properties-message'?: string
  readonly 'x-prefixItems-message'?: string
  readonly 'x-items-message'?: string
  readonly 'x-unevaluatedProperties-message'?: string
  readonly 'x-unevaluatedItems-message'?: string
  readonly 'x-if-message'?: string
  readonly 'x-then-message'?: string
  readonly 'x-else-message'?: string
  readonly $comment?: string
  readonly contains?: Schema
  readonly minContains?: number
  readonly maxContains?: number
  readonly contentEncoding?:
    | 'base64'
    | 'base64url'
    | 'binary'
    | '7bit'
    | '8bit'
    | 'quoted-printable'
  readonly contentMediaType?: string
  readonly contentSchema?: Schema
  readonly dependentSchemas?: { readonly [k: string]: Schema }
  readonly if?: Schema
  readonly then?: Schema
  readonly else?: Schema
  readonly unevaluatedProperties?: boolean | Schema
  readonly unevaluatedItems?: boolean | Schema
  readonly $schema?: string
  readonly $id?: string
  readonly $anchor?: string
  readonly $dynamicAnchor?: string
  readonly $dynamicRef?: string
  readonly $vocabulary?: { readonly [k: string]: boolean }
  readonly $defs?: { readonly [k: string]: Schema }
  readonly 'x-brand'?: string
  readonly 'x-trim'?: boolean
  readonly 'x-toLowerCase'?: boolean
  readonly 'x-toUpperCase'?: boolean
  readonly 'x-lowercase'?: boolean
  readonly 'x-uppercase'?: boolean
  readonly 'x-normalize'?: 'NFC' | 'NFD' | 'NFKC' | 'NFKD'
  readonly 'x-coerce'?: boolean
  readonly 'x-stringbool'?:
    | true
    | {
        readonly truthy?: readonly string[]
        readonly falsy?: readonly string[]
        readonly case?: 'sensitive' | 'insensitive'
      }
  readonly 'x-emailPattern'?: 'html5' | 'rfc5322' | 'unicode'
  readonly 'x-emailRegex'?: string
  readonly 'x-uuidVersion'?: 'v1' | 'v2' | 'v3' | 'v4' | 'v5' | 'v6' | 'v7' | 'v8'
  readonly 'x-urlHostname'?: string
  readonly 'x-urlProtocol'?: string
  readonly 'x-urlNormalize'?: boolean
  readonly 'x-isoPrecision'?: number
  readonly 'x-isoOffset'?: boolean
  readonly 'x-isoLocal'?: boolean
  readonly 'x-macDelimiter'?: string
  readonly 'x-jwtAlg'?: string
  readonly 'x-hashAlg'?: 'sha1' | 'sha256' | 'sha384' | 'sha512' | 'md5'
  readonly 'x-hashEnc'?: 'hex' | 'base64' | 'base64url'
  readonly 'x-catch'?: unknown
  readonly 'x-prefault'?: unknown
  readonly 'x-readonly'?: boolean
  readonly 'x-includes'?: string
  readonly 'x-startsWith'?: string
  readonly 'x-endsWith'?: string
  readonly 'x-refine'?: string
  readonly 'x-superRefine'?: string
  readonly 'x-codec'?: string
  readonly 'x-preprocess'?: string
  readonly 'x-transform'?: string
  readonly 'x-pipe'?: string
  /** Valibot's, Effect's and ArkType's own code extensions, as schema-truth reads them. */
  readonly 'x-check'?: string
  readonly 'x-filter'?: string
  readonly 'x-narrow'?: string
  readonly 'x-morph'?: string
}

export type Parameter = {
  readonly $ref?: Ref
  readonly name: string
  readonly in: 'path' | 'query' | 'header' | 'cookie'
  readonly description?: string
  readonly required?: boolean
  readonly deprecated?: boolean
  readonly allowEmptyValue?: boolean
  readonly style?: string
  readonly explode?: boolean
  readonly allowReserved?: boolean
  /** OpenAPI 3.1 takes a boolean here: `true` takes any value, as `{}` does, and `false` none. */
  readonly schema?: Schema | boolean
  readonly content?: Content
  readonly example?: unknown
  readonly examples?: {
    readonly [k: string]:
      | {
          readonly summary?: string
          readonly description?: string
          readonly defaultValue?: unknown
          readonly serializedValue?: string
          readonly externalValue?: string
          readonly value?: unknown
        }
      | Reference
  }
}

export type RequestBody = {
  readonly description?: string
  readonly content?: {
    readonly [k: string]: Media | Reference
  }
  readonly required?: boolean
}

export type Media = {
  readonly schema: Schema
  readonly itemSchema?: Schema
  readonly example?: unknown
  readonly examples?: {
    readonly [k: string]:
      | {
          readonly summary?: string
          readonly description?: string
          readonly defaultValue?: unknown
          readonly serializedValue?: string
          readonly externalValue?: string
          readonly value?: unknown
        }
      | Reference
  }
  readonly encoding?: {
    readonly [k: string]: Encoding
  }
  readonly prefixEncoding?: Encoding
  readonly itemEncoding?: Encoding
}

export type Callbacks = {
  readonly [k: string]: PathItem
}
