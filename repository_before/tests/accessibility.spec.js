import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility Tests', () => {
  test('should have no accessibility violations on main page', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.task-grid');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    
    // This test will FAIL on repository_before due to:
    // - Poor color contrast
    // - Missing form labels
    // - Missing ARIA attributes
    // - Non-semantic interactive elements
    expect(accessibilityScanResults.violations).toHaveLength(0);
  });

  test('form inputs should have associated labels', async ({ page }) => {
    await page.goto('/');
    
    // Check if task input has a label
    const taskInput = page.locator('.task-input');
    const taskInputId = await taskInput.getAttribute('id');
    
    // Should have either aria-label or associated label element
    const hasAriaLabel = await taskInput.getAttribute('aria-label');
    const hasLabelFor = taskInputId ? await page.locator(`label[for="${taskInputId}"]`).count() : 0;
    
    // This test will FAIL - inputs have no labels
    expect(hasAriaLabel || hasLabelFor > 0).toBeTruthy();
  });

  test('images should have alt text', async ({ page }) => {
    await page.goto('/');
    
    const images = page.locator('img');
    const count = await images.count();
    
    for (let i = 0; i < count; i++) {
      const altText = await images.nth(i).getAttribute('alt');
      // This test will FAIL - logo image has no alt text
      expect(altText).toBeTruthy();
    }
  });

  test('interactive elements should be keyboard accessible', async ({ page }) => {
    await page.goto('/');
    
    // Navigate to user menu using keyboard
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Try to activate user menu with Enter
    const userMenu = page.locator('.user-menu');
    await userMenu.focus();
    await page.keyboard.press('Enter');
    
    // Dropdown should be visible
    const dropdown = page.locator('.dropdown-menu');
    // This test will FAIL - user menu not properly keyboard accessible
    await expect(dropdown).toBeVisible();
  });

  test('modal should trap focus when open', async ({ page }) => {
    await page.goto('/');
    
    // Click on a task to open modal
    await page.locator('.task-card').first().click();
    await expect(page.locator('.modal')).toBeVisible();
    
    // Tab through modal elements
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Focus should stay within modal
    const focusedElement = page.locator(':focus');
    const isInModal = await focusedElement.evaluate(el => {
      return el.closest('.modal') !== null;
    });
    
    // This test will FAIL - no focus trap implemented
    expect(isInModal).toBeTruthy();
  });

  test('modal should have proper ARIA attributes', async ({ page }) => {
    await page.goto('/');
    
    // Open modal
    await page.locator('.task-card').first().click();
    const modal = page.locator('.modal');
    await expect(modal).toBeVisible();
    
    // Check for role="dialog"
    const role = await modal.getAttribute('role');
    // This test will FAIL - modal has no role attribute
    expect(role).toBe('dialog');
    
    // Check for aria-modal="true"
    const ariaModal = await modal.getAttribute('aria-modal');
    expect(ariaModal).toBe('true');
  });

  test('close button should have accessible name', async ({ page }) => {
    await page.goto('/');
    
    await page.locator('.task-card').first().click();
    const closeBtn = page.locator('.modal-close');
    
    const ariaLabel = await closeBtn.getAttribute('aria-label');
    const textContent = await closeBtn.textContent();
    
    // This test will FAIL - close button only has × symbol, no aria-label
    expect(ariaLabel || textContent?.toLowerCase().includes('close')).toBeTruthy();
  });
});
