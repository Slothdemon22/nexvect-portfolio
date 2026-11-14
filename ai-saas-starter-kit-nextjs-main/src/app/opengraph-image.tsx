import { ogContentType, ogSize, renderOg } from '@/lib/og';

export const alt = 'Nexvect: environmental and temperature monitoring for industrial sites';
export const size = ogSize;
export const contentType = ogContentType;

export default function OpengraphImage() {
  return renderOg({ kicker: 'Environmental and temperature monitoring', title: 'Every degree, every room, every minute.' });
}
