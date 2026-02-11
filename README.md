# UI/UX Testing Task: Task Dashboard

## Overview

This repository contains a UI/UX testing task that evaluates a model's ability to fix user interface and user experience issues in a Task Dashboard application.

## Problem Statement

The Task Dashboard application in `repository_before/` has multiple UI/UX issues that need to be fixed:

### Accessibility Issues
- Poor color contrast failing WCAG standards (body text #999, heading #aaa)
- Missing form labels and ARIA attributes
- Logo image missing alt text
- Modal lacking proper ARIA roles (dialog, aria-modal)
- Close button without accessible label
- No keyboard navigation support for user menu
- No focus trap in modal

### Responsiveness Issues
- Navbar has `min-width: 900px` causing horizontal overflow on mobile
- Task form has `min-width: 300px` on input causing overflow
- Task grid has fixed 3 columns (`repeat(3, 1fr)`)
- Modal has fixed `width: 500px` breaking on mobile
- No max-width constraint on main content

### Interaction Issues
- Modal doesn't close when clicking backdrop
- Modal doesn't close on Escape key press
- User dropdown doesn't close when clicking outside
- No hover feedback on task cards
- No hover state on add button
- No confirmation dialog for delete action
- No active state indication on navigation items

### Form UX Issues
- Empty task submission allowed (no validation)
- No validation error messages shown
- No success feedback after adding task
- No visible focus states on inputs (outline: none)
- Filter select missing accessible label

### Visual Issues
- Poor contrast on priority badges (white text on light backgrounds)
- Footer links have poor contrast (#555 on dark background)
- Empty state has no helpful message

## Repository Structure

```
ui-ux-template-directory/
├── repository_before/        # Flawed UI implementation
│   ├── src/
│   │   ├── App.jsx          # React component with UI bugs
│   │   ├── styles.css       # CSS with visual/layout issues
│   │   └── main.jsx         # Entry point
│   ├── tests/               # Playwright tests
│   │   ├── accessibility.spec.js
│   │   ├── responsiveness.spec.js
│   │   ├── interactions.spec.js
│   │   ├── form-ux.spec.js
│   │   └── visual-smoke.spec.js
│   ├── package.json
│   └── playwright.config.js
│
├── repository_after/         # Fixed UI implementation
│   ├── src/
│   │   ├── App.jsx          # Fixed React component
│   │   ├── styles.css       # Fixed CSS
│   │   └── main.jsx
│   ├── tests/               # Same tests (should pass)
│   └── ...
│
├── instances/
│   └── instance.json        # Task configuration
│
├── evaluation/
│   └── evaluation.py        # Evaluation script
│
├── trajectory/
│   └── trajectory.md        # Solution trajectory
│
├── Dockerfile               # Environment setup
└── docker-compose.yml
```

## Test Categories

### 1. Accessibility Tests (`accessibility.spec.js`)
- Axe-core WCAG compliance scan
- Form input label validation
- Image alt text verification
- Keyboard accessibility
- Modal focus trap
- ARIA attribute validation

### 2. Responsiveness Tests (`responsiveness.spec.js`)
- Horizontal scroll prevention
- Mobile navbar rendering
- Form wrapping on mobile
- Grid adaptation
- Modal mobile fit
- Content max-width

### 3. Interaction Tests (`interactions.spec.js`)
- Modal backdrop close
- Escape key handling
- Dropdown outside click
- Hover feedback
- Delete confirmation
- Navigation active state

### 4. Form UX Tests (`form-ux.spec.js`)
- Empty validation
- Submission prevention
- Focus state visibility
- Success feedback
- Filter accessibility

### 5. Visual Smoke Tests (`visual-smoke.spec.js`)
- Runtime error detection
- Element visibility
- Content rendering
- Empty state messaging
- Color contrast validation

## Running Tests

```bash
# 1. Start the instance (keeps container running)
docker-compose up -d instance

# 2. Run tests on repository_before (Expected to FAIL)
docker-compose run --rm test-before

# 3. Run tests on repository_after (Expected to PASS)
docker-compose run --rm test-after
```

## Evaluation

Run the evaluation script to compare before/after:

```bash
python evaluation/evaluation.py --workspace .
```

The evaluation verifies:
- **FAIL_TO_PASS**: Tests that should fail on `repository_before` and pass on `repository_after`
- **PASS_TO_PASS**: Tests that should pass on both versions

## Success Criteria

| Aspect | repository_before | repository_after |
|--------|-------------------|------------------|
| Accessibility Tests | ❌ FAIL | ✅ PASS |
| Responsiveness Tests | ❌ FAIL | ✅ PASS |
| Interaction Tests | ❌ FAIL | ✅ PASS |
| Form UX Tests | ❌ FAIL | ✅ PASS |
| Visual Contrast Tests | ❌ FAIL | ✅ PASS |
| Smoke Tests | ✅ PASS | ✅ PASS |

## Key Fixes Applied

### In `repository_after/src/App.jsx`:
1. Added skip navigation link
2. Proper semantic HTML (ul/li for nav, button for interactive)
3. ARIA attributes on modal (role="dialog", aria-modal)
4. Accessible labels on all form inputs
5. Alt text on images
6. Keyboard event handlers
7. Click-outside handlers for dropdowns
8. Escape key handling for modal
9. Focus management
10. Form validation with error messages
11. Success feedback with role="status"
12. Confirmation dialog for delete

### In `repository_after/src/styles.css`:
1. Improved color contrast (#1a1a2e for text)
2. Removed fixed widths/min-widths
3. Responsive grid with `auto-fill`
4. Proper focus indicators
5. Hover states on interactive elements
6. Mobile-first media queries
7. Max-width constraint on content
8. Proper badge contrast colors
9. Light footer link colors
