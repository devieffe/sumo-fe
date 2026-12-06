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
          padding: '72px',
          backgroundColor: '#05070a',
          backgroundImage:
            'linear-gradient(135deg, #0c141c 0%, #05070a 58%, #08140b 100%)',
          color: '#e6edf3',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
            fontSize: '23px',
            letterSpacing: '4px',
            color: '#8593a1',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '52px',
              height: '52px',
              border: '1px solid rgba(182,255,92,0.45)',
              backgroundColor: 'rgba(182,255,92,0.08)',
              color: '#b6ff5c',
              fontSize: '26px',
            }}
          >
            Σ
          </div>
          <span style={{ color: '#e6edf3', fontWeight: 600 }}>SUMO</span>
          <span style={{ color: '#3a4652' }}>/</span>
          <span>NAME INTELLIGENCE</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: '88px',
              fontWeight: 700,
              letterSpacing: '-3px',
              lineHeight: 1,
            }}
          >
            Resolve a name.
          </div>
          <div
            style={{
              fontSize: '88px',
              fontWeight: 700,
              letterSpacing: '-3px',
              lineHeight: 1.15,
              color: '#b6ff5c',
            }}
          >
            Get the story.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '19px',
            letterSpacing: '3px',
            color: '#5a6874',
          }}
        >
          <span>AI-SUMMARIZED PROFILES FROM PUBLIC SOURCES</span>
          <span>SUMO-NAME.VERCEL.APP</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
