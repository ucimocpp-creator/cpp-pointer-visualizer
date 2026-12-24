# Adding a lesson

Create a module under `src/examples` using `defineExample`. Choose a unique
lesson ID and stable line IDs within the lesson. Use the C++ variable name
as the object ID. Each instruction supplies an English explanation and one
typed operation. The helper derives the displayed C++ statement and the step
from that operation so edits stay synchronized. Statements are snippets
inside a single function scope. No C++ is executed.

Append the lesson to `examples` in curriculum order. Pass its steps and
description to `generateHistory` for simulated execution. Label execution
and addresses as simulated when presenting the lesson.

Add independent expectations in `examples.test.ts` for every statement,
operation, changed object and resulting memory in declaration order.
Update the curriculum count and run `npm test`. Explain unsafe accesses
in prose only. The engine rejects null dereferences.

## Naming and safety

For readability, use ASCII variable names starting with a letter, followed
by letters, digits or single underscores. This deliberately excludes Unicode
and all leading underscores, even where C++17 allows them locally. Double
underscores, C++17 keywords and alternative operator tokens are forbidden.
These rules also apply to references. Lesson IDs must be unique across the
registry and line IDs unique within each lesson.

When teaching null pointers, explicitly warn that reading or writing through
a null pointer causes undefined behavior. Keep that warning in the step
where the pointer is cleared. Content tests check the warning independently
of the engine.

## Browser fixtures

Update the lesson table in the README and add an entry in registry order to
`checks/fixtures.mjs`. Include the initial state. For example,
`[null, null, 'x']` means no arrow before execution, no arrow after declaring
the integer, then a connection from p to x. Write these expectations from
the C++ statements independently of engine output. Run `npm run test:browser`.
The current browser fixture format assumes at most one pointer named p.
Extend it before adding lessons with other pointer names or aliases.
