import { test, expect } from '@playwright/test'

test.describe('Onboarding Flow', () => {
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
    ])
  })

  test('should complete step 1: Personal Details', async ({ page }) => {
    await page.goto('/onboarding/profile')
    await expect(page.locator('h1')).toContainText('Personal Details')

    await page.fill('#pd-fullname', 'Alice Smith')
    await page.fill('#pd-age', '25')
    await page.click('label[for="pd-gender-female"]')
    await page.click('#pd-submit-btn')

    // Should redirect to step 2: Career Details
    await expect(page).toHaveURL(/\/onboarding\/career/)
  })

  test('should complete step 2: Career Details', async ({ page }) => {
    // Navigate straight to Career Details
    await page.goto('/onboarding/career')
    await expect(page.locator('h1')).toContainText('Career & skills')

    await page.fill('#cd-target-role', 'Full Stack Developer')
    await page.selectOption('#cd-status', 'working')
    await page.click('button:has-text("mid")')
    await page.click('button:has-text("React")')
    await page.click('button[type="submit"]')

    // Should redirect to step 3: Gemini Key
    await expect(page).toHaveURL(/\/onboarding\/gemini/)
  })

  test('should complete step 3: Gemini Key by skipping and reach dashboard', async ({ page }) => {
    await page.goto('/onboarding/gemini')
    await expect(page.locator('h1')).toContainText('Gemini API Key')

    await page.click('#gemini-key-skip-btn')

    // Should redirect to the dashboard
    await expect(page).toHaveURL(/\/dashboard/)
  })
})
