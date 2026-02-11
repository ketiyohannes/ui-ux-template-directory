import { test, expect } from '@playwright/test';

test.describe('Interaction & Event Behavior Tests', () => {
  test('modal should close when clicking backdrop', async ({ page }) => {
    await page.goto('/');
    
    // Open modal
    await page.locator('.task-card').first().click();
    await expect(page.locator('.modal')).toBeVisible();
    
    // Click on backdrop (outside modal)
    await page.locator('.modal-backdrop').click({ position: { x: 10, y: 10 } });
    
    // This test will FAIL - backdrop click doesn't close modal
    await expect(page.locator('.modal')).not.toBeVisible();
  });

  test('modal should close when pressing Escape', async ({ page }) => {
    await page.goto('/');
    
    // Open modal
    await page.locator('.task-card').first().click();
    await expect(page.locator('.modal')).toBeVisible();
    
    // Press Escape
    await page.keyboard.press('Escape');
    
    // This test will FAIL - Escape key doesn't close modal
    await expect(page.locator('.modal')).not.toBeVisible();
  });

  test('user dropdown should close when clicking outside', async ({ page }) => {
    await page.goto('/');
    
    // Open dropdown
    await page.locator('.user-menu').click();
    await expect(page.locator('.dropdown-menu')).toBeVisible();
    
    // Click outside
    await page.locator('.header h1').click();
    
    // This test will FAIL - dropdown doesn't close on outside click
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
    const initialBg = await taskCard.evaluate(el => 
      getComputedStyle(el).backgroundColor
    );
    
    // Hover over card
    await taskCard.hover();
    
    // Get hover styles
    const hoverBg = await taskCard.evaluate(el => 
      getComputedStyle(el).backgroundColor
    );
    
    // This test will FAIL - no hover state defined
    expect(hoverBg).not.toBe(initialBg);
  });

  test('add button should have visual hover feedback', async ({ page }) => {
    await page.goto('/');
    
    const addBtn = page.locator('.add-btn');
    
    const initialBg = await addBtn.evaluate(el => 
      getComputedStyle(el).backgroundColor
    );
    
    await addBtn.hover();
    
    const hoverBg = await addBtn.evaluate(el => 
      getComputedStyle(el).backgroundColor
    );
    
    // This test will FAIL - no hover state
    expect(hoverBg).not.toBe(initialBg);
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
    const dialogVisible = await confirmDialog.isVisible().catch(() => false);
    
    if (!dialogVisible) {
      // If no confirmation, task was deleted directly
      const newCount = await page.locator('.task-card').count();
      // This test will FAIL - task deleted without confirmation
      expect(newCount).toBe(initialCount); // Should still be same if confirmation required
    }
  });

  test('nav items should show active state', async ({ page }) => {
    await page.goto('/');
    
    const dashboardNav = page.locator('.nav-item').first();
    
    // Check for active indicator (aria-current or active class)
    const ariaCurrent = await dashboardNav.getAttribute('aria-current');
    const hasActiveClass = await dashboardNav.evaluate(el => 
      el.classList.contains('active') || el.classList.contains('nav-item--active')
    );
    
    // This test will FAIL - no active state indication
    expect(ariaCurrent === 'page' || hasActiveClass).toBeTruthy();
  });
});
