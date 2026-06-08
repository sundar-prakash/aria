import { test, expect } from '@playwright/test'

test.describe('Analytics Page E2E', () => {
  test.beforeEach(async ({ page, context }) => {
    // Reset mock DB before each test
    await page.request.post('/api/test/reset')
    // Inject mock auth cookie to simulate logged-in status
    await context.addCookies([
      {
        name: 'mock-logged-in',
        value: 'true',
        domain: 'localhost',
        path: '/',
      },
      {
        name: 'mock-onboarded',
        value: 'true',
        domain: 'localhost',
        path: '/',
      },
    ])
  })

  test('should load analytics deep dive page and display empty state when no interviews completed', async ({ page }) => {
    // Navigate to analytics page
    await page.goto('/dashboard/analytics')

    // Verify title and page header
    await expect(page.locator('h1')).toContainText('Analytics Deep Dive')

    // Verify empty state is displayed
    await expect(page.locator('text=No analytics data yet')).toBeVisible()
    await expect(page.locator('text=Start First Interview')).toBeVisible()
  })
})
