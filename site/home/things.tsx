// Flat paper pictures of what stands in the rooms. Their colours are in home.css and follow each room's light. A press on some of them does what you would expect.
const hidden = { 'aria-hidden': true } as const;

export const Lamps = ({ on, onPress }: { on: boolean; onPress: () => void }) => <svg className="lamps" data-on={on} viewBox="0 0 300 250" preserveAspectRatio="xMidYMin meet" onClick={onPress} {...hidden}>
  {[[60, 84], [150, 112], [240, 70]].map(([x, y], i) => <g key={x} className="lamp" style={{ animationDelay: `${i * -1.3}s` }}>
    <path className="beam" d={`M${x! - 30} ${y}h60l34 ${270 - y!}h-128z`} /><path className="cord" d={`M${x}-60V${y! - 34}`} /><circle className="bulb" cx={x} cy={y! + 1} r="11" /><path className="shade" d={`M${x! - 9} ${y! - 36}h18q22 10 25 37h-68q3-27 25-37z`} />
  </g>)}
</svg>;

const GOODS: { [name: string]: React.JSX.Element } = {
  flour: <><path className="g-paper" d="M4 0V-46l5-8h30l5 8V0z" /><path className="g-red" d="M4-34h40v16H4z" /><path className="g-shade" d="M9-54h30l5 8H4z" /></>,
  eggs: <><path className="g-paper" d="M4-14q0-18 9-18t9 18zM19-14q0-20 9-20t9 20zM34-14q0-18 9-18t9 18z" /><path className="g-blue" d="M0-16h56l-5 16H5z" /></>,
  basil: <><g className="g-green"><circle cx="16" cy="-38" r="11" /><circle cx="32" cy="-44" r="12" /><circle cx="40" cy="-32" r="10" /><circle cx="24" cy="-30" r="10" /></g><path className="g-red" d="M8-26h36l-5 26H13z" /></>,
  lemons: <><g className="g-yellow"><circle cx="18" cy="-22" r="11" /><circle cx="40" cy="-22" r="11" /><circle cx="29" cy="-31" r="11" /></g><path className="g-blue" d="M0-20h58q-4 20-20 20H20Q4 0 0-20z" /></>,
  other: <><path className="g-paper" d="M8-40h34v34q0 6-6 6H14q-6 0-6-6z" /><path className="g-green" d="M8-26h34v13H8z" /><path className="g-shade" d="M11-49h28v9H11z" /></>,
};
/** What you got stands on the counter. */
export const Goods = ({ list }: { list: { id: number; name: string }[] }) => <div className="goods" {...hidden}>{list.map((x) => <svg key={x.id} viewBox="0 -60 58 60">{GOODS[x.name.toLowerCase()] ?? GOODS.other}</svg>)}</div>;

export const Record = ({ on }: { on: boolean }) => <svg className="record" data-on={on} viewBox="0 0 110 64" {...hidden}><rect className="g-wood" y="6" width="110" height="58" rx="10" /><g className="disk"><circle className="g-dark" cx="46" cy="35" r="24" /><circle className="g-red" cx="46" cy="35" r="9" /><path className="g-groove" d="M46 17a18 18 0 0 1 18 18M46 53a18 18 0 0 1-18-18" /></g><path className="arm" d="M94 16v22l-14 12" /><circle className="g-paper" cx="94" cy="16" r="5" /></svg>;

export const Tap = ({ on }: { on: boolean }) => <svg className="tap" data-on={on} viewBox="0 0 70 60" {...hidden}><path className="pour" d="M12 30h12v40H12z" /><path className="g-steel" d="M70 14H30Q12 14 12 32h13q0-6 7-6h38zM40 4h18v6H40z" /></svg>;
export const Steam = ({ level, out }: { level: number; out: boolean }) => <svg className="steam" data-level={level} data-out={out} viewBox="0 0 240 110" {...hidden}>{[40, 95, 150, 200].map((x, i) => <path key={x} style={{ animationDelay: `${i * -1.1}s` }} d={`M${x} 110q-16-18 0-36t0-36 4-30`} />)}</svg>;
export const Duck = ({ onPress }: { onPress: () => void }) => <svg className="duck" viewBox="0 0 64 54" onClick={(e) => { onPress(); e.currentTarget.animate([{ rotate: '0deg', translate: '0 0' }, { rotate: '-14deg', translate: '0 -12px' }, { rotate: '9deg', translate: '0 0' }, { rotate: '0deg', translate: '0 0' }], { duration: 520, easing: 'ease-out' }); }} {...hidden}><path className="g-yellow" d="M4 30q10 4 18-2-6-8-4-15Q22 1 35 3q12 3 11 16-1 7-5 11 16-2 20-10 4 22-10 30-8 4-24 4Q6 53 4 30z" transform="matrix(-1 0 0 1 64 0)" /><circle className="g-dark" cx="24" cy="15" r="2.6" /><path className="g-red" d="M17 17q-10-1-14 5 8 4 15 1z" /></svg>;

export const Bed = ({ asleep, onPress }: { asleep: boolean; onPress: () => void }) => <svg className="bed" data-asleep={asleep} viewBox="0 0 320 190" preserveAspectRatio="xMidYMax meet" {...hidden}>
  <path className="b-wood" d="M286 60q0-18 17-18t17 18v130h-34zM0 128q0-10 9-10t9 10v62H0z" /><path className="b-sheet" d="M10 128h284v44H10z" /><path className="b-pillow" d="M222 100q-2-18 16-18h34q18 0 16 18l2 28h-70z" />
  <path className="b-quilt" d="M10 128q30-22 70-16t70-4 76 20v52H10z" /><path className="b-stripe" d="M54 111q14-2 26 1v68H54zM128 110q14-4 28-2v72h-28z" />
  <g className="cat" onClick={onPress}><path className="tail" d="M92 104q-28 2-26-16 2-10 10-8" /><path className="b-cat" d="M86 112q-2-34 34-34 18 0 26 8l4-14 11 9h10l11-9 3 18q8 22-16 24z" /><g className="eyes"><circle cx="160" cy="93" r="2.6" /><circle cx="175" cy="93" r="2.6" /></g><path className="lids" d="M156 93q4 4 8 0M171 93q4 4 8 0" /></g>
  <g className="zzz"><text x="196" y="74">z</text><text x="210" y="56">z</text><text x="228" y="34">z</text></g>
</svg>;
