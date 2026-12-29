export function PaintSplatterBackground() {
  return (
    <div
      data-testid="paint-splatter-bg"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Full-viewport organic white acrylic paint splatter canvas */}
      <svg
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
      >
        <defs>
          {/* Large asymmetric 960x960 seamless paint splatter tile */}
          <pattern
            id="m48-white-splatter-tile"
            width="960"
            height="960"
            patternUnits="userSpaceOnUse"
          >
            {/* Splash 1: Upper-left irregular impact splash with sharp flick rays & gravity drip */}
            <g fill="#FFFFFF" fillOpacity="0.24">
              <path d="M128 112c14-16 32-8 26 9-4 11 11 18 24 8 15-12 31-26 42-35-10 15-18 29-22 41 14-4 27-9 41-11-16 9-29 18-35 28 12 7 25 22 10 31-11 7-26-2-27 11-1 14 14 27 25 39-14-8-26-17-37-20-3 15-3 36-5 59-3-22-5-41-9-55-12 6-26 21-41 34 11-16 19-30 22-41-15-1-32 4-49 9 14-11 26-20 35-28-14-8-35-13-49-18 18-3 35-4 47-9-9-14-21-31-26-46 13 11 26 22 36 27 2-12 3-24 12-33z" />
              {/* Organic vertical paint drip */}
              <path d="M148 214c3 28 4 64 1 94-1 7-6 7-7-1-2-29-1-64 1-93z" />
              <circle cx="145" cy="322" r="3.8" />
              <circle cx="222" cy="74" r="5.5" />
              <circle cx="246" cy="96" r="2.6" />
              <circle cx="268" cy="112" r="1.8" />
              <circle cx="74" cy="134" r="4.2" />
              <circle cx="52" cy="168" r="2.2" />
              <circle cx="188" cy="242" r="3.6" />
              <circle cx="102" cy="78" r="2.8" />
            </g>

            {/* Splash 2: Upper-right diagonal brush whip + fine mist */}
            <g fill="#F6F4EE" fillOpacity="0.22">
              <path d="M694 148c19-12 46-24 72-31-19 13-33 24-41 36 16 0 36-3 56-4-20 8-37 16-47 26 11 10 28 19 42 29-18-5-35-9-51-8-4 14 7 31 18 48-15-12-28-23-41-28-6 13-10 31-16 49-2-18-3-35-9-48-14 7-31 19-46 31 10-16 17-31 20-43-17-4-38-1-57 3 16-10 31-18 42-26-10-12-24-25-39-38 18 7 35 12 49 11 8-13 11-29 14-44 6 16 12 29 20 38 7-2 11-4 15-6z" />
              <path d="M778 106l42-28 5 5-39 30z" />
              <path d="M624 222l-48 26-4-6 46-27z" />
              <circle cx="834" cy="74" r="4.8" />
              <circle cx="858" cy="96" r="2.4" />
              <circle cx="566" cy="256" r="4.1" />
              <circle cx="542" cy="272" r="2" />
              <circle cx="718" cy="284" r="3.4" />
              <circle cx="748" cy="316" r="2.1" />
            </g>

            {/* Splash 3: Mid-canvas subtle wide paint fling (kept restrained for readability) */}
            <g fill="#FFFFFF" fillOpacity="0.16">
              <path d="M432 418c18-14 39-18 54-7 10 7 24 4 38-6-9 13-16 25-17 34 15 3 32 2 48 5-17 6-33 12-41 21 9 11 19 25 11 33-9 9-25 1-30 12-5 11 5 28 13 42-13-10-24-21-36-24-6 13-9 32-11 49-3-18-5-36-11-48-13 5-28 16-42 26 9-15 16-28 18-39-14-3-31-1-47 3 14-9 27-16 36-24-11-9-28-16-42-23 16-2 32-4 43-9-6-13-16-28-23-41 14 9 27 17 38 19 6-12 10-23 19-30z" />
              <circle cx="348" cy="396" r="3.5" />
              <circle cx="556" cy="404" r="4.2" />
              <circle cx="582" cy="432" r="2.1" />
              <circle cx="364" cy="528" r="2.9" />
              <circle cx="486" cy="566" r="3.2" />
            </g>

            {/* Splash 4: Lower-left bold splatter + long drip streaks */}
            <g fill="#FFFFFF" fillOpacity="0.32">
              <path d="M182 684c12-14 29-12 31 3 2 10 15 14 28 6 12-8 27-19 41-27-11 13-19 25-21 35 16-1 33-5 49-6-17 8-33 17-41 27 12 9 28 21 15 31-10 8-26 0-29 12-3 12 11 26 21 38-14-8-27-16-39-19-4 15-4 37-6 58-3-22-6-42-11-55-12 6-26 19-40 31 10-15 17-29 19-40-15-2-33 3-51 8 15-10 28-19 37-27-14-9-34-15-48-21 18-3 36-4 49-9-9-15-22-33-28-49 14 11 28 23 39 28 2-11 5-22 15-31z" />
              <path d="M214 782c3 32 4 74 1 110-1 8-7 8-8-1-2-34-1-74 1-109z" />
              <path d="M138 758c2 22 2 52 0 76-1 6-6 6-6-1-2-23-1-52 1-75z" />
              <circle cx="211" cy="912" r="4.4" />
              <circle cx="135" cy="848" r="2.9" />
              <circle cx="304" cy="656" r="5" />
              <circle cx="328" cy="682" r="2.5" />
              <circle cx="96" cy="702" r="3.6" />
              <circle cx="72" cy="738" r="2.1" />
            </g>

            {/* Splash 5: Lower-right energetic spray burst */}
            <g fill="#F4F1EA" fillOpacity="0.33">
              <path d="M768 742c15-14 34-8 31 8-2 10 12 16 25 8 13-8 29-20 43-29-11 14-20 26-22 37 16-2 32-6 48-7-17 9-33 17-41 28 11 9 25 22 12 31-10 8-25 0-28 11-3 11 9 24 19 36-13-8-26-16-38-18-3 14-3 34-5 54-3-20-6-38-10-50-12 6-26 18-39 29 10-14 17-27 19-37-14-2-31 2-48 7 14-10 26-18 35-26-12-8-32-14-45-20 17-2 34-3 46-8-8-14-20-31-26-46 14 11 26 21 37 26 2-11 6-23 17-34z" />
              <path d="M846 694l46-32 4 6-42 33z" />
              <path d="M688 808l-42 24-4-6 40-25z" />
              <circle cx="904" cy="656" r="4.6" />
              <circle cx="928" cy="676" r="2.3" />
              <circle cx="628" cy="838" r="3.8" />
              <circle cx="818" cy="884" r="3.4" />
              <circle cx="848" cy="914" r="2.1" />
            </g>

            {/* Fine spray droplets scattered naturally across the canvas */}
            <g fill="#FFFFFF" fillOpacity="0.44">
              <circle cx="422" cy="82" r="2.4" />
              <circle cx="456" cy="118" r="1.6" />
              <circle cx="384" cy="196" r="3.2" />
              <circle cx="412" cy="242" r="1.8" />
              <circle cx="896" cy="348" r="3.4" />
              <circle cx="862" cy="392" r="1.9" />
              <circle cx="114" cy="462" r="3.6" />
              <circle cx="82" cy="494" r="2.1" />
              <circle cx="144" cy="518" r="1.5" />
              <circle cx="712" cy="498" r="2.8" />
              <circle cx="748" cy="534" r="1.7" />
              <circle cx="642" cy="614" r="3.1" />
              <circle cx="448" cy="768" r="2.7" />
              <circle cx="484" cy="812" r="1.8" />
              <circle cx="524" cy="896" r="2.9" />
            </g>
          </pattern>

          <radialGradient id="m48-splatter-vignette" cx="50%" cy="45%" r="72%">
            <stop offset="0%" stopColor="#0A0A0B" stopOpacity="0.16" />
            <stop offset="75%" stopColor="#0A0A0B" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#0A0A0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="100%" height="100%" fill="url(#m48-white-splatter-tile)" />
        <rect width="100%" height="100%" fill="url(#m48-splatter-vignette)" />
      </svg>

      {/* Bold white paint splashes framing the left & right site edges */}
      <svg
        className="hidden sm:block absolute top-14 -left-14 w-[320px] h-[440px] text-white opacity-[0.42]"
        viewBox="0 0 320 440"
        fill="currentColor"
      >
        <path d="M96 108c18-16 40-10 38 11-2 13 17 20 34 8 18-13 38-30 52-41-13 18-23 34-26 48 19-3 36-9 54-11-21 11-37 22-45 34 15 10 32 27 14 39-13 9-33-1-35 14-2 17 17 33 30 48-18-10-33-20-47-24-4 19-4 46-6 74-4-27-8-52-13-68-15 8-33 26-52 42 13-20 22-37 26-51-19-2-42 5-64 11 18-13 34-24 45-35-18-10-44-17-62-23 23-4 45-5 61-11-11-18-27-40-34-59 17 14 34 28 47 34 2-15 6-30 16-41z" />
        <path d="M126 244c4 38 5 92 1 138-1 10-9 10-10-1-3-44-1-98 1-137z" />
        <circle cx="122" cy="402" r="5.5" />
        <circle cx="238" cy="96" r="6" />
        <circle cx="264" cy="126" r="3.2" />
        <circle cx="212" cy="296" r="4.5" />
        <circle cx="242" cy="338" r="2.6" />
      </svg>

      <svg
        className="hidden sm:block absolute bottom-8 -right-14 w-[340px] h-[440px] text-[#F8F6F0] opacity-[0.42]"
        viewBox="0 0 340 440"
        fill="currentColor"
      >
        <path d="M224 148c-18-16-40-10-38 11 2 13-17 20-34 8-18-13-38-30-52-41 13 18 23 34 26 48-19-3-36-9-54-11 21 11 37 22 45 34-15 10-32 27-14 39 13 9 33-1 35 14 2 17-17 33-30 48 18-10 33-20 47-24 4 19 4 46 6 74 4-27 8-52 13-68 15 8 33 26 52 42-13-20-22-37-26-51 19-2 42 5 64 11-18-13-34-24-45-35 18-10 44-17 62-23-23-4-45-5-61-11 11-18 27-40 34-59-17 14-34 28-47 34-2-15-6-30-16-41z" />
        <path d="M196 284c-3 36-4 88-1 132 1 9 9 9 10-1 2-41 1-92-1-131z" />
        <circle cx="201" cy="430" r="5" />
        <circle cx="88" cy="144" r="5.5" />
        <circle cx="62" cy="176" r="3" />
        <circle cx="114" cy="316" r="4.5" />
        <circle cx="84" cy="358" r="2.5" />
      </svg>
    </div>
  );
}
