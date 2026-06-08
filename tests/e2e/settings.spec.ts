import { test, expect } from '@playwright/test'

test.describe('Settings Page E2E', () => {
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

  test('should load settings, update profile, switch tabs, and update Gemini API key', async ({ page }) => {
    // Navigate to settings page
    await page.goto('/dashboard/settings')

    // Verify title and page header
    await expect(page.locator('h1')).toContainText('Settings')
    await expect(page.locator('h2')).toContainText('Profile Settings')

    // 1. Update Profile Settings
    await page.fill('#full-name', 'Alice Tester')
    await page.fill('#age', '25')
    await page.click('label[for="gender-male"]')
    await page.fill('#target-role', 'Senior Frontend Engineer')
    await page.selectOption('#career-status', 'working')
    await page.click('button:has-text("mid")')
    await page.click('button:has-text("Save Settings")')

    // Expect a success toast (using toaster or page alerts, wait for a bit)
    await expect(page.locator('text=Profile settings saved successfully!')).toBeVisible()

    // 2. Switch to Gemini API Key tab
    await page.click('#tab-key')
    await expect(page.locator('h2')).toContainText('Gemini API Key')
    await expect(page.locator('#tab-key-panel')).toBeVisible()

    // Test API key validations
    await page.fill('#api-key', 'invalid-key')
    await page.click('button:has-text("Update API Key")')
    await expect(page.locator('text=API key seems too short')).toBeVisible()

    // Test successful key update
    await page.fill('#api-key', 'AIzaSyTestKey1234567890abcdefghijklm')
    await page.click('button:has-text("Update API Key")')
    await expect(page.locator('text=Gemini API key updated securely!')).toBeVisible()
  })
})
