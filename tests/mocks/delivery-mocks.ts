import { Page } from '@playwright/test'

// Fake test token for mocked backend. Not a real token: the real backend is never called.
export const MOCK_JWT = 'mock.jwt.token'

export type OrderStatus = 'OPEN' | 'ACCEPTED' | 'INPROGRESS' | 'DELIVERED'

export interface MockOrder {
  status: OrderStatus
  courierId: number | null
  customerName: string
  customerPhone: string
  comment: string
  id: number
}

export function mockOrder(overrides: Partial<MockOrder> = {}): MockOrder {
  return {
    status: 'OPEN',
    courierId: null,
    customerName: 'mocked customer',
    customerPhone: '1234567890',
    comment: 'mocked comment',
    id: 8888,
    ...overrides,
  }
}

// Auth: POST /login/student returns the JWT as plain text (the app saves it to localStorage "jwt").
// The app also checks a saved token with GET /orders (list of orders) on start.
export async function mockAuth(page: Page): Promise<void> {
  await page.route('**/login/student', async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({ status: 200, contentType: 'text/plain', body: MOCK_JWT })
    } else {
      await route.continue()
    }
  })
}

// POST /orders -> created order; GET /orders -> list of orders
export async function mockOrders(page: Page, createdOrder: MockOrder = mockOrder()): Promise<void> {
  await page.route('**/orders', async (route) => {
    const method = route.request().method()
    if (method === 'POST') {
      await route.fulfill({ status: 200, contentType: 'application/json', json: createdOrder })
    } else if (method === 'GET') {
      await route.fulfill({ status: 200, contentType: 'application/json', json: [] })
    } else {
      await route.continue()
    }
  })
}

// GET /orders/{id} -> mocked search result
export async function mockGetOrder(
  page: Page,
  response: { status: number; order?: MockOrder },
): Promise<void> {
  await page.route('**/orders/*', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: response.status,
        contentType: 'application/json',
        body: response.order ? JSON.stringify(response.order) : '',
      })
    } else {
      await route.continue()
    }
  })
}
