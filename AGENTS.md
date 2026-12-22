# Let's Learn C++ — C++ Pointer Visualizer

## Approved architecture

- Build an English-language, browser-only application with React, strict TypeScript, Vite, SVG, and Vitest. Support accessible mobile and desktop layouts. Require no backend or authentication.
- Keep predefined examples, typed instructions, and step explanations in the content layer. Never compile or execute C++ in the application. Clearly label both execution and memory addresses as simulated.
- Keep the simulation engine independent of React, SVG, and browser APIs. Generate deterministic, immutable execution snapshots from typed operations. Never mutate earlier snapshots.
- Use a React hook to manage example selection and step navigation. Derive the highlighted line, explanation, memory cells, and pointer arrows from the selected snapshot. Keep SVG layout in the presentation layer.
- Prioritize correct C++ semantics. Distinguish a pointer's own address from its stored value. Reject invalid dereferences and never invent results for undefined behavior.

## Development and validation

- Avoid unnecessary dependencies and overengineering. Document important architectural decisions, their rationale, and trade-offs.
- Write meaningful automated tests for observable behavior. Cover pointer operations, snapshot immutability, navigation boundaries, reset, and example switching. Prioritize correctness over arbitrary coverage targets.
- Plan GitHub Actions to run a locked dependency install, type checks, Vitest tests, and a production build on pushes and pull requests. Keep deployment separate.
- Keep future privacy-friendly analytics optional and independent of the simulation engine. Allow aggregate event counts without user identifiers or paid services. Leave data collection disabled until requested.
- Do not introduce paid services or add a software license without further direction.
- Do not commit, push, or deploy without explicit user approval for the action.

## Task reports

After each task, report changes made, files modified, tests executed and their results, technical decisions, and remaining issues. State when tests were skipped and why. Keep reports under 250 words unless the user requests more detail.
