# DELIVERED scenario: AI agent + browser MCP

## Request to the agent

> Homework 22, do it the same way as the previous homeworks.
> Finish the delivery app project (https://fe-delivery.tallinn-learning.ee/signin):
> component tests with mocks for order creation, search with status OPEN, order not found and
> server error 500; mock the auth and order requests. With the AI agent and the browser MCP,
> explore the order search and add a component test for an order with status DELIVERED:
> mock the search response with a DELIVERED order and check the UI. Don't add real tokens,
> passwords or an authorised browser state to the repository.

## How MCP helped with the DELIVERED case

The agent opened the delivery app in a real browser through the browser MCP tools
(open page → accessibility snapshot → list of `data-name` attributes → evaluate in page) and found:

1. **Auth flow.** The login page sends `POST /login/student`; the response is plain text (JWT),
   which the app saves to `localStorage.jwt` and sends later as `Authorization: Bearer <jwt>`.
   So the auth mock must return text, not JSON, and no real token is needed.
2. **Search request and its handling.** `GET /orders/{id}`:
   - empty body → the app throws 404 → "Order not found" page (`orderNotFound-*`);
   - status ≥ 500 → "server error" page (`serverError-container/-title/-description`,
     "An unexpected error has occurred" / "Please retry your request later");
   - order JSON → order details page.
3. **How the status list marks the current status.** Only the status equal to `order.status`
   gets `data-name="status-<STATUS>-active"`; the other three statuses keep `status-<STATUS>`.
   For DELIVERED that means `status-DELIVERED-active` plus `status-OPEN`, `status-ACCEPTED`,
   `status-INPROGRESS` without `-active`.

A DELIVERED order cannot be created with a student account (status is changed only by a courier),
so the case can only be tested with a mock — the MCP exploration gave the exact locators and
expected UI instead of guessing them.

## Review of the agent's changes

- Locators were compared with the page structure read through MCP and with earlier DevTools HTML.
- Expected texts come from the app's English translations.
- Mocks are registered before the request; `waitForResponse` is started before the search click.
- `MOCK_JWT` is a fake value; real credentials stay in GitHub Secrets / `env/prod.env` (git-ignored).
- New test and the existing suite were run (locally and in GitHub Actions).
