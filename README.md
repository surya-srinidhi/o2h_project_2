# Job Opportunities Portal

A lightweight, highly responsive, and elegant **Job Opportunities Portal** built from scratch using pure vanilla technologies: **HTML5, CSS3, and JavaScript**. This project is fully self-contained, does not use external frameworks (no React, no Tailwind), and contains detailed structural explanations for student interviews or portfolios.

---

## 📂 Project Structure

```text
job-portal/
│
├── index.html       # Semantic layout, icons, SEO meta, font linkages
├── css/
│   └── style.css    # Color schemes, dark/light themes HSL system, responsive grid layout
├── js/
│   └── script.js    # Data polling, dynamic mapping, local-storage state, logic filters, and pagination
├── images/          # Image assets directory (empty; SVG vectors used inline)
└── README.md        # Technical explanation guide (This file)
```

---

## ✨ Features and Technical Explanation

Here is a breakdown of the key concepts used in this project, specifically structured to help you explain the application during a technical interview:

### 1. Semantic HTML & Accessibility (a11y)
- **Semantic Structure**: We use standard HTML5 semantic tags like `<header>`, `<main>`, `<section>`, `<nav>`, `<article>`, and `<footer>` rather than generic `<div>` blocks. This enhances search engine ranking (SEO) and helps assistive technologies (like screen readers) parse page layouts correctly.
- **Screen Reader Helpers**: Elements with the `.sr-only` class are visually hidden but readable by screen readers (e.g., input labels).
- **Aria Attributes**: We use `aria-label` on navigation items, `aria-live="polite"` on the jobs container (so screen readers announce dynamically added cards), and `aria-hidden="true"` on presentation-only SVGs to ensure a premium accessible experience.

### 2. Modern Theme Styling (Light & Dark Mode)
- **HSL Theme Variables**: Colors are defined in the CSS `:root` selector using **Hue, Saturation, and Lightness (HSL)**. HSL makes it easy to adjust brightness/contrast programmatically:
  - Default root styles represent **Light Mode**.
  - Changing the body's class to `.dark-mode` overrides key variables to their dark counterparts.
- **Persistence**: We save the user's choice inside `localStorage` (a client-side key-value storage system inside the browser). When the page loads, the JS checks `localStorage` and applies the theme instantly before visual rendering, preventing "flashes" of light background.

### 3. Responsive Styling (Flexbox & CSS Grid)
- **CSS Grid for Listing Layout**: The job list uses a CSS Grid container. Columns are controlled using explicit media queries:
  - **Desktop (>= 1024px)**: `grid-template-columns: repeat(3, 1fr)` (3 cards per row).
  - **Tablet (768px - 1023px)**: `grid-template-columns: repeat(2, 1fr)` (2 cards per row).
  - **Mobile (< 768px)**: `grid-template-columns: 1fr` (1 card per row).
- **Flexbox Layouts**: The navigation header, filters layout, and pagination controls use `display: flex` for direction, alignment, and auto-spacing.

### 4. Dynamic Data Assignment (API & Skeletons)
- **API Consuming**: We fetch sample data from `https://jsonplaceholder.typicode.com/posts` using modern `async/await` syntax.
- **Deterministic Mocking**: Since the API returns only titles and bodies, we assign mock fields (Companies, Locations, Tech Tags) deterministically using the mathematical **Modulo operator (`%`)** on the post IDs:
  ```javascript
  const companyName = sampleCompanies[post.id % sampleCompanies.length];
  ```
- **Loading State (Skeleton Screens)**: Before the API response returns, we inject 6 empty card structures with styling. These skeletons use a custom `@keyframes pulse` background-gradient animation to signify loading.
- **Error Handling**: If the API call fails (network issue or bad status code), the `catch` block intercepts it and renders a beautiful error screen containing an interactive "Retry" button.

### 5. Multi-Criteria Filtering and Pagination
- **Filters**: Add event listeners to input elements (`input` for typing, `change` for dropdowns). Typing or changing dropdown values triggers `handleFilterChange()`, which filters the main data array by comparing substrings, resets the active page to 1, and redraws the cards.
- **Pagination**:
  - The listing displays `itemsPerPage = 6` jobs per page.
  - Clicking Next/Prev increments/decrements `currentPage`, slices the filtered array (`filteredJobs.slice(start, end)`), updates the active page indicator, and scrolls the user back up to the top of the job listings.

---

## 🚀 How to Run the App

1. **Local View**:
   Since the app is pure client-side code, you can double-click `index.html` to open it in any web browser.

2. **Web Server View (Recommended)**:
   To prevent browser cache issues and simulate real loading states, serve the files using a simple HTTP server.
   For example, if you have **Python** installed:
   ```bash
   python -m http.server 8000
   ```
   Or if you use **Node.js**:
   ```bash
   npx serve .
   ```
   Then navigate to `http://localhost:8000` (or the port specified).
