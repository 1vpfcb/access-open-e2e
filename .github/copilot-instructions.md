# QA Automation Architecture Rules
1. Always organize UI elements and actions into Page Object Model classes inside `pages/`.
2. Only use user-facing semantic locators (`getByRole`, `getByPlaceholder`, `getByLabel`, `getByText`). Never use CSS classes or XPaths.
3. Never hardcode credentials; read `TEST_EMAIL` and `TEST_PASSWORD` from `process.env`.
4. Every `expect()` assertion must be awaited and verify a meaningful UI or URL state change.