import React from 'react';

// Drawing is 240x100. The form card's top edge sits at y=92.
const EDGE = 92;

const PEOPLE = [
  {
    x: 48,
    skin: '#C68B62',
    shade: '#A96F4A',
    hair: '#1F1412',
    shirt: 'var(--division-secondary)',
    // long hair, drawn behind the head
    back: 'M-23 46C-28 8 28 8 23 46L26 78H-26Z',
    front: 'M-20 42C-20 18 20 18 20 42C12 40 6 34 2 29C-4 37-12 41-20 42Z',
  },
  {
    x: 120,
    skin: '#A86B45',
    shade: '#8A5232',
    hair: '#120D0C',
    shirt: 'var(--division-accent)',
    back: '',
    front: 'M-20 40C-24 14 8 12 20 26C23 30 22 36 20 40C18 32 12 30 4 30C-6 30-16 31-20 40Z',
  },
  {
    x: 192,
    skin: '#E0AC85',
    shade: '#C68D66',
    hair: '#4A2A1C',
    shirt: 'var(--division-dark)',
    // a bun on top
    back: 'M-10 24C-14 6 14 6 10 24Z',
    front: 'M-20 44C-22 16 22 16 20 44C16 32 8 29 0 29C-8 29-16 32-20 44Z',
  },
];

/**
 * Three people leaning on the form card. They look down while you type and cover their
 * eyes on the password field; that behaviour is in the stylesheet (`.auth-buddy__*`).
 */
export const AuthBuddies: React.FC = () => (
  <svg
    className="auth-buddies pointer-events-none relative z-10 mx-auto -mb-2 block h-[100px] w-[240px]"
    viewBox="0 0 240 100"
    aria-hidden="true"
  >
    {/* Keeps bodies and arms behind the card edge; only the fingers overlap it. */}
    <clipPath id="auth-buddy-edge">
      <rect x="-120" width="240" height={EDGE} />
    </clipPath>
    {PEOPLE.map(({ x, skin, shade, hair, shirt, back, front }) => (
      <g key={x} transform={`translate(${x} 0)`}>
        <g clipPath="url(#auth-buddy-edge)">
          <path d="M-32 100C-32 74-18 68 0 68S32 74 32 100Z" style={{ fill: shirt }} />
          <rect x="-7" y="56" width="14" height="18" rx="6" fill={shade} />
          <g className="auth-buddy__head">
            {back && <path d={back} fill={hair} />}
            <circle cx="-19" cy="47" r="4" fill={skin} />
            <circle cx="19" cy="47" r="4" fill={skin} />
            <ellipse cx="0" cy="44" rx="19" ry="22" fill={skin} />
            <path d={front} fill={hair} />
            <path d="M-12 38q5-3 9 0M3 38q5-3 9 0" fill="none" stroke={hair} strokeWidth="1.6" strokeLinecap="round" />
            {[-7.5, 7.5].map((eye) => (
              <g key={eye} className="auth-buddy__eye">
                <ellipse cx={eye} cy="45" rx="4.5" ry="3.2" fill="#fff" />
                <g className="auth-buddy__pupil">
                  <circle cx={eye} cy="45" r="2.4" fill="#3B2116" />
                  <circle cx={eye + 0.8} cy="44.2" r="0.7" fill="#fff" />
                </g>
              </g>
            ))}
            <path d="M0 47l-2 6h3" fill="none" stroke={shade} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M-6 57q6 5 12 0" fill="none" stroke="#7A2E2A" strokeWidth="2" strokeLinecap="round" />
          </g>
          {/* Forearms travel with the hands. */}
          {[-18, 18].map((hand) => (
            <rect key={hand} className="auth-buddy__hand" x={hand - 5} y={EDGE} width="10" height="60" rx="5" style={{ fill: shirt }} />
          ))}
        </g>
        {[-10, 10].map((offset) => (
          // Hands rest apart on the edge and come together over the eyes.
          <g key={offset} className="auth-buddy__hand" style={{ '--hand-rest': `${offset * 0.8}px` } as React.CSSProperties}>
            <g transform={`translate(${offset} ${EDGE})`}>
              <rect x="-7.5" y="-7" width="15" height="14" rx="6" fill={skin} stroke={shade} />
              <path d="M-2.5-6v6M2.5-6v6" stroke={shade} strokeLinecap="round" />
            </g>
          </g>
        ))}
      </g>
    ))}
  </svg>
);
