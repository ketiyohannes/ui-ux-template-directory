import { test, expect } from '@playwright/test';

test.describe('Layout & Responsiveness Tests', () => {
  test('should not have horizontal scroll on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    // Check for horizontal overflow
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = await page.evaluate(() => window.innerWidth);

    // This test will PASS - responsive design implemented
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth);
  });

  test('navbar should be visible on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const navbar = page.locator('.navbar');
    await expect(navbar).toBeVisible();

    // Check navbar doesn't overflow viewport
    const navbarBox = await navbar.boundingBox();
    // This test will PASS - navbar is responsive
    expect(navbarBox.width).toBeLessThanOrEqual(375);
  });



  test('task grid should adapt to mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const taskCards = page.locator('.task-card');
    const firstCard = taskCards.first();
    const cardBox = await firstCard.boundingBox();

    // Cards should be nearly full width on mobile
    // This test will PASS - grid adapts to single column on mobile
    expect(cardBox.width).toBeGreaterThan(300);
  });

  test('modal should fit mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    await page.locator('.task-card').first().click();
    const modal = page.locator('.modal');
    await expect(modal).toBeVisible();

    const modalBox = await modal.boundingBox();
    // This test will PASS - modal is responsive
    expect(modalBox.width).toBeLessThanOrEqual(375 - 32); // with some margin
  });

  test('content should not stretch too wide on large screens', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');

    const mainContent = page.locator('.main-content');
    const contentBox = await mainContent.boundingBox();

    // Content should have max-width for readability
    // This test will PASS - max-width: 1200px is set
    expect(contentBox.width).toBeLessThanOrEqual(1400);
  });

  test('task grid should have reasonable columns on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');

    // Get all task cards and check their layout
    const taskCards = page.locator('.task-card');
    const count = await taskCards.count();

    if (count >= 2) {
      const firstBox = await taskCards.nth(0).boundingBox();
      const secondBox = await taskCards.nth(1).boundingBox();

      // Cards should be in a grid, not too stretched
      // On very wide screens, cards shouldn't be excessively wide
      expect(firstBox.width).toBeLessThan(600);
    }
  });
});
