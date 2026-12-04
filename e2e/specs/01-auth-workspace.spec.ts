import { test, expect, type Page } from 'playwright/test'

const AR_HERO = 'وظّف المواهب التقنية بوضوح، لا بالتخمين'
const EN_HERO = 'Hire technical talent with clarity, not guesswork'

async function signUp(page: Page, email: string, password: string) {
  await page.goto('/en/signup')
  await page.locator('input[type="email"]').fill(email)
  await page.locator('input[type="password"]').fill(password)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page).toHaveURL(/\/en\/workspace$/)
  await expect(page.getByRole('heading', { name: 'Your Workspace' })).toBeVisible()
}

async function signOut(page: Page) {
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/\/en\/signin$/)
}

test.describe('Ticket 01 — Bilingual shell, auth & workspace isolation', () => {
  test('Arabic RTL and English LTR switching updates direction and text', async ({ page }) => {
    await page.goto('/ar')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.getByRole('heading', { name: AR_HERO })).toBeVisible()

    await page.getByRole('button', { name: 'EN' }).first().click()
    await expect(page).toHaveURL(/\/en$/)
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.getByRole('heading', { name: EN_HERO })).toBeVisible()

    await page.getByRole('button', { name: 'عربي' }).first().click()
    await expect(page).toHaveURL(/\/ar$/)
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.getByRole('heading', { name: AR_HERO })).toBeVisible()
  })

  test('one-click Demo Login signs into the seeded demo Workspace', async ({ page }) => {
    await page.goto('/en/signin')
    await page.getByRole('button', { name: 'Demo Login' }).click()
    await expect(page).toHaveURL(/\/en\/workspace$/)
    await expect(page.getByRole('heading', { name: 'Your Workspace' })).toBeVisible()
    await expect(page.getByText('Senior Backend Engineer').first()).toBeVisible()
  })

  test('two distinct HR users cannot see each other Workspace jobs', async ({ page, request }) => {
    const stamp = Date.now()
    const userA = `usera_${stamp}@example.com`
    const userB = `userb_${stamp}@example.com`
    const password = 'BaseerahTest2026!'
    const jobA = `Job A ${stamp}`

    // Unauthenticated API access is rejected.
    const anon = await request.get('/api/jobs')
    expect(anon.status()).toBe(401)

    // User A signs up and creates a job.
    await signUp(page, userA, password)
    await page.getByPlaceholder('e.g. Senior Backend Engineer').fill(jobA)
    await page.getByRole('button', { name: 'Create job' }).click()
    await expect(page.getByText(jobA).first()).toBeVisible()

    // User A's API returns the job.
    const aRes = await page.request.get('/api/jobs')
    expect(aRes.status()).toBe(200)
    const aBody = (await aRes.json()) as { jobs: { title: string }[] }
    expect(aBody.jobs.map((j) => j.title)).toContain(jobA)

    // Sign out and sign up User B.
    await signOut(page)
    await signUp(page, userB, password)

    // User B cannot see User A's job in the UI.
    await expect(page.getByText(jobA)).toHaveCount(0)

    // User B's API response does not include User A's job.
    const bRes = await page.request.get('/api/jobs')
    expect(bRes.status()).toBe(200)
    const bBody = (await bRes.json()) as { jobs: { title: string }[] }
    expect(bBody.jobs.map((j) => j.title)).not.toContain(jobA)
  })
})