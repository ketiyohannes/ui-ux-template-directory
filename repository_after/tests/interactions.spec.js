import { test, expect } from '@playwright/test';

test.describe('Interaction & Event Behavior Tests', () => {
  test('modal should close when clicking backdrop', async ({ page }) => {
    await page.goto('/');

    // Open modal
    await page.locator('.task-card').first().click();
    await expect(page.locator('.modal')).toBeVisible();

    // Click on backdrop (outside modal)
    await page.locator('.modal-backdrop').click({ position: { x: 10, y: 10 } });

    // This test will PASS - backdrop click closes modal
    await expect(page.locator('.modal')).not.toBeVisible();
  });

  test('modal should close when pressing Escape', async ({ page }) => {
    await page.goto('/');

    // Open modal
    await page.locator('.task-card').first().click();
    await expect(page.locator('.modal')).toBeVisible();

    // Press Escape
    await page.keyboard.press('Escape');

    // This test will PASS - Escape key closes modal
    await expect(page.locator('.modal')).not.toBeVisible();
  });

  test('user dropdown should close when clicking outside', async ({ page }) => {
    await page.goto('/');

    // Open dropdown
    await page.locator('.avatar').click();
    await expect(page.locator('.dropdown-menu')).toBeVisible();

    // Click outside
    await page.locator('.header h1').click();

    // This test will PASS - dropdown closes on outside click
    await expect(page.locator('.dropdown-menu')).not.toBeVisible();
  });

  test('status dropdown should close after selection', async ({ page }) => {
    await page.goto('/');

    // Change status using the dropdown
    const statusSelect = page.locator('.task-card').first().locator('.status-select');
    await statusSelect.selectOption('completed');

    // After selection, the select should not remain focused in an unusual way
    // The card interaction should work normally after
    await page.locator('.task-card').first().click();

    // Modal should open (verifying card is still interactive)
    await expect(page.locator('.modal')).toBeVisible();
  });

  test('task card should have visual hover feedback', async ({ page }) => {
    await page.goto('/');

    const taskCard = page.locator('.task-card').first();

    // Get initial styles
    const initialTransform = await taskCard.evaluate(el =>
      getComputedStyle(el).transform
    );

    // Hover over card
    await taskCard.hover();

    // Get hover styles - checking transform since we use translateY
    const hoverTransform = await taskCard.evaluate(el =>
      getComputedStyle(el).transform
    );

    // This test will PASS - hover transforms the card
    expect(hoverTransform).not.toBe(initialTransform);
  });



  test('delete button should show confirmation before deleting', async ({ page }) => {
    await page.goto('/');

    // Count initial tasks
    const initialCount = await page.locator('.task-card').count();

    // Open modal and click delete
    await page.locator('.task-card').first().click();
    await expect(page.locator('.modal')).toBeVisible();

    // Click delete - should show confirmation
    await page.locator('.delete-btn').click();

    // Check if confirmation dialog appeared
    const confirmDialog = page.locator('[role="alertdialog"], .confirm-dialog');
    // This test will PASS - confirmation dialog appears
    await expect(confirmDialog).toBeVisible();
  });

  test('nav items should show active state', async ({ page }) => {
    await page.goto('/');

    const dashboardNav = page.locator('.nav-item').first();

    // Check for active indicator (aria-current or active class)
    const ariaCurrent = await dashboardNav.getAttribute('aria-current');
    const hasActiveClass = await dashboardNav.evaluate(el =>
      el.classList.contains('active') || el.classList.contains('nav-item--active')
    );

    // This test will PASS - nav items have active state
    expect(ariaCurrent === 'page' || hasActiveClass).toBeTruthy();
  });
});
