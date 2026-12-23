import { basicVariable } from './basic-variable'
import { addressOf } from './address-of'
import { dereferencing } from './dereferencing'
import { modifyingThroughPointer } from './modifying-through-pointer'
import { pointerReassignment } from './pointer-reassignment'
import { nullPointer } from './null-pointer'
import type { Example } from './example'

export type { Example }
export function defineRegistry<const T extends readonly Example[]>(lessons: T): T {
  const ids = new Set<string>()
  for (const { id } of lessons) {
    if (ids.has(id)) throw new Error('Duplicate example ID: ' + id)
    ids.add(id)
  }
  return lessons
}

export const examples = defineRegistry([
  basicVariable,
  addressOf,
  dereferencing,
  modifyingThroughPointer,
  pointerReassignment,
  nullPointer,
])

export type ExampleId = typeof examples[number]['id']
