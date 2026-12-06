import { ImageResponse } from 'next/og';

export const alt = 'SUMO — Name Intelligence';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '80px',
          backgroundColor: '#f9f9f9',
          color: '#000000',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: '22px',
            letterSpacing: '6px',
            color: '#666666',
          }}
        >
          NAME INTELLIGENCE
        </div>

        <div
          style={{
            display: 'flex',
            fontSize: '168px',
            fontWeight: 700,
            letterSpacing: '-8px',
            lineHeight: 1,
          }}
        >
          SUMO
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '22px',
            letterSpacing: '2px',
            color: '#666666',
          }}
        >
          <span>SUMMARIES FROM PUBLIC SOURCES</span>
          <span>SUMO-NAME.VERCEL.APP</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
