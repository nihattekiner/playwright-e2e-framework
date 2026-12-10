# tests/e2e: complete customer journeys

An end-to-end (E2E) test follows a real customer from the first page to the last, across many features. If a UI test answers "does the cart work?", an E2E test answers "can a customer actually buy something?".

| File                       | ID     | Journey                                                                                         |
| -------------------------- | ------ | ----------------------------------------------------------------------------------------------- |
| `purchase-journey.spec.ts` | E2E-01 | Existing customer: log in → search → add to cart → checkout → pay → download invoice → log out. |
| `guest-checkout.spec.ts`   | E2E-02 | Guest: add to cart → asked to register at checkout → register → cart kept → pay.                |

Each journey is split into `test.step` blocks, so the report and the trace show exactly which step failed. Account setup and cleanup go through the API; everything the customer does goes through the UI.

Details: [../TEST_CATALOG.md](../TEST_CATALOG.md#end-to-end-tests).

```bash
npx playwright test tests/e2e --project=chromium --headed   # watch the journeys
```
