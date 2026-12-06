import Script from 'next/script'
import type { UmamiConfig } from '@/lib/analytics/umami'

const UmamiScript = ({ config }: { config: UmamiConfig | null }) =>
  config === null ? null : (
    <Script
      src={config.src}
      strategy="afterInteractive"
      defer
      data-website-id={config.websiteId}
      data-domains={config.domains}
      data-do-not-track="true"
      {...(config.hostUrl ? { 'data-host-url': config.hostUrl } : {})}
    />
  )

export default UmamiScript
