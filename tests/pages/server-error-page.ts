import { Locator, Page, test } from '@playwright/test'
import { AuthorizedPage } from './authorized-page'

// page shown when the backend answers with 5xx
export class ServerErrorPage extends AuthorizedPage {
  readonly container: Locator
  readonly title: Locator
  readonly description: Locator

  constructor(page: Page) {
    super(page)
    this.container = page.getByTestId('serverError-container')
    this.title = page.getByTestId('serverError-title')
    this.description = page.getByTestId('serverError-description')
  }

  async verifyIsOpened(): Promise<void> {
    await test.step('Verify "server error" page', async () => {
      for (const element of [this.container, this.title, this.description]) {
        await this.checkElementVisibility(element)
      }
    })
  }
}
