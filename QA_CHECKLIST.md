# Manual QA Checklist for Legal Helper GE

This document outlines the manual testing steps to ensure no regressions have been introduced after a code change.

## 1. General Setup & Verification

- [ ] **Run the application locally.**
- [ ] **Open the browser's developer console.** Verify there are no critical errors on page load.
- [ ] **Initial UI:** The main page should load correctly, displaying the header, hero section, and feature selectors.

## 2. Guest User Experience (Incognito Mode)

### 2.1. Document Generation (Chat)
- [ ] Click on "Generate Document".
- [ ] From the document list, select "Rental Lease Agreement".
- [ ] From the mode selector, choose "Interactive Chat".
- [ ] The chat interface should appear with an initial question.
- [ ] Answer several questions from the AI assistant. The chat should flow naturally.
- [ ] When the AI asks to generate the document, click the "Generate Document" button.
- [ ] The payment modal should appear. Click "Pay".
- [ ] A loading spinner should display, followed by the "Result Display" view.
- [ ] **Result Verification:**
    - [ ] The document title and preview should be visible.
    - [ ] The "Download DOCX" button should trigger a file download.
    - [ ] The "Download PDF" button should trigger a file download.
    - [ ] The "Copy Text" button should copy the document's text content.
    - [ ] The "Sign up to save" banner should be visible. Clicking the link should open the Auth modal.

### 2.2. Document Generation (Form)
- [ ] Go back to the homepage.
- [ ] Click "Generate Document" -> "Cooperation Agreement".
- [ ] Select "Standard Form".
- [ ] The form should appear. Fill in all required fields.
- [ ] Click the "Pay" button at the bottom.
- [ ] The payment modal and subsequent result view should function as in the chat flow.

### 2.3. Document Analyzer
- [ ] Go back to the homepage.
- [ ] Click "Analyze Document".
- [ ] The upload interface should appear.
- [ ] Upload a sample DOCX or PDF file.
- [ ] The file name and a preview should appear.
- [ ] Ask a question about the document's content in the chat box (e.g., "What is the start date?").
- [ ] The AI should provide a relevant answer.
- [ ] Test the "Risk Analysis" feature by selecting a category and clicking the button. A report should be generated.

### 2.4. Legal Q&A
- [ ] Go back to the homepage.
- [ ] Click "Legal Q&A".
- [ ] The Q&A chat interface should appear.
- [ ] Ask a general legal question (e.g., "What is force majeure?").
- [ ] The AI should provide an answer along with a list of web sources.

## 3. Authentication

- [ ] From the header, click "Login".
- [ ] **Sign Up:**
    - [ ] Switch to the "Sign Up" tab.
    - [ ] Create a new account using a valid email and password.
    - [ ] After successful registration, you should be logged in and see the authenticated workspace.
- [ ] **Logout:**
    - [ ] Click the logout button in the header.
    - [ ] You should be returned to the guest view.
- [ ] **Login:**
    - [ ] Click "Login" again.
    - [ ] Log in with the credentials you just created.
    - [ ] Verify you are successfully logged in.

## 4. Authenticated User Experience

### 4.1. Workspace and Projects
- [ ] After logging in, verify the "Workspace" view is shown.
- [ ] Click "Create New Project". Enter a name and save.
- [ ] The new project should appear in the project list.
- [ ] Click on the newly created project to enter the "Project Detail View".

### 4.2. Document Management
- [ ] Inside the project, click "Add New Document".
- [ ] Generate a document using either Chat or Form mode.
- [ ] After generation, verify the document is displayed in the "Result Display" view.
- [ ] Click the "Back" button. You should return to the "Project Detail View", and the new document should be listed.
- [ ] **Editing:**
    - [ ] Click the document to view it again.
    - [ ] Click the "Edit" button. The document should become editable.
    - [ ] Make a small change and click "Save Changes".
    - [ ] A new document with an "(Edited)" prefix should be created and displayed.
- [ ] **History Panel:**
    - [ ] Click the History icon in the header.
    - [ ] The panel should open and show all your created documents.
    - [ ] Test the search and sort functionalities.
- [ ] **Moving:**
    - [ ] Create a second project from the main workspace.
    - [ ] From the history panel or project view, click the "Move" icon on a document.
    - [ ] Select the second project and confirm. The document should no longer be in the original project.
- [ ] **Deleting:**
    - [ ] From the history panel or project view, click the "Delete" icon on a document.
    - [ ] A confirmation modal should appear. Confirm the deletion.
    - [ ] The document should be removed from the list.

### 4.3. Profile Management
- [ ] Click the Profile icon in the header.
- [ ] **Personal Data:**
    - [ ] Fill in the fields in the "Personal Data" tab and click "Save".
    - [ ] A success toast should appear. Re-open the panel to verify the data was saved.
- [ ] **Contractors:**
    - [ ] Switch to the "Contractors" tab.
    - [ ] Click "Add Contractor", fill in the details, and save.
    - [ ] The new contractor should appear in the list.
    - [ ] Verify that you can edit and delete the contractor.

## 5. Cross-Cutting Concerns

- [ ] **Theming:**
    - [ ] Click the theme toggle button in the header.
    - [ ] The UI should switch between the two dark themes. Verify colors and backgrounds change consistently across different pages and components.
- [ ] **Internationalization (i18n):**
    - [ ] Click the language switcher in the header and select "English".
    - [ ] Verify that all UI text (buttons, labels, titles, descriptions) changes to English.
    - [ ] Start a new chat generation and verify the AI's initial question is in English.
    - [ ] Switch back to Georgian and verify all text reverts.
- [ ] **Modals:**
    - [ ] Open and close all modals from the footer and header (FAQ, Terms of Service, Privacy Policy). Verify they display correctly.
- [ ] **Responsiveness:**
    - [ ] Resize the browser window to a mobile width (e.g., 375px).
    - [ ] Verify the layout adapts correctly and all functionality remains accessible without visual glitches.
