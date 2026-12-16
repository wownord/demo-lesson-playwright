# Test Automation Template

This project is a **Test Automation Template** designed for the course at **Tallinn Learning School**. It is intended for learning and practicing:

- The **Page Object Pattern**.
- Writing **End-to-End (E2E) Tests**.
- Using **Mocks** with **Playwright**.

## Configuration Instructions

### Step 1: Rename the File
Rename the provided `prod.env.example` file to `prod.env` in the root directory of the project.

### Step 2: Fill in the Values
Open the `prod.env` file and fill in the following fields with the required configuration values:

- **TEST_USERNAME**: The username for the service.
- **TEST_PASSWORD**: The password for the service.
- **URL**: The base URL for the service.

Example:
```plaintext
TEST_USERNAME=myUsername
TEST_PASSWORD=myPassword
URL=https://example.com


## Component tests with mocks (homework 22)

`tests/component/order-mocks.spec.ts` runs the real frontend against mocked backend responses
(`tests/mocks/delivery-mocks.ts`):

| Scenario | Mocked request | Expected UI |
|---|---|---|
| Login | `POST /login/student` → fake JWT text | token saved to `localStorage.jwt`, order page opened |
| Create order | `POST /orders` → order id 9999 | popup "Order has been created!", tracking code 9999 |
| Search, status OPEN | `GET /orders/{id}` → OPEN order | order details, `status-OPEN-active` |
| Search, status DELIVERED | `GET /orders/{id}` → DELIVERED order | order details, `status-DELIVERED-active` |
| Order not found | `GET /orders/{id}` → 200, empty body | "Order not found" page |
| Server error | `GET /orders/{id}` → 500 | "An unexpected error has occurred" page |

How the DELIVERED case was explored with an AI agent and browser MCP: `docs/MCP-DELIVERED.md`.

### Run

```bash
npm ci
npx playwright install --with-deps
# variables are required by config/env-data.ts; component tests do not use real credentials
URL=https://fe-delivery.tallinn-learning.ee/ TEST_USERNAME=any TEST_PASSWORD=any \
  npx playwright test tests/component
# whole suite (e2e tests need real credentials in env/prod.env or GitHub Secrets)
npx playwright test
```

No real tokens, passwords or saved browser state are stored in the repository.
