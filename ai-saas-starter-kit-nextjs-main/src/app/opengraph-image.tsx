import { ogContentType, ogSize, renderOg } from '@/lib/og';

export const alt = 'Nexvect: live tracking and AI for industrial sites';
export const size = ogSize;
export const contentType = ogContentType;

export default function OpengraphImage() {
  return renderOg({ kicker: 'Tags, gateways and camera AI', title: 'Every worker, asset and reading. One live map.' });
}
