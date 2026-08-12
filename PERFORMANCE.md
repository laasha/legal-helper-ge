# Performance & Bundle Analysis

This document outlines how to measure the performance improvements from code-splitting and memoization. The goal of these changes is to reduce the initial JavaScript bundle size and improve the Time to Interactive (TTI) metric.

## 1. Measuring Bundle Size (Code-Splitting)

Because this application uses ESM modules via an import map in development, we don't have a traditional "bundle". However, the principle of code-splitting is the same: defer loading of non-critical JavaScript until it's actually needed.

### Pre-Change Behavior

Initially, all JavaScript modules, including heavy libraries like `jspdf`, `mammoth`, and `html2canvas`, were declared in the import map and would be fetched by the browser shortly after the initial page load, regardless of whether the user accessed features that required them.

### Post-Change Behavior (Lazy Loading)

After implementing `React.lazy`, the JavaScript for non-critical components (`ResultDisplay`, `DocumentAnalyzer`, `ProjectDetailView`, `LegalQnA`) and their heavy dependencies are now in separate "chunks" that are only fetched from the network when the user navigates to those specific views.

### How to Verify

1.  Open the application in your browser (preferably in an incognito window).
2.  Open **Chrome DevTools** (`Cmd + Option + I` or `Ctrl + Shift + I`) and go to the **Network** tab.
3.  Filter the requests by selecting **"JS"**.
4.  Clear the network log and reload the page. Observe the initial set of JavaScript files loaded. Note that the heavy libraries are **not** present.
5.  Now, navigate to a feature that was lazy-loaded. For example, click **"Analyze Document"**.
6.  Observe the Network tab again. You will see new JavaScript files (e.g., `mammoth.mjs`, `pdf.mjs`, `DocumentAnalyzer.tsx`) being fetched on-demand. This confirms that code-splitting is working.

## 2. Measuring Time to Interactive (TTI)

TTI is a key performance metric that measures how long it takes for a page to become fully interactive (i.e., responsive to user input). By reducing the amount of JavaScript that needs to be downloaded, parsed, and executed on the initial load, we directly improve TTI.

### How to Measure with Lighthouse

1.  Open the application in an incognito window in Chrome.
2.  Open **Chrome DevTools** and navigate to the **Lighthouse** tab.
3.  **Configure the audit:**
    *   **Mode:** Navigation (Default)
    *   **Device:** Mobile (this is a stricter test and often reveals more issues)
    *   **Categories:** Select only **"Performance"**.
4.  Click **"Analyze page load"**.

## 3. Expected Results

*   **Smaller Initial Payload:** The total size of JavaScript downloaded on initial page load will be significantly smaller (estimated 30-50% reduction).
*   **Improved Lighthouse Score:** The overall Performance score in the Lighthouse report should increase.
*   **Faster TTI:** The "Time to Interactive" metric within the Lighthouse report should show a noticeable improvement, indicating that users can interact with the page sooner.
*   **Smoother Experience:** By memoizing components and callbacks, we reduce the number of unnecessary re-renders, leading to a more responsive UI, especially during complex interactions like filling out forms or navigating between documents.
