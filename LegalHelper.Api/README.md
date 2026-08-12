# Legal Helper GE - .NET Backend Project Skeleton

This is a skeleton project for the .NET 8 Web API backend for the Legal Helper GE application. It was generated based on the existing React frontend application.

## Goal

The purpose of this skeleton is to provide a starting point for an AI code generation tool like **Cursor AI** to build the complete backend. All the necessary models, DTOs, and controller endpoints have been defined. The task is to fill in the implementation logic for each controller action.

## Instructions for the AI

1.  **Review the Project Structure:** The project contains `Models`, `Dtos`, and `Controllers`. The structure is designed to be straightforward. The `Models` represent the data structures stored in Firestore, while the `Dtos` are used for API communication.

2.  **Add NuGet Packages:** Add the following NuGet packages to the `LegalHelper.Api.csproj` file to enable Firebase and JWT authentication:
    *   `FirebaseAdmin`
    *   `Google.Cloud.Firestore`
    *   `Microsoft.AspNetCore.Authentication.JwtBearer`

3.  **Configure `Program.cs`:** Complete the `Program.cs` file by:
    *   Replacing the placeholder `firebaseProjectId` with the actual ID from your Firebase project.
    *   Initializing the Firebase Admin SDK using a service account JSON file. The path to this file should be read from configuration (e.g., `builder.Configuration["Firebase:ServiceAccount"]`).
    *   Configuring JWT Bearer authentication to validate Firebase ID tokens. The authority and issuer should be correctly set using your `firebaseProjectId`.
    *   Setting up a CORS policy to allow your frontend's origin (e.g., `http://localhost:5173`).
    *   Registering the Firestore client and a service for Gemini API interactions with dependency injection.

4.  **Implement Controllers:** Go through each C# file in the `Controllers` directory. You will find `// TODO:` comments guiding you on what logic to implement for each endpoint.
    *   **Authentication:** All endpoints are protected by the `[Authorize]` attribute. You must extract the authenticated user's UID from the JWT token's claims (`User.FindFirstValue(ClaimTypes.NameIdentifier)`) to scope all data operations. This is critical for security.
    *   **Data Logic:** All data storage and retrieval logic should use the injected Firestore client (`FirestoreDb`). Use the user's UID to ensure they can only access their own data.
    *   **AI Logic:** In `AiServiceController.cs`, implement the logic to call the Google Gemini API using the appropriate .NET library or a configured `HttpClient`. The API key must be read from a secure configuration source (e.g., `builder.Configuration["GeminiApiKey"]`). The DTOs passed to these endpoints contain raw JSON, which should be forwarded to the Gemini API as part of the prompt payload.

By following these instructions, you should be able to build a complete, secure, and functional backend for the Legal Helper GE application.
