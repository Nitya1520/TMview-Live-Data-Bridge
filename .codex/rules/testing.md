# Testing Rules

- Write a failing test before changing production behavior.
- Watch the test fail for the intended reason before implementing.
- Test public behavior and boundary contracts, not framework internals or mock existence.
- External TMview, proxy, and IP-echo calls are replaced with injected fakes in automated tests.
- Automated tests must never contact the live TMview service.
- Run focused tests during development and the full verification command before commits and PR updates.
- A live smoke test is a separate, explicitly counted operation performed only after automated checks pass.
