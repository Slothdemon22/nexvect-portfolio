/**
 * Re-mounts on every route change, so the main content fades in (200 ms)
 * while the header, which lives in the layout, stays put. Plain CSS, so the
 * page is never hidden waiting for JavaScript. Next.js scrolls to the top.
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="route-fade">{children}</div>;
}
