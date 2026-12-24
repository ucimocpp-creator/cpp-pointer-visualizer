# Simulation API

Import `generateHistory`, `resolveTarget` and the readonly model types from
`src/simulation/engine.ts`. The engine runs typed instructions in Node or a
browser without parsing or executing C++. The content layer supplies source
lines and checks that each line ID corresponds to the displayed code.

## Generating history

`generateHistory(steps, introduction?)` returns a frozen array of
`ExecutionSnapshot` objects. Each `SimulationStep` has a unique nonblank
`id`, a nonblank `lineId`, an English `explanation` and an `operation`.
The engine permits repeated line IDs. The lesson builder requires unique line IDs. The optional introduction must be nonblank.

| Operation kind | Other fields | Effect |
| --- | --- | --- |
| DECLARE_INT | id, name, value | Create an initialized int |
| DECLARE_POINTER | id, name, targetId | Create an int* referencing an existing int or null |
| ASSIGN_INT | id, value | Update an int |
| ASSIGN_POINTER | id, targetId | Redirect an int* to an existing int |
| WRITE_THROUGH_POINTER | pointerId, value | Write to the referenced int |
| READ_THROUGH_POINTER | pointerId, id, name | Initialize a new independent int with the referenced value |
| SET_NULL_POINTER | id | Clear a pointer without changing its former target |

Object IDs and display names must each be unique and nonblank within the
single simulated scope. References use IDs. Simulated ints are signed 32-bit
integers from −2147483648 through 2147483647 inclusive. Invalid numeric
inputs throw RangeError without rounding or wrapping. Unknown objects,
type mismatches, null dereferences and invalid steps throw errors and abort
generation without returning partial history.

## Reading a snapshot

Index zero has empty memory, an introduction and a null activeLineId.
Each later stepIndex records the state after its activeLineId, including
the explanation and changedCellIds. An unchanged assignment still produces
a step with no changed IDs. Navigate by index to restore any earlier state.
The engine copies the memory array per step and shares frozen unchanged
cells. This keeps history simple for short lessons at the cost of storing
one array of references per step.

`resolveTarget(snapshot.memory, pointerId)` returns the referenced integer
cell or null for nullptr. It rejects missing objects and incorrect types.
Display the returned cell's address as the pointer's stored address.
The pointer cell's own address is distinct. Stable IDs let multiple pointers
observe the same changes without duplicating values.

Addresses start at 0x1000 and increase by eight per declaration. This
illustrative spacing makes diagrams reproducible and implies no real
object size, alignment or stack layout. Label addresses and execution
as simulated.

## Validation and identity

Each operation must supply `kind` and all fields in its row as own properties.
Unexpected enumerable string fields are rejected.
Malformed instructions, invalid references and null dereferences throw
`SimulationError` exported by the engine. Numeric inputs outside the
signed integer domain retain the documented `RangeError` behavior.

Each snapshot owns a new frozen memory array. Across adjacent snapshots,
unchanged cells retain reference identity, including same-value writes and
same-target assignments. A changed cell gets a new frozen object. The engine
uses this identity rule to populate `changedCellIds`. Redirecting one pointer
replaces only that pointer. Writing through it replaces only the target.

## Reading an integer versus copying a pointer

`int y = *p;` reads the target integer once. Later writes through `p` leave
`y` unchanged. In C++, `int* q = p;` copies the pointer value, so both
pointers initially designate the same object if non-null. Reassigning
`p` leaves `q` unchanged. Copying a pointer value is outside the MVP.
Two pointers can independently take the address of the same integer.

## Operation prototypes

A null-prototype operation is valid when it supplies every required field.
Inherited values cannot supply missing fields, including a missing pointer
target even if the inherited value is null. Validation uses `Object.hasOwn`.
An inherited `hasOwnProperty` method is ignored. An enumerable own property
of that name is rejected as an extra field.
