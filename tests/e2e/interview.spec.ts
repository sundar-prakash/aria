import { test, expect } from '@playwright/test'

test.describe('Interview Simulation E2E', () => {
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

  test('should configure a simulation, pass preflight checks, trigger anti-cheat warnings, and complete the interview', async ({ page }) => {
    page.on('console', (msg) => console.log('PAGE CONSOLE:', msg.text()))
    page.on('pageerror', (err) => console.error('PAGE ERROR:', err.message))

    // 1. Navigate to Interviews page
    await page.goto('/dashboard/interviews')
    await expect(page.locator('h1')).toContainText('Mock Interviews')

    // 2. Open Config Modal
    await page.click('button:has-text("New Simulation")')
    await expect(page.locator('#modal-title')).toContainText('Configure Simulator')

    // 3. Fill details and submit
    await page.fill('#target_role', 'Quality Assurance Engineer')
    await page.waitForTimeout(500)
    await page.click('button:has-text("Generate Interview Session")')

    // 4. Verify redirect to preflight checks page
    await expect(page.locator('h1')).toContainText('ARIA Preflight Check')
    await expect(page.locator('text=Quality Assurance Engineer')).toBeVisible()

    // 5. Complete checks
    await page.click('button:has-text("Allow Camera")')
    await expect(page.locator('text=✓ Camera Active')).toBeVisible()

    await page.click('button:has-text("Allow Microphone")')
    await expect(page.locator('text=✓ Microphone Active')).toBeVisible()

    await page.click('button:has-text("Share Screen")')
    await expect(page.locator('text=✓ Screen Sharing Approved')).toBeVisible()

    // 6. Begin interview
    const beginBtn = page.locator('button:has-text("Begin Interview Room →")')
    await expect(beginBtn).toBeEnabled()
    await beginBtn.click()

    // 7. Fullscreen overlay lock check
    await expect(page.locator('h2:has-text("Fullscreen Lock Required")')).toBeVisible({ timeout: 15000 })
    await page.click('button:has-text("Enter Simulation Room")')

    // 8. Go through interview loop & check proctoring warnings
    for (let i = 1; i <= 5; i++) {
      // Wait for listening state (Done Speaking button becomes visible)
      const doneBtn = page.locator('button:has-text("Done Speaking")')
      await expect(doneBtn).toBeVisible({ timeout: 15000 })

      // Trigger copy/paste proctoring warning on first question
      if (i === 1) {
        await page.keyboard.press('Control+KeyC')
        await expect(page.locator('text=Copy/paste operations are disabled during the interview')).toBeVisible()
      }

      // Click Done Speaking to advance
      await doneBtn.click()
    }

    // 9. Verify completion report
    await expect(page.locator('h1')).toContainText('Interview Complete!')
    await expect(page.locator('h2')).toContainText('Initial Assessment Summary')
    await expect(page.locator('text=Overall Score')).toBeVisible()

    // 10. Return to Dashboard
    await page.click('button:has-text("Return to Dashboard")')
    await expect(page.locator('h1')).toContainText('Welcome back')
  })
})
