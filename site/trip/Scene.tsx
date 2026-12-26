import type { Scene as Name } from './trips.ts';

// Flat pictures in matte colours, light and dark. The sun goes further across the sky with every day of the trip.
const City = () => <>
  <path fill="var(--t-far)" d="M0 190c120-50 220-56 340-24s240 10 360-26 300-20 500 30v150H0z" />
  <g fill="var(--t-wall)"><path d="M120 178h54v80h-54zM196 160h46v98h-46zM262 186h62v72h-62zM792 176h58v82h-58zM872 154h44v104h-44zM940 184h70v74h-70z" /></g>
  <g fill="var(--t-roof)"><path d="M112 180l35-26 35 26zM188 162l31-24 31 24zM254 188l39-26 39 26zM784 178l37-26 37 26zM864 156l30-24 30 24zM932 186l43-28 43 28z" /></g>
  <g fill="none" stroke="var(--t-roof)" strokeWidth="7" strokeLinecap="round"><path d="M392 250V150M708 250V150M340 236Q386 218 392 154Q550 262 708 154Q714 218 760 236" /></g>
  <path fill="var(--t-roof)" d="M330 234h440v9H330z" />
  <path fill="var(--t-near)" d="M0 252c200-22 380-6 600-2s400-20 600 4v70H0z" />
</>;
const Temple = () => <>
  <path fill="var(--t-far)" d="M0 220 190 96q18-12 36 0l170 112 130-74q16-9 32 0l130 80 160-104q18-12 36 0l316 176v60H0z" />
  <path fill="var(--t-near)" d="M0 246c220-34 420-20 620-6s380-20 580 6v80H0z" />
  <g fill="var(--t-roof)"><path d="M516 128q84 18 168 0l6 20q-90 14-180 0zM532 176h136v12H532z" /><path d="M548 148h14v108h-14zM638 148h14v108h-14z" /></g>
  <g fill="var(--t-wall)"><circle cx="250" cy="214" r="36" /><circle cx="296" cy="226" r="28" /><circle cx="900" cy="212" r="38" /><circle cx="948" cy="228" r="26" /></g>
</>;
const Ice = () => <>
  <g transform="translate(0 44)">
    <path fill="var(--t-far)" d="M0 214 210 84q16-10 32 0l150 96 178-130q18-13 36 0l210 146 130-78q14-8 28 0l226 118v50H0z" />
    <path fill="var(--t-wall)" d="M570 50q18-13 36 0l58 40-34 18-26-16-34 22-26-24-30 6zM210 84q16-10 32 0l44 28-30 14-24-14-26 16-32-14z" />
  </g>
  <path fill="var(--t-near)" d="M0 250c240-20 420-8 640-4s360-14 560 4v70H0z" />
  <g fill="var(--t-roof)"><path d="M846 218h72v36h-72zM836 222l46-30 46 30z" /></g>
</>;
const SCENES: Record<Name, () => React.JSX.Element> = { city: City, temple: Temple, ice: Ice };

export function Scene({ name, day, days }: { name: Name; day: number; days: number }) {
  const at = days > 1 ? day / (days - 1) : 0.5, Land = SCENES[name];
  return (
    <svg className="t-scene" data-scene={name} viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle className="t-sun" r="34" style={{ transform: `translate(${450 + 300 * at}px, ${82 - 40 * Math.sin(Math.PI * (0.15 + 0.7 * at))}px)` }} />
      <g transform="translate(0 -78)"><Land /></g>
      <path className="t-water" d="M-200 176q50-12 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0v140H-200z" />
    </svg>
  );
}
