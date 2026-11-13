import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = 'image/png';

/** One share-image design for every page: brand, a kicker line and the page title. */
export async function renderOg({ title, kicker }: { title: string; kicker: string }) {
  const mark = await readFile(join(process.cwd(), 'public/brand/mark-on-dark.png'));
  const src = `data:image/png;base64,${mark.toString('base64')}`;
  const size = title.length > 34 ? 64 : 80;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: '#081126',
          color: '#fff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {/* A plain <img> is required here: this JSX is rendered to a PNG, not to the page. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" width={62} height={80} />
          <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: 2 }}>NEXVECT</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, color: 'rgba(255,255,255,0.7)' }}>
            <div style={{ width: 16, height: 16, background: '#19b6d9' }} />
            {kicker}
          </div>
          <div style={{ marginTop: 28, fontSize: size, fontWeight: 700, lineHeight: 1.06, letterSpacing: -2 }}>{title}</div>
        </div>
      </div>
    ),
    ogSize
  );
}
