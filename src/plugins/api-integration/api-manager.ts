import { notionProvider } from "./notion/notion-provider"
import { trelloProvider } from "./trello/trello-provider"
import { asanaProvider } from "./asana/asana-provider"
import { jiraProvider } from "./jira/jira-provider"
import { shopifyProvider } from "./shopify/shopify-provider"
import { mailchimpProvider } from "./mailchimp/mailchimp-provider"
import { dropboxProvider } from "./dropbox/dropbox-provider"
import { zoomProvider } from "./zoom/zoom-provider"
import { zendeskProvider } from "./zendesk/zendesk-provider"
import { intercomProvider } from "./intercom/intercom-provider"
import { airtableProvider } from "./airtable/airtable-provider"
import { calendarProvider } from "./calendar/calendar-provider"
import { pipedriveProvider } from "./pipedrive/pipedrive-provider"
import { bitbucketProvider } from "./bitbucket/bitbucket-provider"
import { mailgunProvider } from "./mailgun/mailgun-provider"

export const apiProviders = [
  notionProvider,
  trelloProvider,
  asanaProvider,
  jiraProvider,
  shopifyProvider,
  mailchimpProvider,
  dropboxProvider,
  zoomProvider,
  zendeskProvider,
  intercomProvider,
  airtableProvider,
  calendarProvider,
  pipedriveProvider,
  bitbucketProvider,
  mailgunProvider,
]

export const getProvidersByCategory = () => {
  const categories: Record<string, typeof apiProviders> = {}

  apiProviders.forEach((provider) => {
    if (!categories[provider.category]) {
      categories[provider.category] = []
    }
    categories[provider.category].push(provider)
  })

  return categories
}
