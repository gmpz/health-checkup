import PowerBIDashboard from '@/components/PowerBIDashboard';

export default function DashboardPage() {
  const configuredUrl = process.env.POWERBI_EMBED_URL?.trim();
  let embedUrl: string | null = null;
  if (configuredUrl) {
    try {
      const url = new URL(configuredUrl);
      if (url.protocol === 'https:' && url.hostname === 'app.powerbi.com' && !url.username && !url.password) {
        embedUrl = url.href;
      }
    } catch {
      // Show the configuration state instead of rendering a broken iframe.
    }
  }

  return <PowerBIDashboard embedUrl={embedUrl} configured={!!configuredUrl} />;
}
