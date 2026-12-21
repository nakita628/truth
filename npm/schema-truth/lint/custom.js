// Repo-specific convention plugin (an oxlint JS plugin using the alpha ESLint-compatible
// API). It reads the meaning of a declaration from the AST, which a glob cannot express.
// The rules are the ones from nakita628/hono-takibi and nakita628/hekireki that this
// package can actually hold:
//
//   custom/function-declaration   a module-level function is a `function` declaration, not
//                                 an anonymous function bound to a const (an annotated
//                                 const keeps its contextual type and is allowed)
//   custom/type-pascal-case       a `type` alias is PascalCase
//   custom/predicate-is-name      a pure boolean predicate reads as a question: `is*`,
//                                 `has*` or `can*`
//   custom/no-effect-run          `Effect.runPromise` and friends appear only where the
//                                 program meets a world that is not an Effect — the bin
//                                 entries and the test helpers. Everywhere else an Effect
//                                 is a value that is returned, so it stays composable and
//                                 its requirements stay visible
//   custom/effect-promise-import  `Effect.promise` only wraps a dynamic `import()`.
//                                 Anywhere else it turns a rejection into a defect, which
//                                 walks past `catch`, `orElse` and `mapError` alike;
//                                 `Effect.tryPromise` is the one that puts the failure in
//                                 the error channel
//   custom/no-effect-fn           `Effect.fn` / `Effect.fnUntraced` never appear — a
//                                 function that returns an Effect is a plain `function`
//   custom/no-effect-flatmap      `Effect.flatMap` / `Effect.andThen` never appear —
//                                 control flow is straight-line `Effect.gen`
//   custom/effect-gen-return      every `Effect.gen` is written as
//                                 `function name(...) { return Effect.gen(function* () { ... }) }`
//                                 (a trailing `.pipe(...)` is allowed for scoping / recovery)
//   custom/identifier-case        a variable, a parameter and a function are camelCase,
//                                 PascalCase or UPPER_SNAKE_CASE: no snake_case and no stray
//                                 underscores
//   custom/exact-matcher          a test asserts with `toBe` / `toStrictEqual` (and
//                                 `toThrow`): no `toContain`, `toMatch`, `toMatchObject`,
//                                 `.not.toBe` or `expect.any(...)`, which pass on a
//                                 malformed result that still holds the fragment looked for
//   custom/no-undeclared-dependency a bare specifier in `src` names a `dependency` or a
//                                 `peerDependency` of package.json. oxlint has no
//                                 `import/no-extraneous-dependencies`; without this a
//                                 `devDependency` reaching shipped code passes every check
//                                 here and fails at the consumer's first import
//   custom/standalone-function    a function of `utils` depends on nothing of the project:
//                                 the module imports nothing, declares only exported
//                                 functions, and none of them calls another. A function that
//                                 needs a constant or another function is a `helper`
//   custom/single-function-module a module of a generator's `schema/` declares one function,
//                                 the one it exports: a table or a step is written inside it,
//                                 and a second exported function is a module of its own. A
//                                 barrel only re-exports, so it stays as it is
//   custom/no-single-use-wrapper  a private function that returns one short expression and is
//                                 named in one place is written where it is used, with or
//                                 without a comment above it: a declaration or an arrow bound
//                                 to a const, at the top of a module or inside a function.
//                                 A type guard and an Effect program each stay a function
//   custom/no-constant-function   a function that takes nothing and returns an expression
//                                 built from literals, UPPER_SNAKE_CASE constants and calls on
//                                 them is a constant, or that expression where it is called
//   custom/no-pass-through-function a function that only calls another one with its own
//                                 parameters, each in its place, is that function
//   custom/no-throw               shipped code does not throw: what a document holds is read
//                                 as what it can mean, and a failure is a value
//   custom/const-table            a constant table (an UPPER_SNAKE_CASE object or array
//                                 literal) is written `as const`, and is not declared with an
//                                 index signature: its members keep their literal types, and a
//                                 key read from a document does not index it
//
// Tests are exempt from the structural rules: a test arranges and asserts imperatively
// when that is the clearest way to spell a fixture out.
import { builtinModules } from 'node:module'

import MANIFEST from '../package.json' with { type: 'json' }

const TEST_FILE = /\.test\.tsx?$/u
const SHIPPED_FILE = /(^|\/)src\//u
// camelCase, PascalCase or UPPER_SNAKE_CASE. A leading `_` marks a binding that is taken out
// of a rest pattern and not read, and a leading `$` is how JSON Schema spells `$ref`.
const IDENTIFIER_CASE =
  /^[_$]?(?:[a-z][A-Za-z0-9]*|[A-Z][A-Za-z0-9]*|[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+)?$/u
const DECLARED = new Set([
  ...Object.keys(MANIFEST.dependencies),
  ...Object.keys(MANIFEST.peerDependencies ?? {}),
  ...Object.keys(MANIFEST.optionalDependencies ?? {}),
])
const BUILTINS = new Set(builtinModules)
const TEST_HELPER = /[/\\]testing[/\\]/u
const PREDICATE_PREFIX = /^(is|has|can)[A-Z]/u
const PASCAL_CASE = /^[A-Z][A-Za-z0-9]*$/u
const EFFECT_RUNNERS = new Set([
  'runPromise',
  'runPromiseExit',
  'runSync',
  'runSyncExit',
  'runFork',
  'runCallback',
])
// The lines a returned expression may span and still be a step to write where it is used.
// A longer one is a function of its own, even when it is one `return`.
const WRAPPER_MAX_LINES = 3
const UPPER_SNAKE_CASE = /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/u
const FUNCTION_TYPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
])
const COMPARISON_OPERATORS = new Set([
  '===',
  '!==',
  '==',
  '!=',
  '<',
  '<=',
  '>',
  '>=',
  'instanceof',
  'in',
])

function filenameOf(context) {
  return context.filename ?? context.getFilename?.() ?? ''
}

function isTestPath(filename) {
  return TEST_FILE.test(filename) || TEST_HELPER.test(filename)
}

function effectMember(node) {
  return node.type === 'MemberExpression' &&
    node.object.type === 'Identifier' &&
    node.object.name === 'Effect' &&
    node.property.type === 'Identifier'
    ? node.property.name
    : null
}

/**
 * Whether an expression is a dynamic `import()`, or a `Promise.all([...])` of them.
 *
 * Those are the promises that cannot reject for a reason the program could answer: the
 * module is a sibling in the same bundle, so a failure is a broken install, not a case.
 */
function isDynamicImport(node) {
  if (!node) return false
  if (node.type === 'ImportExpression') return true
  if (node.type !== 'CallExpression') return false
  const isPromiseAll =
    node.callee.type === 'MemberExpression' &&
    node.callee.object.type === 'Identifier' &&
    node.callee.object.name === 'Promise' &&
    node.callee.property.type === 'Identifier' &&
    node.callee.property.name === 'all'
  if (!isPromiseAll) return false
  const [list] = node.arguments
  return (
    list?.type === 'ArrayExpression' &&
    list.elements.length > 0 &&
    list.elements.every(isDynamicImport)
  )
}

/** The package a bare specifier names: `@scope/name/sub` is `@scope/name`, `name/sub` is `name`. */
function packageOf(specifier) {
  const segments = specifier.split('/')
  return specifier.startsWith('@') ? segments.slice(0, 2).join('/') : segments[0]
}

/** Every identifier a binding pattern declares. */
function bindingsOf(pattern) {
  if (!pattern) return []
  if (pattern.type === 'Identifier') return [pattern]
  if (pattern.type === 'AssignmentPattern') return bindingsOf(pattern.left)
  if (pattern.type === 'RestElement') return bindingsOf(pattern.argument)
  if (pattern.type === 'TSParameterProperty') return bindingsOf(pattern.parameter)
  if (pattern.type === 'ArrayPattern') return pattern.elements.flatMap(bindingsOf)
  if (pattern.type === 'ObjectPattern') {
    return pattern.properties.flatMap((property) =>
      bindingsOf(property.type === 'RestElement' ? property : property.value),
    )
  }
  return []
}

function enclosingFunction(node) {
  if (!node) return null
  return FUNCTION_TYPES.has(node.type) ? node : enclosingFunction(node.parent)
}

// The module-level function declaration a node is written in, if any: the outermost one.
function moduleFunctionOf(node, found) {
  const { parent } = node
  if (!parent) return found
  return moduleFunctionOf(parent, parent.type === 'FunctionDeclaration' ? parent : found)
}

// `Effect.gen(...)` may be followed by `.pipe(...)` calls; return the outermost call of that chain.
function outermostPipe(node) {
  const parent = node.parent
  if (
    parent?.type === 'MemberExpression' &&
    parent.object === node &&
    parent.property.type === 'Identifier' &&
    parent.property.name === 'pipe' &&
    parent.parent?.type === 'CallExpression' &&
    parent.parent.callee === parent
  ) {
    return outermostPipe(parent.parent)
  }
  return node
}

function isBooleanExpression(node) {
  if (!node) return false
  if (node.type === 'Literal') return typeof node.value === 'boolean'
  if (node.type === 'UnaryExpression') return node.operator === '!'
  if (node.type === 'BinaryExpression') return COMPARISON_OPERATORS.has(node.operator)
  if (node.type === 'LogicalExpression') {
    return isBooleanExpression(node.left) && isBooleanExpression(node.right)
  }
  return false
}

// A function whose every `return` yields a boolean literal or a comparison — the shape a
// predicate has before anyone gives it a name.
function returnsBoolean(node) {
  if (node.type === 'ArrowFunctionExpression' && node.body.type !== 'BlockStatement') {
    return isBooleanExpression(node.body)
  }
  const body = node.body
  if (body?.type !== 'BlockStatement') return false
  const returns = body.body.filter((statement) => statement.type === 'ReturnStatement')
  return returns.length > 0 && returns.every((statement) => isBooleanExpression(statement.argument))
}

// What a test may assert with. `toBe` and `toStrictEqual` state the whole value; the three
// `toBe*` forms are how `vitest/prefer-to-be` has `toBe(undefined | null | NaN)` written;
// `toThrow` names the error a call throws; the `toHaveBeenCalled*` forms count calls or
// state every argument.
const EXACT_MATCHERS = new Set([
  'toBe',
  'toStrictEqual',
  'toBeUndefined',
  'toBeNull',
  'toBeNaN',
  'toThrow',
  'toHaveBeenCalledOnce',
  'toHaveBeenCalledTimes',
  'toHaveBeenCalledExactlyOnceWith',
])
const MATCHER_MODIFIERS = new Set(['not', 'resolves', 'rejects'])
// `expect.any(String)` and its siblings stand in for a value inside `toStrictEqual`, which
// then no longer states it.
const ASYMMETRIC_MATCHERS = new Set([
  'any',
  'anything',
  'arrayContaining',
  'arrayOf',
  'closeTo',
  'objectContaining',
  'schemaMatching',
  'stringContaining',
  'stringMatching',
])

function isExpectCall(node) {
  if (node?.type !== 'CallExpression') return false
  const callee = node.callee
  if (callee.type === 'Identifier') return callee.name === 'expect'
  // expect.soft(value), expect.poll(() => value)
  return (
    callee.type === 'MemberExpression' &&
    callee.object.type === 'Identifier' &&
    callee.object.name === 'expect' &&
    !callee.computed &&
    (callee.property.name === 'soft' || callee.property.name === 'poll')
  )
}

// The matcher call `expect(value).not.toBe(x)` read as its modifiers (`['not']`), or
// `undefined` when the call is not a matcher on an `expect(...)`.
function matcherModifiers(node) {
  if (node.callee.type !== 'MemberExpression' || node.callee.computed) return undefined
  const modifiers = []
  let object = node.callee.object
  while (object.type === 'MemberExpression' && !object.computed) {
    modifiers.push(object.property.name)
    object = object.object
  }
  return isExpectCall(object) ? modifiers : undefined
}

// Whether an identifier names a binding, not a member or a key that happens to be spelled alike.
function isBindingReference(node) {
  const { parent } = node
  if (parent.type === 'FunctionDeclaration' && parent.id === node) return false
  if (parent.type === 'VariableDeclarator' && parent.id === node) return false
  if (parent.type === 'MemberExpression' && parent.property === node && !parent.computed) {
    return false
  }
  return !(parent.type === 'Property' && parent.key === node && !parent.shorthand)
}

// The call a `.pipe(...)` chain starts from: `Effect.gen(...).pipe(a).pipe(b)` is `Effect.gen(...)`.
function pipeSource(node) {
  return node.type === 'CallExpression' &&
    node.callee.type === 'MemberExpression' &&
    !node.callee.computed &&
    node.callee.property.name === 'pipe'
    ? pipeSource(node.callee.object)
    : node
}

// The expression a function returns, when returning it is all the function does.
function soleReturn(callable) {
  if (callable.body?.type !== 'BlockStatement') {
    return callable.type === 'ArrowFunctionExpression' ? callable.body : undefined
  }
  const [only] = callable.body.body
  if (callable.body.body.length !== 1 || only.type !== 'ReturnStatement') return undefined
  return only.argument ?? undefined
}

// A named function as `[the identifier it is bound to, the function]`: a `function`
// declaration, or a variable bound to an arrow or a function expression.
function namedFunction(node) {
  if (node.type === 'FunctionDeclaration') return node.id ? [node.id, node] : []
  const { id, init } = node
  if (id.type !== 'Identifier') return []
  return init?.type === 'ArrowFunctionExpression' || init?.type === 'FunctionExpression'
    ? [id, init]
    : []
}

// Whether a declaration is exported where it is written.
function isExportedDeclaration(node) {
  const holder = node.type === 'VariableDeclarator' ? node.parent.parent : node.parent
  return holder.type === 'ExportNamedDeclaration' || holder.type === 'ExportDefaultDeclaration'
}

// Whether an expression gives the same value however often it is evaluated: a string, a
// number, a boolean or `null`, a constant named in UPPER_SNAKE_CASE, what one of those holds,
// and what an operator, a template or a call makes of them. `bound` holds the parameters of a
// callback the expression is read in. A regular expression keeps a `lastIndex`, and an object,
// an array and `new` give a value of their own each time, so a function that returns one hands
// its caller something no constant replaces.
function isConstantValue(node, bound) {
  if (
    node.type === 'TSAsExpression' ||
    node.type === 'TSSatisfiesExpression' ||
    node.type === 'TSNonNullExpression' ||
    node.type === 'ParenthesizedExpression' ||
    node.type === 'ChainExpression'
  ) {
    return isConstantValue(node.expression, bound)
  }
  if (node.type === 'Literal') return node.regex === undefined
  if (node.type === 'Identifier') return UPPER_SNAKE_CASE.test(node.name) || bound.has(node.name)
  if (node.type === 'TemplateLiteral') {
    return node.expressions.every((expression) => isConstantValue(expression, bound))
  }
  if (node.type === 'UnaryExpression') {
    return node.operator !== 'delete' && isConstantValue(node.argument, bound)
  }
  if (node.type === 'BinaryExpression' || node.type === 'LogicalExpression') {
    return isConstantValue(node.left, bound) && isConstantValue(node.right, bound)
  }
  if (node.type === 'ConditionalExpression') {
    return [node.test, node.consequent, node.alternate].every((part) =>
      isConstantValue(part, bound),
    )
  }
  if (node.type === 'MemberExpression') {
    return (
      isConstantValue(node.object, bound) &&
      (!node.computed || isConstantValue(node.property, bound))
    )
  }
  if (node.type !== 'CallExpression') return false
  // A function called by its name, or a method of a constant: `regexSource(PATTERN)`,
  // `NAMES.join('|')`. A method of anything else (`Date.now()`, `process.cwd()`) reads the world.
  const { callee } = node
  const isCallable =
    callee.type === 'Identifier' ||
    (callee.type === 'MemberExpression' && isConstantValue(callee, bound))
  return isCallable && node.arguments.every((argument) => isConstantArgument(argument, bound))
}

// Whether an argument is the same on every call. What a call is handed is its own to use, so a
// regular expression, an array, an object and a callback count here.
function isConstantArgument(node, bound) {
  if (node.type === 'Literal') return true
  if (node.type === 'SpreadElement') return isConstantArgument(node.argument, bound)
  if (node.type === 'ArrayExpression') {
    return node.elements.every((element) => element !== null && isConstantArgument(element, bound))
  }
  if (node.type === 'ObjectExpression') {
    return node.properties.every((property) =>
      property.type === 'Property'
        ? (!property.computed || isConstantValue(property.key, bound)) &&
          isConstantArgument(property.value, bound)
        : isConstantArgument(property, bound),
    )
  }
  if (node.type === 'ArrowFunctionExpression' && node.body.type !== 'BlockStatement') {
    const names = node.params.flatMap(bindingsOf).map((binding) => binding.name)
    return isConstantArgument(node.body, new Set([...bound, ...names]))
  }
  return isConstantValue(node, bound)
}

// Whether a function does nothing but call another one with its own parameters, each in its
// place: `(a, b) => other(a, b)`, `(...rest) => other(...rest)`, `() => other()`.
function isPassThrough(callable, call) {
  if (call.type !== 'CallExpression' || call.callee.type !== 'Identifier') return false
  // A call that fixes a type argument (`read<User>(value)`) says more than the callee.
  if (call.typeArguments ?? call.typeParameters) return false
  if (call.arguments.length !== callable.params.length) return false
  return callable.params.every((param, index) => {
    const argument = call.arguments[index]
    const [passed, taken] =
      param.type === 'RestElement' && argument.type === 'SpreadElement'
        ? [param.argument, argument.argument]
        : [param, argument]
    return passed.type === 'Identifier' && taken.type === 'Identifier' && taken.name === passed.name
  })
}

// The literal a table is written as, under any `satisfies`, and whether it is `as const`.
function tableLiteral(node, isConst = false) {
  if (node?.type === 'TSSatisfiesExpression') return tableLiteral(node.expression, isConst)
  if (node?.type === 'TSAsExpression') {
    const { typeAnnotation } = node
    const isConstAssertion =
      typeAnnotation.type === 'TSTypeReference' &&
      typeAnnotation.typeName.type === 'Identifier' &&
      typeAnnotation.typeName.name === 'const'
    return tableLiteral(node.expression, isConst || isConstAssertion)
  }
  return node?.type === 'ObjectExpression' || node?.type === 'ArrayExpression'
    ? { literal: node, isConst }
    : undefined
}

// Whether a declared type answers any string: `{ [key: string]: T }` or `Record<string, T>`.
function isIndexed(type) {
  if (type.type === 'TSTypeLiteral') {
    return type.members.some((member) => member.type === 'TSIndexSignature')
  }
  const [key] = (type.typeArguments ?? type.typeParameters)?.params ?? []
  return (
    type.type === 'TSTypeReference' &&
    type.typeName.type === 'Identifier' &&
    type.typeName.name === 'Record' &&
    key?.type === 'TSStringKeyword'
  )
}

export default {
  meta: { name: 'custom' },
  rules: {
    'no-single-use-wrapper': {
      meta: {
        docs: {
          description: 'a short one-expression private function used once is written inline',
        },
      },
      create(context) {
        if (isTestPath(filenameOf(context))) return {}
        const wrappers = new Map()
        const uses = new Map()
        const consider = (node) => {
          const [id, callable] = namedFunction(node)
          if (!id || isExportedDeclaration(node) || callable.async || callable.generator) return
          const returned = soleReturn(callable)
          if (!returned) return
          const { start, end } = returned.loc
          if (end.line - start.line >= WRAPPER_MAX_LINES) return
          if (callable.returnType?.typeAnnotation?.type === 'TSTypePredicate') return
          const source = pipeSource(returned)
          if (source.type === 'CallExpression' && effectMember(source.callee) === 'gen') return
          wrappers.set(id.name, id)
        }
        return {
          FunctionDeclaration: consider,
          VariableDeclarator: consider,
          Identifier(node) {
            if (!isBindingReference(node)) return
            uses.set(node.name, (uses.get(node.name) ?? 0) + 1)
          },
          'Program:exit'() {
            for (const [name, id] of wrappers) {
              if (uses.get(name) !== 1) continue
              context.report({
                node: id,
                message: `\`${name}\` is one short expression and is used in one place: write the expression there. What its name or a comment above it says goes in a comment above that line.`,
              })
            }
          },
        }
      },
    },
    'no-constant-function': {
      meta: {
        docs: { description: 'a function that takes nothing and returns a constant is a constant' },
      },
      create(context) {
        if (isTestPath(filenameOf(context))) return {}
        const constants = []
        const passed = new Set()
        const consider = (node) => {
          const [id, callable] = namedFunction(node)
          if (!id || callable.params.length > 0 || callable.async || callable.generator) return
          const returned = soleReturn(callable)
          // `() => other()` is a pass-through, which `no-pass-through-function` reports.
          if (!returned || isPassThrough(callable, returned)) return
          if (!isConstantValue(returned, new Set())) return
          constants.push({ id, isExported: isExportedDeclaration(node) })
        }
        return {
          FunctionDeclaration: consider,
          VariableDeclarator: consider,
          Identifier(node) {
            if (!isBindingReference(node)) return
            const { parent } = node
            if (parent.type !== 'CallExpression' || parent.callee !== node) passed.add(node.name)
          },
          'Program:exit'() {
            for (const { id, isExported } of constants) {
              // Handed over as a callback, it is a function its receiver calls.
              if (!isExported && passed.has(id.name)) continue
              context.report({
                node: id,
                message: `\`${id.name}\` takes nothing and returns the same value every time: declare the value as a constant, or write it where \`${id.name}()\` is called.`,
              })
            }
          },
        }
      },
    },
    'no-pass-through-function': {
      meta: {
        docs: {
          description: 'a function that only hands its parameters to another one is that function',
        },
      },
      create(context) {
        if (isTestPath(filenameOf(context))) return {}
        const check = (node) => {
          const [id, callable] = namedFunction(node)
          // A return type of its own, a type guard included, is what such a function adds.
          if (!id || callable.async || callable.generator || callable.returnType) return
          const call = soleReturn(callable)
          if (!call || !isPassThrough(callable, call)) return
          const target = call.callee.name
          context.report({
            node: id,
            message: `\`${id.name}\` only hands its parameters to \`${target}\`: call \`${target}\` where \`${id.name}\` is called. Where it is passed as a callback, pass \`${target}\`, or an arrow that calls it when the receiver hands over more arguments than it takes.`,
          })
        }
        return { FunctionDeclaration: check, VariableDeclarator: check }
      },
    },
    'const-table': {
      meta: { docs: { description: 'a constant table is written `as const`' } },
      create(context) {
        if (isTestPath(filenameOf(context))) return {}
        return {
          VariableDeclarator(node) {
            const { id } = node
            if (id.type !== 'Identifier' || !UPPER_SNAKE_CASE.test(id.name)) return
            const table = tableLiteral(node.init)
            if (!table) return
            const declared = id.typeAnnotation?.typeAnnotation
            if (declared) {
              if (table.literal.type !== 'ObjectExpression' || !isIndexed(declared)) return
              context.report({
                node: id,
                message: `\`${id.name}\` is declared with an index signature, so any name indexes it and \`${id.name}[key]\` answers a member every object inherits (\`constructor\`). Write the table \`as const\` (\`as const satisfies …\` keeps the check on its values) and read a key that comes from a document with \`ownValue(${id.name}, key)\`.`,
              })
              return
            }
            if (table.isConst) return
            context.report({
              node: id,
              message: `\`${id.name}\` is a table with no declared type: write it \`as const\`, so each member keeps its literal type (\`as const satisfies T\` where the members share a type).`,
            })
          },
        }
      },
    },
    'no-throw': {
      meta: { docs: { description: 'shipped code does not throw' } },
      create(context) {
        const filename = filenameOf(context)
        if (isTestPath(filename) || !SHIPPED_FILE.test(filename.replaceAll('\\', '/'))) return {}
        return {
          ThrowStatement(node) {
            context.report({
              node,
              message:
                'Shipped code does not throw: a caller would have to catch what no type declares. Return what went wrong as a value, or read the input as what it can mean and generate that.',
            })
          },
        }
      },
    },
    'exact-matcher': {
      meta: { docs: { description: 'a test states the whole value it expects' } },
      create(context) {
        if (!isTestPath(filenameOf(context))) return {}
        return {
          CallExpression(node) {
            const callee = node.callee
            if (
              callee.type === 'MemberExpression' &&
              !callee.computed &&
              callee.object.type === 'Identifier' &&
              callee.object.name === 'expect' &&
              ASYMMETRIC_MATCHERS.has(callee.property.name)
            ) {
              context.report({
                node: callee.property,
                message: `\`expect.${callee.property.name}(...)\` stands in for a value the assertion then does not state. Write the value out.`,
              })
              return
            }
            const modifiers = matcherModifiers(node)
            if (modifiers === undefined) return
            const matcher = callee.property.name
            if (!EXACT_MATCHERS.has(matcher)) {
              context.report({
                node: callee.property,
                message: `\`${matcher}\` passes on more than one value. State the whole value with \`toBe\` or \`toStrictEqual\`: a malformed result that still holds the fragment looked for must fail.`,
              })
              return
            }
            for (const modifier of modifiers) {
              if (!MATCHER_MODIFIERS.has(modifier)) {
                context.report({
                  node: callee.property,
                  message: `\`.${modifier}\` is not a modifier this repository asserts through. Use \`toBe\` or \`toStrictEqual\` on the value itself.`,
                })
              } else if (modifier === 'not' && matcher !== 'toThrow') {
                context.report({
                  node: callee.property,
                  message: `\`.not.${matcher}\` passes on every value but one. State the value that is expected with \`toBe\` or \`toStrictEqual\`.`,
                })
              }
            }
          },
        }
      },
    },
    'function-declaration': {
      meta: { docs: { description: 'module-level functions are function declarations' } },
      create(context) {
        if (isTestPath(filenameOf(context))) return {}
        return {
          Program(node) {
            for (const statement of node.body) {
              const declaration =
                statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement
              if (declaration?.type !== 'VariableDeclaration') continue
              for (const declarator of declaration.declarations) {
                if (declarator.id.type !== 'Identifier' || declarator.id.typeAnnotation) continue
                const type = declarator.init?.type
                if (type !== 'ArrowFunctionExpression' && type !== 'FunctionExpression') continue
                context.report({
                  node: declarator.id,
                  message: `Declare \`${declarator.id.name}\` as \`function ${declarator.id.name}(...) { ... }\`. A named declaration reads as what it is, hoists, and shows up by name in stack traces; an anonymous function bound to a const is only warranted when the const carries a contextual type annotation.`,
                })
              }
            }
          },
        }
      },
    },
    'type-pascal-case': {
      meta: { docs: { description: 'a type alias is PascalCase' } },
      create(context) {
        return {
          TSTypeAliasDeclaration(node) {
            if (!node.id || PASCAL_CASE.test(node.id.name)) return
            context.report({
              node: node.id,
              message: `Name the type \`${node.id.name}\` in PascalCase, the way every other type here is written.`,
            })
          },
        }
      },
    },
    'predicate-is-name': {
      meta: { docs: { description: 'a pure boolean predicate reads as a question' } },
      create(context) {
        if (isTestPath(filenameOf(context))) return {}
        return {
          FunctionDeclaration(node) {
            if (!node.id || PREDICATE_PREFIX.test(node.id.name) || !returnsBoolean(node)) return
            context.report({
              node: node.id,
              message: `\`${node.id.name}\` answers a yes/no question, so name it \`is\`/\`has\`/\`can\` — e.g. \`is${node.id.name[0].toUpperCase()}${node.id.name.slice(1)}\` — and the call site reads as the question it asks.`,
            })
          },
        }
      },
    },
    'no-effect-run': {
      meta: { docs: { description: 'Effect runners appear only at a boundary' } },
      create(context) {
        if (isTestPath(filenameOf(context))) return {}
        return {
          MemberExpression(node) {
            const name = effectMember(node)
            if (name === null || !EFFECT_RUNNERS.has(name)) return
            context.report({
              node,
              message: `\`Effect.${name}\` ends the program here. Return the Effect instead and let the caller run it — the only places that may run one are where an Effect meets something that is not one (the bin entries, the test helpers), and those are exempted by path.`,
            })
          },
        }
      },
    },
    'effect-promise-import': {
      meta: { docs: { description: '`Effect.promise` only wraps a dynamic import' } },
      create(context) {
        if (isTestPath(filenameOf(context))) return {}
        return {
          CallExpression(node) {
            if (effectMember(node.callee) !== 'promise') return
            const [thunk] = node.arguments
            const body = FUNCTION_TYPES.has(thunk?.type) ? thunk.body : null
            if (isDynamicImport(body)) return
            context.report({
              node,
              message:
                '`Effect.promise` promises the promise cannot reject: a rejection becomes a defect, which `orElse`, `catch` and `mapError` all walk straight past. Only a dynamic `import()` of a bundled sibling is that safe. Use `Effect.tryPromise` so the failure lands in the error channel.',
            })
          },
        }
      },
    },
    'no-effect-fn': {
      meta: { docs: { description: 'Effect.fn / Effect.fnUntraced never appear' } },
      create(context) {
        return {
          MemberExpression(node) {
            const name = effectMember(node)
            if (name === 'fn' || name === 'fnUntraced') {
              context.report({
                node,
                message: `\`Effect.${name}\` hides the function behind a factory call. Write \`export function name(input) { return Effect.gen(function* () { ... }) }\` instead.`,
              })
            }
          },
        }
      },
    },
    'no-effect-flatmap': {
      meta: {
        docs: {
          description: 'Effect.flatMap/andThen never appear — write straight-line Effect.gen',
        },
      },
      create(context) {
        return {
          MemberExpression(node) {
            const name = effectMember(node)
            if (name === 'flatMap' || name === 'andThen') {
              context.report({
                node,
                message: `\`Effect.${name}\` buries the control flow one closure deep. Write the step as a plain \`yield*\` inside \`Effect.gen\`, with failures as early-return guards.`,
              })
            }
          },
        }
      },
    },
    'effect-gen-return': {
      meta: {
        docs: {
          description:
            'Effect.gen is written as `function name() { return Effect.gen(function* () { ... }) }`',
        },
      },
      create(context) {
        if (isTestPath(filenameOf(context))) return {}
        return {
          CallExpression(node) {
            if (effectMember(node.callee) !== 'gen') return
            const body = node.arguments[0]
            if (body?.type !== 'FunctionExpression' || !body.generator || body.id) {
              context.report({
                node,
                message:
                  'Write the generator inline and anonymous: `Effect.gen(function* () { ... })`.',
              })
              return
            }
            const outer = outermostPipe(node)
            const owner =
              outer.parent?.type === 'ReturnStatement' ? enclosingFunction(outer.parent) : null
            if (
              owner !== null &&
              (owner.type === 'FunctionDeclaration' || owner.type === 'FunctionExpression')
            ) {
              return
            }
            context.report({
              node,
              message:
                'An Effect program is the return value of a `function`: `export function name(input) { return Effect.gen(function* () { ... }) }`. Neither a const-bound arrow nor an inline argument — the declaration names the program, and the reader finds every step under one `return`.',
            })
          },
        }
      },
    },
    'identifier-case': {
      meta: { docs: { description: 'bindings are camelCase, PascalCase or UPPER_SNAKE_CASE' } },
      create(context) {
        if (isTestPath(filenameOf(context))) return {}
        function check(identifiers) {
          for (const identifier of identifiers) {
            if (IDENTIFIER_CASE.test(identifier.name)) continue
            context.report({
              node: identifier,
              message: `Name \`${identifier.name}\` in camelCase (PascalCase for a schema or a class, UPPER_SNAKE_CASE for a module constant). An underscore inside a name is the casing of another language, and one at either end promises a privacy JavaScript does not keep.`,
            })
          }
        }
        function checkFunction(node) {
          check([...(node.id ? [node.id] : []), ...node.params.flatMap(bindingsOf)])
        }
        return {
          VariableDeclarator(node) {
            check(bindingsOf(node.id))
          },
          FunctionDeclaration: checkFunction,
          FunctionExpression: checkFunction,
          ArrowFunctionExpression: checkFunction,
          CatchClause(node) {
            check(bindingsOf(node.param))
          },
        }
      },
    },
    'no-undeclared-dependency': {
      meta: { docs: { description: 'shipped code imports only declared dependencies' } },
      create(context) {
        const filename = filenameOf(context)
        if (isTestPath(filename) || !SHIPPED_FILE.test(filename.replaceAll('\\', '/'))) return {}
        function check(source) {
          if (source?.type !== 'Literal' || typeof source.value !== 'string') return
          if (['.', '/', 'node:'].some((prefix) => source.value.startsWith(prefix))) return
          const name = packageOf(source.value)
          if (DECLARED.has(name)) return
          context.report({
            node: source,
            message: BUILTINS.has(name)
              ? `Import the Node built-in as \`node:${source.value}\`.`
              : `\`${name}\` is not a \`dependency\` or \`peerDependency\` of package.json, so it is not installed where this package is. Declare it, or keep the import out of \`src\`.`,
          })
        }
        return {
          ImportDeclaration(node) {
            check(node.source)
          },
          ExportNamedDeclaration(node) {
            check(node.source)
          },
          ExportAllDeclaration(node) {
            check(node.source)
          },
          ImportExpression(node) {
            check(node.source)
          },
        }
      },
    },
    'standalone-function': {
      meta: { docs: { description: 'a function of `utils` depends on nothing of the project' } },
      create(context) {
        if (isTestPath(filenameOf(context))) return {}
        const names = new Set()
        return {
          Program(node) {
            for (const statement of node.body) {
              if (statement.type === 'ImportDeclaration') {
                context.report({
                  node: statement,
                  message:
                    '`utils` imports nothing: a function that needs a constant or another module belongs in `helper`.',
                })
              } else if (
                statement.type === 'ExportNamedDeclaration' &&
                statement.declaration?.type === 'FunctionDeclaration'
              ) {
                names.add(statement.declaration.id.name)
              } else {
                context.report({
                  node: statement,
                  message:
                    '`utils` declares only exported functions: a function that needs a module-level constant, a type alias or a private function belongs in `helper`.',
                })
              }
            }
          },
          Identifier(node) {
            if (!names.has(node.name)) return
            const { parent } = node
            if (parent.type === 'FunctionDeclaration' && parent.id === node) return
            if (
              parent.type === 'MemberExpression' &&
              parent.property === node &&
              !parent.computed
            ) {
              return
            }
            // A key that merely shares the name: `{ isRecord: true }`, `{ isRecord: boolean }`.
            if (parent.key === node && !parent.computed && !parent.shorthand) return
            // A function may call itself: that is still one function.
            if (moduleFunctionOf(node)?.id?.name === node.name) return
            context.report({
              node,
              message: `\`${node.name}\` is another function of \`utils\`: a function that calls one belongs in \`helper\`.`,
            })
          },
        }
      },
    },
    'single-function-module': {
      meta: { docs: { description: 'a module declares one function, the one it exports' } },
      create(context) {
        if (isTestPath(filenameOf(context))) return {}
        return {
          Program(node) {
            let hasFunction = false
            for (const statement of node.body) {
              // An import and a re-export declare nothing here.
              if (statement.source) continue
              if (
                !hasFunction &&
                statement.type === 'ExportNamedDeclaration' &&
                statement.declaration?.type === 'FunctionDeclaration'
              ) {
                hasFunction = true
                continue
              }
              context.report({
                node: statement,
                message:
                  'This module declares one function, the one it exports. Write a constant or a step inside that function and a type in its signature; a second exported function is a module of its own.',
              })
            }
          },
        }
      },
    },
  },
}
