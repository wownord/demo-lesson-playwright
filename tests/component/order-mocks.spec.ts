import { expect, test } from '@playwright/test'
import { mockAuth, mockGetOrder, mockOrder, mockOrders, MOCK_JWT } from '../mocks/delivery-mocks'
import { LoginPage } from '../pages/login-page'
import { OrderPage } from '../pages/order-page'

// Component tests: the frontend runs against mocked backend responses.
// Contract (from the app): POST /login/student -> JWT text (saved to localStorage "jwt"),
// POST /orders -> created order, GET /orders/{id} -> order | empty body (not found) | 5xx (server error).

const ORDER_SEARCH_ROUTE = '**/orders/*'
let orderPage: OrderPage

test.beforeEach(async ({ page }) => {
  // mocks are registered before the requests are sent
  await mockAuth(page)
  await mockOrders(page)

  const loginPage = new LoginPage(page)
  await loginPage.open()
  orderPage = await loginPage.signIn('mock-user', 'mock-password')
  await orderPage.verifyIsOpened()
})

test('login with mocked auth saves the token to localStorage', async ({ page }) => {
  const jwt = await page.evaluate(() => localStorage.getItem('jwt'))
  expect(jwt).toBe(MOCK_JWT)
})

test('create order: mocked response shows its tracking code', async ({ page }) => {
  const created = mockOrder({ id: 9999 })
  // replace the default create-order mock with this test's order
  await page.unroute('**/orders')
  await mockOrders(page, created)

  const responsePromise = page.waitForResponse(
    (response) => response.url().endsWith('/orders') && response.request().method() === 'POST',
  )
  await orderPage.createOrder('Anna', '55443322', 'homework 22')
  const response = await responsePromise

  // the app sends the token from localStorage
  expect(response.request().headers()['authorization']).toBe(`Bearer ${MOCK_JWT}`)
  await orderPage.verifyOrderCreated()
  expect(await orderPage.getTrackingCode()).toBe('9999')
})

test('search order with status OPEN shows order details', async ({ page }) => {
  const order = mockOrder({ status: 'OPEN', id: 8888 })
  await mockGetOrder(page, { status: 200, order })

  const responsePromise = page.waitForResponse(ORDER_SEARCH_ROUTE)
  const orderFoundPage = await orderPage.searchExistingOrder(order.id)
  await responsePromise

  await orderFoundPage.verifyOrderDetails(order.customerName, order.customerPhone, order.comment)
  await orderFoundPage.verifyCurrentStatus('OPEN')
})

test('search order with status DELIVERED shows DELIVERED as the current status', async ({
  page,
}) => {
  const order = mockOrder({ status: 'DELIVERED', courierId: 7, id: 7777 })
  await mockGetOrder(page, { status: 200, order })

  const responsePromise = page.waitForResponse(ORDER_SEARCH_ROUTE)
  const orderFoundPage = await orderPage.searchExistingOrder(order.id)
  await responsePromise

  await orderFoundPage.verifyOrderDetails(order.customerName, order.customerPhone, order.comment)
  await orderFoundPage.verifyCurrentStatus('DELIVERED')
  // previous statuses are shown, but not as current
  await expect(orderFoundPage.page.getByTestId('status-OPEN')).toBeVisible()
  await expect(orderFoundPage.page.getByTestId('status-ACCEPTED')).toBeVisible()
  await expect(orderFoundPage.page.getByTestId('status-INPROGRESS')).toBeVisible()
})

test('search order: empty response body shows "Order not found"', async ({ page }) => {
  await mockGetOrder(page, { status: 200 })

  const responsePromise = page.waitForResponse(ORDER_SEARCH_ROUTE)
  const orderNotFoundPage = await orderPage.searchNonExistingOrder(123)
  await responsePromise

  await orderNotFoundPage.verifyIsOpened()
  await expect(orderNotFoundPage.title).toHaveText('Order not found')
  await expect(orderNotFoundPage.description).toHaveText('Check the tracking code')
})

test('search order: server answers 500 and the server error page is shown', async ({ page }) => {
  await mockGetOrder(page, { status: 500 })

  const responsePromise = page.waitForResponse(ORDER_SEARCH_ROUTE)
  const serverErrorPage = await orderPage.searchOrderWithServerError(123)
  await responsePromise

  await serverErrorPage.verifyIsOpened()
  await expect(serverErrorPage.title).toHaveText('An unexpected error has occurred')
  await expect(serverErrorPage.description).toHaveText('Please retry your request later')
})
