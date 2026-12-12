import { Icon } from "@/components/ui/Icon";
import { cream, gold, ink } from "@/components/ui/mascotPaths";

// Chapter 2 art, built here (Mascot.tsx is untouched). Same art as the mascot, drawn three times with clips:
// the king (above y 592), the vault (below), and a copy of the door panel that swings shut over a dark inside.
// Coordinates are the mascot's 630 x 910 viewBox, with 130 extra units on top for the falling coins.
export const COINS = [
  { x: 215, land: 800 },
  { x: 275, land: 800 },
  { x: 335, land: 800 },
];
const DOOR = { x: 143, y: 598, w: 244, h: 248 };

export function VaultScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 -130 630 1040" role="img" aria-label="Vault King on top of the vault, with a stack of coins locked inside" className={className}>
      <defs>
        <g id="vk-art">
          <g transform="translate(0 910) scale(0.1 -0.1)">
            <path className="fill-(--brand-dark)" d={ink} />
            <path className="fill-gold" d={gold} />
            <path className="fill-cream" d={cream} />
          </g>
        </g>
        <clipPath id="vk-body">
          <rect x="0" y="-130" width="630" height="722" />
        </clipPath>
        <clipPath id="vk-vault">
          <rect x="0" y="592" width="630" height="318" />
        </clipPath>
        <clipPath id="vk-door">
          <rect {...DOOR} />
        </clipPath>
      </defs>
      <g data-rig>
        <use href="#vk-art" clipPath="url(#vk-vault)" />
        <g data-inside>
          <rect {...DOOR} className="fill-(--brand-dark)" />
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={190 + i * 62} cy={826} rx="26" ry="10" className="fill-gold" />
          ))}
        </g>
        <g data-door>
          <use href="#vk-art" clipPath="url(#vk-door)" />
        </g>
        <g data-king-clip clipPath="url(#vk-body)">
          <g data-king>
            <use href="#vk-art" />
            <g data-eyes opacity="0">
              <ellipse cx="288" cy="202" rx="30" ry="16" className="fill-gold" />
              <path d="M262 204Q288 220 316 200" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-(--brand-dark)" />
            </g>
          </g>
        </g>
        <rect x="120" y="586" width="380" height="8" className="fill-(--brand-dark)" />
        <g data-key data-hop="out-2">
          <Icon name="key" x={213} y={677} width={100} height={100} className="text-cream" />
        </g>
      </g>
      {COINS.map((c, i) => (
        <g key={i} data-coin data-hop={i === 0 ? "in-2" : undefined}>
          <ellipse cx={c.x} cy={c.land} rx="30" ry="30" className="fill-gold stroke-(--brand-dark)" strokeWidth="6" />
          <ellipse cx={c.x} cy={c.land} rx="14" ry="14" fill="none" className="stroke-(--brand-dark)" strokeWidth="4" />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <text key={i} data-z x={110 + i * 26} y={150 - i * 40} opacity="0" fontSize="46" fontWeight="700" className="fill-ink font-mono">
          z
        </text>
      ))}
    </svg>
  );
}
