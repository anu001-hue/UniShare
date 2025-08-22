import type { AuthProvider } from "../types"

export const firebaseProvider: AuthProvider = {
  id: "firebase",
  name: "Firebase Auth",
  description: "Google Firebase Authentication",
  category: "Cloud",
  configFields: [
    {
      key: "apiKey",
      label: "API Key",
      type: "password",
      placeholder: "AIza...",
      required: true,
    },
    {
      key: "authDomain",
      label: "Auth Domain",
      type: "text",
      placeholder: "project.firebaseapp.com",
      required: true,
    },
    {
      key: "projectId",
      label: "Project ID",
      type: "text",
      placeholder: "project-id",
      required: true,
    },
  ],
  testConnection: async (config) => {
    try {
      const response = await fetch(
        `https://identitytoolkit.googleapis.com/v1/projects/${config.projectId}:signInAnonymously?key=${config.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ returnSecureToken: true }),
        },
      )
      return response.ok
    } catch {
      return false
    }
  },
}
