import * as Effect from 'effect/Effect'
import * as FileSystem from 'effect/FileSystem'
import * as Predicate from 'effect/Predicate'

/** Removes a file. A path that is already gone is not an error. */
export function unlink(path: string) {
  return Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    yield* fs.remove(path, { force: true })
  })
}

/** Creates the directory and its parents. An existing directory is not an error. */
export function mkdir(dir: string) {
  return Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    yield* fs.makeDirectory(dir, { recursive: true })
  })
}

/** Entry names of a directory. A directory that does not exist reads as empty. */
export function readdir(dir: string) {
  return Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const entries: readonly string[] = yield* fs.readDirectory(dir).pipe(
      Effect.catchIf(
        (error) => Predicate.isTagged(error.reason, 'NotFound'),
        () => Effect.succeed<string[]>([]),
      ),
    )
    return entries
  })
}

/** Contents of a UTF-8 file, or `null` when the file does not exist. */
export function readFile(path: string) {
  return Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    return yield* fs.readFileString(path).pipe(
      Effect.catchIf(
        (error) => Predicate.isTagged(error.reason, 'NotFound'),
        () => Effect.succeed(null),
      ),
    )
  })
}

/**
 * Writes `content` to `path` unless the file already holds it.
 *
 * Skipping the identical write keeps a no-op generation from changing mtime. An
 * unreadable existing file falls through to the write rather than failing here.
 */
export function writeFile(path: string, content: string) {
  return Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const existing = yield* fs.readFileString(path).pipe(Effect.orElseSucceed(() => null))
    if (existing === content) return
    yield* fs.writeFileString(path, content)
  })
}
