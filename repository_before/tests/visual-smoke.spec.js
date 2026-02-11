import { test, expect } from '@playwright/test';

test.describe('Runtime UI Smoke Tests', () => {
  test('page should load without errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    
    await page.goto('/');
    
    // Page should load
    await expect(page.locator('body')).toBeVisible();
    
    // No JS errors
    expect(errors).toHaveLength(0);
  });

  test('main UI elements should be visible', async ({ page }) => {
    await page.goto('/');
    
    // Navbar
    await expect(page.locator('.navbar')).toBeVisible();
    
    // Header
    await expect(page.locator('.header h1')).toBeVisible();
    
    // Task form
    await expect(page.locator('.task-form')).toBeVisible();
    
    // Task grid
    await expect(page.locator('.task-grid')).toBeVisible();
    
    // Footer
    await expect(page.locator('.footer')).toBeVisible();
  });

  test('task cards should render with content', async ({ page }) => {
    await page.goto('/');
    
    const taskCards = page.locator('.task-card');
    const count = await taskCards.count();
    
    expect(count).toBeGreaterThan(0);
    
    // Each card should have visible content
    for (let i = 0; i < count; i++) {
      const title = taskCards.nth(i).locator('.task-title');
      await expect(title).toBeVisible();
      const text = await title.textContent();
      expect(text.length).toBeGreaterThan(0);
    }
  });

  test('empty state should show helpful message', async ({ page }) => {
    await page.goto('/');
    
    // Filter to show no tasks
    await page.locator('.filter-select').selectOption('completed');
    
    // Delete all completed tasks to trigger empty state
    // Or check if filtering results in empty
    const taskCards = page.locator('.task-card');
    const count = await taskCards.count();
    
    if (count === 0) {
      const emptyState = page.locator('.empty-state');
      await expect(emptyState).toBeVisible();
      
      // Empty state should have helpful text
      const text = await emptyState.textContent();
      // This test will FAIL - empty state has no text
      expect(text.length).toBeGreaterThan(0);
    }
  });
});

test.describe('Visual Contrast Tests', () => {
  test('heading should have sufficient color contrast', async ({ page }) => {
    await page.goto('/');
    
    const heading = page.locator('.header h1');
    const color = await heading.evaluate(el => getComputedStyle(el).color);
    
    // Parse RGB values
    const rgb = color.match(/\d+/g).map(Number);
    
    // Calculate relative luminance (simplified check)
    // For #aaa (170,170,170) on white, contrast is ~2.3:1 (fails WCAG AA 4.5:1)
    const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    
    // This test will FAIL - text is too light (#aaa = 170/255 ≈ 0.67 luminance)
    // For good contrast on white bg, we need darker text (luminance < 0.4)
    expect(luminance).toBeLessThan(0.4);
  });

  test('body text should have sufficient contrast', async ({ page }) => {
    await page.goto('/');
    
    const body = page.locator('body');
    const color = await body.evaluate(el => getComputedStyle(el).color);
    
    const rgb = color.match(/\d+/g).map(Number);
    const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    
    // This test will FAIL - body color is #999 (too light)
    expect(luminance).toBeLessThan(0.4);
  });

  test('footer links should have sufficient contrast', async ({ page }) => {
    await page.goto('/');
    
    const footerLink = page.locator('.footer-link').first();
    const color = await footerLink.evaluate(el => getComputedStyle(el).color);
    
    const rgb = color.match(/\d+/g).map(Number);
    
    // Footer is dark (#1a1a2e), links are #555
    // For dark bg, we need light text (high luminance)
    const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    
    // This test will FAIL - #555 on dark bg has poor contrast
    // Need luminance > 0.6 for good visibility on dark background
    expect(luminance).toBeGreaterThan(0.6);
  });

  test('priority badges should have readable text', async ({ page }) => {
    await page.goto('/');
    
    const badges = page.locator('.priority-badge');
    const count = await badges.count();
    
    for (let i = 0; i < count; i++) {
      const badge = badges.nth(i);
      const bg = await badge.evaluate(el => getComputedStyle(el).backgroundColor);
      const color = await badge.evaluate(el => getComputedStyle(el).color);
      
      // White text on light colors (yellow, light green) fails contrast
      const textRgb = color.match(/\d+/g).map(Number);
      const bgRgb = bg.match(/\d+/g).map(Number);
      
      // Calculate simple contrast difference
      const textLum = (textRgb[0] + textRgb[1] + textRgb[2]) / 3;
      const bgLum = (bgRgb[0] + bgRgb[1] + bgRgb[2]) / 3;
      const contrast = Math.abs(textLum - bgLum);
      
      // This test will FAIL for medium/low priority - white on yellow/green
      expect(contrast).toBeGreaterThan(100);
    }
  });
});
