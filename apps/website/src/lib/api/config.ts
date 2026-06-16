export function getApiUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? process.env.API_URL ?? 'http://localhost:8000';
}

export function getWebsiteUrl(): string {
  return process.env.NEXT_PUBLIC_WEBSITE_URL ?? process.env.WEBSITE_URL ?? 'http://localhost:3000';
}
