import type { APIProvider } from "../types"

export const notionProvider: APIProvider = {
  id: "notion",
  name: "Notion",
  description: "Integrate with Notion workspace and databases",
  category: "Productivity",
  configFields: [
    {
      key: "apiKey",
      label: "Integration Token",
      type: "password",
      placeholder: "secret_...",
      required: true,
    },
    {
      key: "version",
      label: "API Version",
      type: "select",
      options: ["2022-06-28", "2021-08-16"],
      required: true,
    },
  ],
  testConnection: async (config) => {
    try {
      const response = await fetch("https://api.notion.com/v1/users/me", {
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          "Notion-Version": config.version || "2022-06-28",
        },
      })
      return response.ok
    } catch {
      return false
    }
  },
}
