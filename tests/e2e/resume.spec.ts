import { test, expect } from '@playwright/test'

test.describe('Resume Manager Flow', () => {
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

  test('should display the empty state, upload a PDF resume, and display ATS results', async ({ page }) => {
    // Navigate to the resume page
    await page.goto('/dashboard/resume')
    
    // Verify headings
    await expect(page.locator('h1')).toContainText('Resume Manager')
    await expect(page.locator('text=Drag your resume here')).toBeVisible()

    // Create a mock PDF buffer (starts with %PDF magic bytes)
    const mockPdfBuffer = Buffer.concat([
      Buffer.from([0x25, 0x50, 0x44, 0x46]), // %PDF magic bytes
      Buffer.from('\nDummy PDF content for testing'),
    ])

    // Upload the file
    await page.setInputFiles('input[type="file"]', {
      name: 'my_resume.pdf',
      mimeType: 'application/pdf',
      buffer: mockPdfBuffer,
    })

    // It should trigger upload state and poll status.
    // Wait for the ATS Score Ring to be displayed (score is 85 from our mock bypass).
    const scoreRing = page.locator('text=85')
    await expect(scoreRing).toBeVisible({ timeout: 15000 })

    // Verify feedback panel items are visible
    await expect(page.locator('text=Contact Info')).toBeVisible()
    await expect(page.locator('text=Summary')).toBeVisible()

    // Click the Suggestions tab to make them visible
    await page.click('#tab-suggestions')
    await expect(page.locator('text=Add target role explicitly to summary.')).toBeVisible()
  })
})
