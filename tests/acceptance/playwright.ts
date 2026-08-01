import { createRequire } from 'node:module'

const requireFromRunner = createRequire(process.argv[1])

export const { expect, test } = requireFromRunner('@playwright/test')
