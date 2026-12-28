// Vitest finds no tests on Windows when the working directory has a lowercase
// drive letter (c:\), which is how VS Code can open a folder. Its modules load
// twice, under both spellings. Start it from the uppercase path instead.
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

if (process.platform === 'win32') {
  process.chdir(process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase()))
}

await import(pathToFileURL(resolve('node_modules/vitest/vitest.mjs')).href)
