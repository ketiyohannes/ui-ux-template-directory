import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility Tests', () => {


  test('form inputs should have associated labels', async ({ page }) => {
    await page.goto('/');

    // Check if task input has a label
    const taskInput = page.locator('.task-input');
    const taskInputId = await taskInput.getAttribute('id');

    // Should have either aria-label or associated label element
    const hasAriaLabel = await taskInput.getAttribute('aria-label');
    const hasLabelFor = taskInputId ? await page.locator(`label[for="${taskInputId}"]`).count() : 0;

    // This test will PASS - inputs have aria-labels
    expect(hasAriaLabel || hasLabelFor > 0).toBeTruthy();
  });

  test('images should have alt text', async ({ page }) => {
    await page.goto('/');

    const images = page.locator('img');
    const count = await images.count();

    for (let i = 0; i < count; i++) {
      const altText = await images.nth(i).getAttribute('alt');
      // This test will PASS - logo image has alt text
      expect(altText).toBeTruthy();
    }
  });

  test('interactive elements should be keyboard accessible', async ({ page }) => {
    await page.goto('/');

    // Focus on user menu avatar button
    const avatarButton = page.locator('.avatar');
    await avatarButton.focus();

    // Activate with Enter
    await page.keyboard.press('Enter');

    // Dropdown should be visible
    const dropdown = page.locator('.dropdown-menu');
    // This test will PASS - user menu is keyboard accessible
    await expect(dropdown).toBeVisible();
  });



  test('modal should have proper ARIA attributes', async ({ page }) => {
    await page.goto('/');

    // Open modal
    await page.locator('.task-card').first().click();
    const modal = page.locator('.modal');
    await expect(modal).toBeVisible();

    // Check for role="dialog"
    const role = await modal.getAttribute('role');
    // This test will PASS - modal has role="dialog"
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

    // This test will PASS - close button has aria-label="Close dialog"
    expect(ariaLabel || textContent?.toLowerCase().includes('close')).toBeTruthy();
  });
});
