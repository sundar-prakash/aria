import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page, context }) => {
    // Clear cookies and reset mock DB before each test
    await context.clearCookies()
    await page.request.post('/api/test/reset')
  })

  test('should display login page layout', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('h1')).toContainText('Welcome back')
    await expect(page.locator('#login-email')).toBeVisible()
    await expect(page.locator('#login-password')).toBeVisible()
  })

  test('should show error with invalid login credentials', async ({ page }) => {
    await page.goto('/login')
    await page.fill('#login-email', 'user@example.com')
    await page.fill('#login-password', 'wrong-password')
    await page.click('#login-submit-btn')

    // Expect a toast or error message to appear
    await expect(page.locator('role=alert')).toBeVisible()
  })

  test('should log in successfully with valid credentials and redirect to onboarding', async ({ page }) => {
    await page.goto('/login')
    await page.fill('#login-email', 'test@example.com')
    await page.fill('#login-password', 'correct-password')
    await page.click('#login-submit-btn')

    // Under mock mode, new user is not onboarded, so it should redirect to onboarding/profile
    await expect(page).toHaveURL(/\/onboarding\/profile/)
  })

  test('should sign up successfully and show check email screen', async ({ page }) => {
    await page.goto('/signup')
    await page.fill('#signup-name', 'Jane Doe')
    await page.fill('#signup-email', 'jane@example.com')
    await page.fill('#signup-password', 'Password123')
    await page.click('#signup-submit-btn')

    await expect(page.locator('h2')).toContainText('Check your email')
  })

  test('should trigger Google OAuth redirect', async ({ page }) => {
    await page.goto('/login')
    await page.click('#google-login-btn')

    // Google OAuth is mocked to redirect back to the next route
    await expect(page).toHaveURL(/\/onboarding\/profile/)
  })

  test('should handle forgot password request', async ({ page }) => {
    await page.goto('/forgot-password')
    await page.fill('#reset-email', 'user@example.com')
    await page.click('#reset-submit-btn')

    await expect(page.locator('h2')).toContainText('Check your email')
  })
})
