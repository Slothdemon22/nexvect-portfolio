import { getPlatformItem } from '@/content/platform';
import { ogContentType, ogSize, renderOg } from '@/lib/og';

export const alt = 'Nexvect';
export const size = ogSize;
export const contentType = ogContentType;

export default async function OpengraphImage({ params }: { params: { slug: string } | Promise<{ slug: string }> }) {
  const { slug } = await params;
  return renderOg({ kicker: 'Nexvect platform', title: getPlatformItem(slug)?.name ?? 'Nexvect' });
}
