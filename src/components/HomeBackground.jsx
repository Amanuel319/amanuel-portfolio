const particles = [
  { x: 8, y: 29, delay: '-2s', size: 3 },
  { x: 17, y: 67, delay: '-7s', size: 2 },
  { x: 28, y: 18, delay: '-4s', size: 2 },
  { x: 38, y: 78, delay: '-9s', size: 3 },
  { x: 49, y: 35, delay: '-5s', size: 2 },
  { x: 61, y: 14, delay: '-8s', size: 3 },
  { x: 70, y: 70, delay: '-3s', size: 2 },
  { x: 81, y: 31, delay: '-6s', size: 3 },
  { x: 92, y: 62, delay: '-1s', size: 2 },
  { x: 13, y: 47, delay: '-5s', size: 2 },
  { x: 34, y: 56, delay: '-8s', size: 2 },
  { x: 56, y: 83, delay: '-2s', size: 3 },
  { x: 75, y: 10, delay: '-7s', size: 2 },
  { x: 96, y: 39, delay: '-4s', size: 2 },
]

function HomeBackground() {
  return (
    <div className="home-background" aria-hidden="true">
      <div className="home-background__glow" />
      <div className="home-background__floor" />
      <svg className="home-background__network" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="home-circuit-glow" x1="0" x2="1">
            <stop offset="0" stopColor="#10a9d8" stopOpacity=".08" />
            <stop offset=".5" stopColor="#48e5ff" stopOpacity=".8" />
            <stop offset="1" stopColor="#10a9d8" stopOpacity=".08" />
          </linearGradient>
          <filter id="home-signal-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g className="home-background__traces" fill="none" stroke="url(#home-circuit-glow)" strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 520h205v-76h147v-78h145v-62h133v-48h90" />
          <path d="M0 626h148v-72h169v-82h138v-74h130v-58h119" />
          <path d="M0 245h175v61h156v-49h154v42h130v-42h89" />
          <path d="M1440 500h-202v-82h-150v-72h-145v-66h-120v-37" />
          <path d="M1440 638h-155v-72h-175v-77h-138v-72h-133v-60h-61" />
          <path d="M1440 235h-176v62h-157v-50h-148v42h-116v-35h-78" />
          <path d="M278 760v-98h82v-82h114v-74h125v-58h108" />
          <path d="M1160 760v-96h-86v-79h-112v-73h-130v-62h-83" />
        </g>
        <g className="home-background__dataflow" fill="none" stroke="#76edff" strokeLinecap="round" strokeLinejoin="round" filter="url(#home-signal-glow)">
          <path d="M0 520h205v-76h147v-78h145v-62h133v-48h90" />
          <path d="M0 626h148v-72h169v-82h138v-74h130v-58h119" />
          <path d="M0 245h175v61h156v-49h154v42h130v-42h89" />
          <path d="M1440 500h-202v-82h-150v-72h-145v-66h-120v-37" />
          <path d="M1440 638h-155v-72h-175v-77h-138v-72h-133v-60h-61" />
          <path d="M1440 235h-176v62h-157v-50h-148v42h-116v-35h-78" />
          <path d="M278 760v-98h82v-82h114v-74h125v-58h108" />
          <path d="M1160 760v-96h-86v-79h-112v-73h-130v-62h-83" />
        </g>
        <g className="home-background__connections" fill="none" stroke="#52dfff">
          <path d="M175 306l115 73 135-37 124 76 129-42 117 67 136-44 125 70" />
          <path d="M280 520l145-103 119 35 140-92 133 50 131-101 146 42" />
          <path d="M430 180l96 88 122-34 124 39 106-77 122 42 110-28" />
        </g>
        <g className="home-background__link-flow" fill="none" stroke="#62eaff">
          <path d="M175 306l115 73 135-37 124 76 129-42 117 67 136-44 125 70" />
          <path d="M280 520l145-103 119 35 140-92 133 50 131-101 146 42" />
          <path d="M430 180l96 88 122-34 124 39 106-77 122 42 110-28" />
        </g>
        <g className="home-background__nodes" fill="#9af4ff">
          <circle cx="175" cy="306" r="3" /><circle cx="290" cy="379" r="3" />
          <circle cx="425" cy="342" r="3" /><circle cx="549" cy="418" r="3" />
          <circle cx="678" cy="376" r="3" /><circle cx="795" cy="443" r="3" />
          <circle cx="931" cy="399" r="3" /><circle cx="1056" cy="469" r="3" />
          <circle cx="430" cy="180" r="3" /><circle cx="632" cy="234" r="3" />
          <circle cx="878" cy="273" r="3" /><circle cx="1100" cy="246" r="3" />
        </g>
      </svg>
      <div className="home-background__particles">
        {particles.map(({ x, y, delay, size }, index) => (
          <i
            className="home-background__particle"
            key={index}
            style={{
              '--particle-x': `${x}%`,
              '--particle-y': `${y}%`,
              '--particle-delay': delay,
              '--particle-size': `${size}px`,
            }}
          />
        ))}
      </div>
      <div className="home-background__shade" />
    </div>
  )
}

export default HomeBackground
