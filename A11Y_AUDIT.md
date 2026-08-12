# Accessibility Audit Instructions (Lighthouse)

This guide explains how to run a Lighthouse accessibility audit on the Legal Helper GE application to verify that the accessibility score meets our target of ≥ 90.

## Prerequisites

1.  **Google Chrome:** Lighthouse is built into the Chrome browser.
2.  **Running Application:** The application must be running locally.

## How to Run the Audit

1.  **Open the App in Incognito Mode:** Launch Chrome in Incognito Mode to prevent browser extensions from interfering with the audit results. Navigate to the local URL of the application.

2.  **Open Chrome DevTools:**
    *   Right-click anywhere on the page and select "Inspect".
    *   Alternatively, use the keyboard shortcut:
        *   **macOS:** `Cmd + Option + I`
        *   **Windows/Linux:** `Ctrl + Shift + I`

3.  **Navigate to the Lighthouse Tab:** In the DevTools panel, find and click on the "Lighthouse" tab. It might be behind the `>>` icon if the panel is narrow.

4.  **Configure the Audit:**
    *   **Mode:** Leave it on "Navigation (Default)".
    *   **Device:** Select "Desktop" or "Mobile". It's good practice to test both.
    *   **Categories:** Uncheck all categories except for **"Accessibility"**. This will make the audit run faster and focus only on what we need to measure.

5.  **Run the Audit:** Click the **"Analyze page load"** button.

6.  **Review the Report:**
    *   Lighthouse will run its tests and generate a report.
    *   The accessibility score will be displayed at the top of the report as a number out of 100.
    *   **Expected Score:** The score should be **90 or higher**.
    *   The report will also list any identified issues, categorized by severity, along with suggestions for how to fix them.

## Testing Different Pages

Lighthouse only audits the current page view. To test the accessibility of different parts of the application (e.g., modals, form views, result pages), you must navigate to that view *first* and then run the audit. For dynamic components like modals or slide-out panels, use the "Snapshot" mode in Lighthouse to analyze the current state of the DOM.
