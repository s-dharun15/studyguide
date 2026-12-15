import { ImageResponse } from 'next/og';

export const size = {
  width: 128,
  height: 128,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#312e81',
        }}
      >
        <svg width="84" height="84" viewBox="0 0 64 64" fill="none">
          {/* Refined Warm Amber Star (~10% smaller with clean breathing room) */}
          <path
            d="M32 4.5L34.6 12.6L42.7 15.2L34.6 17.8L32 25.9L29.4 17.8L21.3 15.2L29.4 12.6L32 4.5Z"
            fill="#f59e0b"
          />
          {/* Left Page of Open Book */}
          <path
            d="M10 31C10 29.3 11.4 28 13.1 28C19.5 28.4 25.6 30.6 30.5 34.2V55C25.5 51.6 19.4 49.6 13 49.2C11.3 49.1 10 47.7 10 46V31Z"
            fill="#ffffff"
          />
          {/* Right Page of Open Book */}
          <path
            d="M54 31C54 29.3 52.6 28 50.9 28C44.5 28.4 38.4 30.6 33.5 34.2V55C38.5 51.6 44.6 49.6 51 49.2C52.7 49.1 54 47.7 54 46V31Z"
            fill="#e0e7ff"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}

