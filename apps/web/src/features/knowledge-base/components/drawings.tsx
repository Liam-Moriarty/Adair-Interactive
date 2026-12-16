const BOX =
  'rounded-md border border-border bg-surface px-3 py-2 text-center text-sm font-medium';
const LINE = 'mx-auto h-5 w-px bg-input';

/** Who is in the ECO, from the top down. */
export function EcoDrawing() {
  return (
    <div
      role="img"
      aria-label="The ECO from the top down: the Chief Warden; then the Deputy Chief Warden and the Communications Officer; then Floor or Area Wardens; then Wardens."
      className="rounded-lg bg-background px-4 py-6"
    >
      <div className="mx-auto max-w-md" aria-hidden="true">
        <div className="mx-auto w-48 rounded-md bg-primary px-3 py-2 text-center text-sm font-medium text-primary-foreground">
          Chief Warden
        </div>
        <div className={LINE} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className={BOX}>Deputy Chief Warden</div>
          <div className={BOX}>Communications Officer</div>
        </div>
        <div className={LINE} />
        <div className={`${BOX} mx-auto max-w-64`}>Floor or Area Wardens</div>
        <div className={LINE} />
        <div className={`${BOX} mx-auto max-w-64`}>Wardens</div>
      </div>
    </div>
  );
}

/** A diagram on a wall, to scale: 10 mm to a unit. */
export function HeightDrawing() {
  return (
    <div className="rounded-lg bg-background px-4 py-6">
      <svg
        role="img"
        aria-label="A person beside a wall. The diagram hangs in a band between 1200 mm and 1600 mm above the floor."
        viewBox="0 0 360 208"
        className="mx-auto block w-full max-w-lg"
      >
        <rect
          x="120"
          y="30"
          width="150"
          height="40"
          className="fill-positive-soft"
        />
        {[30, 70].map((y) => (
          <line
            key={y}
            x1="120"
            x2="270"
            y1={y}
            y2={y}
            className="stroke-positive"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        ))}
        <rect
          x="174"
          y="35"
          width="42"
          height="30"
          rx="1"
          className="fill-surface stroke-foreground"
          strokeWidth="1.5"
        />
        <path
          d="M180 41h14v9h-14zM198 41h12v18h-12zM180 54h14v5h-14z"
          className="fill-none stroke-input"
        />
        <circle cx="80" cy="29" r="9" className="fill-primary" />
        <path
          d="M66 56a14 14 0 0 1 28 0v44h-6v90h-7v-82h-2v82h-7v-90h-6z"
          className="fill-primary"
        />
        <line
          x1="30"
          x2="330"
          y1="190"
          y2="190"
          className="stroke-foreground"
          strokeWidth="2"
        />
        <g className="fill-foreground text-xs font-medium">
          <text x="278" y="34">
            1600 mm
          </text>
          <text x="278" y="74">
            1200 mm
          </text>
          <text x="278" y="205">
            Floor
          </text>
        </g>
      </svg>
    </div>
  );
}
