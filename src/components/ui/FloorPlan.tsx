/**
 * Stylised GA (general arrangement) drawing of a corporate floor plate — boardroom,
 * reception, cabins, glass pod, core, workstations, pantry — used as the hero's
 * drafting layer. Pure line work so it can be lit by the cursor.
 */

const COLS = [60, 356, 652, 948, 1244, 1540];
const ROWS = [60, 353, 646, 940];
const AXIS_X = ["A", "B", "C", "D", "E", "F"];

function Door({ x, y, r = 34, rot = 0 }: { x: number; y: number; r?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M0 0 L0 ${-r}`} />
      <path d={`M0 ${-r} A${r} ${r} 0 0 1 ${r} 0`} strokeDasharray="3 4" />
    </g>
  );
}

function Chair({ x, y, rot = 0 }: { x: number; y: number; rot?: number }) {
  return <rect x={-7} y={-6} width={14} height={12} rx={3} transform={`translate(${x} ${y}) rotate(${rot})`} />;
}

function Desk({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={64} height={34} rx={2} />
      <Chair x={x + 32} y={flip ? y - 12 : y + 46} />
      <rect x={x + 22} y={flip ? y + 22 : y + 4} width={20} height={4} />
    </g>
  );
}

export default function FloorPlan({ withText = true }: { withText?: boolean }) {
  return (
    <>
      {/* Structural grid */}
      <g strokeDasharray="14 6 2 6" opacity="0.55">
        {COLS.map((x) => (
          <path key={`gx${x}`} d={`M${x} 42 V 958`} />
        ))}
        {ROWS.map((y) => (
          <path key={`gy${y}`} d={`M42 ${y} H 1558`} />
        ))}
      </g>
      {COLS.map((x, i) => (
        <g key={`bx${x}`}>
          <circle cx={x} cy={24} r={13} />
          {withText && (
            <text x={x} y={28.5} textAnchor="middle" className="plan-text">
              {AXIS_X[i]}
            </text>
          )}
        </g>
      ))}
      {ROWS.map((y, i) => (
        <g key={`by${y}`}>
          <circle cx={24} cy={y} r={13} />
          {withText && (
            <text x={24} y={y + 4.5} textAnchor="middle" className="plan-text">
              {i + 1}
            </text>
          )}
        </g>
      ))}
      {COLS.flatMap((x) => ROWS.map((y) => <rect key={`c${x}${y}`} x={x - 11} y={y - 11} width={22} height={22} />))}

      {/* Envelope — double line wall */}
      <rect x={60} y={60} width={1480} height={880} />
      <rect x={70} y={70} width={1460} height={860} />
      {/* glazing ticks along the north facade */}
      {Array.from({ length: 36 }, (_, i) => (
        <path key={`g${i}`} d={`M${100 + i * 40} 60 V 70`} />
      ))}

      {/* Boardroom */}
      <path d="M70 340 H 340 V 70" />
      <rect x={160} y={130} width={92} height={160} rx={10} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={`bc${i}`}>
          <Chair x={146} y={146 + i * 26} rot={90} />
          <Chair x={266} y={146 + i * 26} rot={90} />
        </g>
      ))}
      <Chair x={206} y={116} />
      <Chair x={206} y={304} />
      <path d="M90 90 H 120 M 90 90 V 120" />
      <Door x={340} y={320} rot={180} />

      {/* Reception */}
      <path d="M430 230 Q 520 150 610 230" />
      <path d="M445 244 Q 520 176 595 244" />
      <rect x={400} y={96} width={70} height={30} rx={8} />
      <rect x={570} y={96} width={70} height={30} rx={8} />
      <circle cx={520} cy={110} r={16} />
      <Chair x={520} y={262} />
      <path d="M380 70 V 120 M 660 70 V 120" />

      {/* Cabins along the north-east */}
      <path d="M960 300 H 1530" />
      {[0, 1, 2, 3].map((i) => {
        const x = 960 + i * 142;
        return (
          <g key={`cab${i}`}>
            <path d={`M${x} 70 V 300`} />
            <rect x={x + 30} y={120} width={80} height={38} rx={2} />
            <Chair x={x + 70} y={108} />
            <Chair x={x + 56} y={176} />
            <Chair x={x + 84} y={176} />
            <Door x={x + 100} y={300} r={30} rot={-90} />
          </g>
        );
      })}

      {/* Glass meeting pod */}
      <circle cx={1110} cy={500} r={96} />
      <circle cx={1110} cy={500} r={88} strokeDasharray="2 5" />
      <circle cx={1110} cy={500} r={34} />
      <path d="M1080 470 L1140 530 M1140 470 L1080 530" opacity="0.4" />
      <rect x={1240} y={420} width={22} height={160} />
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={`pl${i}`} cx={1251} cy={432 + i * 20} r={6} />
      ))}

      {/* Core — stair + lifts */}
      <rect x={680} y={380} width={220} height={180} />
      {Array.from({ length: 10 }, (_, i) => (
        <path key={`st${i}`} d={`M${690 + i * 10} 390 V 470`} />
      ))}
      <path d="M690 430 H 790" />
      <path d="M770 425 L 790 430 L 770 435" />
      {[0, 1].map((i) => (
        <g key={`lift${i}`}>
          <rect x={810 + i * 45} y={390} width={38} height={70} />
          <path d={`M${810 + i * 45} 390 L${848 + i * 45} 460 M${848 + i * 45} 390 L${810 + i * 45} 460`} />
        </g>
      ))}
      <rect x={690} y={490} width={90} height={60} />
      <rect x={800} y={490} width={90} height={60} />

      {/* Open workstations */}
      {[0, 1, 2].map((c) =>
        [0, 1, 2].map((k) => (
          <g key={`ws${c}${k}`}>
            <Desk x={390 + c * 290 + k * 66} y={700} />
            <Desk x={390 + c * 290 + k * 66} y={734} flip />
            <Desk x={390 + c * 290 + k * 66} y={840} />
          </g>
        )),
      )}

      {/* Pantry */}
      <path d="M70 660 H 330 V 930" />
      <rect x={86} y={676} width={228} height={30} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={`sink${i}`} d={`M${96 + i * 36} 682 h 20 v 18 h -20 z`} />
      ))}
      {[
        [140, 790],
        [250, 790],
        [140, 875],
        [250, 875],
      ].map(([x, y]) => (
        <g key={`t${x}${y}`}>
          <circle cx={x} cy={y} r={22} />
          <Chair x={x} y={y - 34} />
          <Chair x={x} y={y + 34} />
          <Chair x={x - 34} y={y} rot={90} />
          <Chair x={x + 34} y={y} rot={90} />
        </g>
      ))}
      <Door x={330} y={680} rot={90} />

      {/* Meeting rooms south-east */}
      <path d="M1250 660 H 1530 M 1250 660 V 930 M 1390 660 V 930" />
      {[1320, 1460].map((x) => (
        <g key={`mr${x}`}>
          <circle cx={x} cy={790} r={34} />
          {[0, 60, 120, 180, 240, 300].map((a) => {
            const r = (a * Math.PI) / 180;
            return <Chair key={a} x={x + Math.cos(r) * 50} y={790 + Math.sin(r) * 50} rot={a + 90} />;
          })}
          <Door x={x - 50} y={660} r={28} rot={90} />
        </g>
      ))}

      {/* Dimension strings */}
      <path d="M60 975 H 1540" />
      {COLS.map((x) => (
        <path key={`dt${x}`} d={`M${x - 6} 981 L${x + 6} 969`} />
      ))}
      <path d="M1575 60 V 940" />
      {ROWS.map((y) => (
        <path key={`dr${y}`} d={`M1569 ${y + 6} L1581 ${y - 6}`} />
      ))}

      {withText && (
        <g className="plan-text">
          <text x={206} y={330} textAnchor="middle">BOARDROOM</text>
          <text x={520} y={300} textAnchor="middle">RECEPTION</text>
          <text x={1245} y={290} textAnchor="middle">CABINS 01–04</text>
          <text x={1110} y={622} textAnchor="middle">GLASS POD</text>
          <text x={790} y={580} textAnchor="middle">CORE</text>
          <text x={800} y={690} textAnchor="middle">WORKSTATIONS</text>
          <text x={200} y={918} textAnchor="middle">PANTRY</text>
          <text x={1390} y={918} textAnchor="middle">MEETING</text>
          {COLS.slice(0, -1).map((x) => (
            <text key={`dim${x}`} x={x + 148} y={966} textAnchor="middle">
              7 400
            </text>
          ))}
        </g>
      )}
    </>
  );
}
