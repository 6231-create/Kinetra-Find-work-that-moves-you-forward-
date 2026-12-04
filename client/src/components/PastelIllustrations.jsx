export function PastelBackdropBlobs() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Top-right Baby Pink + Soft Rose Blob */}
      <svg
        className="absolute -right-32 -top-28 h-[560px] w-[560px] opacity-80"
        viewBox="0 0 600 600"
        fill="none"
      >
        <path
          d="M446.5 85.4C509.2 132.8 552.1 211.7 544.5 291.2C536.9 370.7 478.9 450.8 402.1 495.5C325.3 540.2 229.7 549.5 154.7 508.8C79.7 468.1 25.3 377.4 31.2 290.8C37.1 204.2 103.3 121.7 183.7 75.7C264.1 29.7 383.8 38 446.5 85.4Z"
          fill="#FCE7F3"
        />
        <path
          d="M482 140C524 195 538 272 511 339C484 406 416 462 341 478C266 494 184 470 137 416C90 362 78 278 111 207C144 136 222 78 299 71C376 64 440 85 482 140Z"
          fill="#FBCFE8"
          fillOpacity="0.45"
        />
      </svg>

      {/* Mid-left Pale Lavender Blob */}
      <svg
        className="absolute -left-40 top-[26%] h-[520px] w-[520px] opacity-85"
        viewBox="0 0 540 540"
        fill="none"
      >
        <path
          d="M398 92C457 141 494 222 477 297C460 372 389 441 308 468C227 495 136 480 86 422C36 364 27 263 59 183C91 103 164 44 241 42C318 40 339 43 398 92Z"
          fill="#EDE9FE"
        />
      </svg>

      {/* Bottom-right Whisper Peach Blob */}
      <svg
        className="absolute -bottom-36 right-[10%] h-[440px] w-[440px] opacity-75"
        viewBox="0 0 480 480"
        fill="none"
      >
        <path
          d="M362 82C418 128 442 211 419 284C396 357 326 420 245 434C164 448 72 413 42 342C12 271 44 164 106 105C168 46 306 36 362 82Z"
          fill="#FFEDD5"
        />
      </svg>

      {/* Delicate 1px Curved Line Art */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M-60 210 C 260 120, 480 340, 820 230 C 1100 140, 1280 280, 1500 180"
          stroke="#F3D1E0"
          strokeWidth="1"
        />
        <path
          d="M-40 650 C 310 560, 580 760, 960 640 C 1200 565, 1340 640, 1500 590"
          stroke="#F3D1E0"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}

export function HeroCareerIllustration() {
  return (
    <svg
      viewBox="0 0 540 430"
      className="h-auto w-full drop-shadow-[0_24px_38px_rgba(236,72,153,0.14)]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Professionals collaborating in a career hiring workspace"
    >
      {/* Organic Soft Backdrop Shapes */}
      <path
        d="M110 58C188 18 320 12 406 64C492 116 518 228 474 314C430 400 302 418 190 398C78 378 24 294 34 202C44 110 32 98 110 58Z"
        fill="#FCE7F3"
      />
      <path
        d="M148 92C220 56 346 66 410 122C474 178 468 280 410 332C352 384 224 384 152 338C80 292 76 128 148 92Z"
        fill="#EDE9FE"
        fillOpacity="0.85"
      />

      {/* Delicate Decorative Line Arcs */}
      <path
        d="M52 145C130 92 210 100 264 68"
        stroke="#F3D1E0"
        strokeWidth="1.5"
        strokeDasharray="5 5"
      />
      <circle cx="458" cy="96" r="14" fill="#FFEDD5" stroke="#F3D1E0" strokeWidth="1.5" />
      <circle cx="76" cy="316" r="10" fill="#FBCFE8" />

      {/* Botanical Leaves Behind Monitor */}
      <path d="M126 322C102 276 92 232 108 196C124 226 138 268 136 322H126Z" fill="#A78BFA" fillOpacity="0.55" />
      <path d="M142 322C152 282 174 248 196 226C188 266 170 296 148 322H142Z" fill="#F472B6" fillOpacity="0.45" />
      <rect x="114" y="318" width="44" height="32" rx="8" fill="#FBCFE8" stroke="#2E1035" strokeWidth="1.6" />

      {/* Main 2.5D Portal Workspace Frame */}
      <rect x="132" y="84" width="276" height="196" rx="20" fill="#FFFFFF" stroke="#2E1035" strokeWidth="2" />
      {/* Top Window Bar */}
      <path d="M132 104C132 92.9543 140.954 84 152 84H388C399.046 84 408 92.9543 408 104V116H132V104Z" fill="#FCE7F3" />
      <circle cx="152" cy="100" r="4" fill="#EC4899" />
      <circle cx="166" cy="100" r="4" fill="#A78BFA" />
      <circle cx="180" cy="100" r="4" fill="#FDBA74" />
      <rect x="210" y="94" width="128" height="12" rx="6" fill="#FFFFFF" />

      {/* Candidate Profile Card Inside Workspace */}
      <rect x="150" y="130" width="118" height="132" rx="14" fill="#FFF9FB" stroke="#FCE7F3" strokeWidth="1.5" />
      <circle cx="178" cy="158" r="14" fill="#FBCFE8" stroke="#2E1035" strokeWidth="1.4" />
      <circle cx="178" cy="155" r="5" fill="#2E1035" />
      <path d="M168 168C170 163 186 163 188 168" stroke="#2E1035" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="200" y="148" width="52" height="7" rx="3.5" fill="#2E1035" />
      <rect x="200" y="160" width="38" height="5" rx="2.5" fill="#A78BFA" />
      <rect x="162" y="186" width="92" height="7" rx="3.5" fill="#FCE7F3" />
      <rect x="162" y="200" width="76" height="7" rx="3.5" fill="#EDE9FE" />
      <rect x="162" y="214" width="84" height="7" rx="3.5" fill="#FCE7F3" />
      <rect x="162" y="232" width="64" height="18" rx="9" fill="#EC4899" />
      <rect x="174" y="239" width="40" height="4" rx="2" fill="#FFFFFF" />

      {/* Analytics & Growth Chart Card Inside Workspace */}
      <rect x="282" y="130" width="108" height="76" rx="14" fill="#FFF9FB" stroke="#EDE9FE" strokeWidth="1.5" />
      <path d="M294 188L314 168L334 176L362 148L378 156" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="362" cy="148" r="4" fill="#FFFFFF" stroke="#EC4899" strokeWidth="2" />
      <rect x="294" y="140" width="46" height="6" rx="3" fill="#2E1035" fillOpacity="0.8" />

      {/* Hiring Match Mini Cards */}
      <rect x="282" y="216" width="108" height="46" rx="12" fill="#EDE9FE" />
      <circle cx="302" cy="239" r="10" fill="#FFFFFF" />
      <path d="M298 239L301 242L307 236" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="320" y="231" width="54" height="6" rx="3" fill="#2E1035" />
      <rect x="320" y="242" width="38" height="5" rx="2.5" fill="#6B5B73" />

      {/* Desk Line */}
      <rect x="108" y="346" width="324" height="10" rx="5" fill="#2E1035" />
      <rect x="168" y="280" width="204" height="10" rx="5" fill="#FCE7F3" stroke="#2E1035" strokeWidth="1.6" />

      {/* Left Professional (Candidate with Laptop) */}
      <path d="M168 346V312C168 296 180 286 196 286H214C228 286 238 298 238 312V346H168Z" fill="#F472B6" stroke="#2E1035" strokeWidth="1.8" />
      <circle cx="203" cy="264" r="17" fill="#FFEDD5" stroke="#2E1035" strokeWidth="1.8" />
      <path d="M186 262C186 250 194 244 205 244C215 244 220 251 220 262C214 256 194 256 186 262Z" fill="#2E1035" />
      {/* Laptop */}
      <path d="M214 322H256L248 346H206L214 322Z" fill="#FFFFFF" stroke="#2E1035" strokeWidth="1.8" />

      {/* Right Professional (Recruiter Collaborating) */}
      <path d="M312 346V308C312 292 326 282 344 282H360C376 282 388 294 388 310V346H312Z" fill="#A78BFA" stroke="#2E1035" strokeWidth="1.8" />
      <circle cx="350" cy="260" r="17" fill="#FFEDD5" stroke="#2E1035" strokeWidth="1.8" />
      <path d="M332 258C333 246 341 240 351 240C362 240 368 248 367 261C360 254 340 252 332 258Z" fill="#2E1035" />
      {/* Tablet / Resume Folder in Hand */}
      <rect x="292" y="308" width="38" height="28" rx="6" fill="#FFFFFF" stroke="#2E1035" strokeWidth="1.8" />
      <rect x="299" y="315" width="24" height="4" rx="2" fill="#EC4899" />
      <rect x="299" y="323" width="16" height="4" rx="2" fill="#A78BFA" />
    </svg>
  );
}

export function EmptyStateIllustration() {
  return (
    <svg
      viewBox="0 0 220 150"
      className="mx-auto h-32 w-auto"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M44 40C74 14 148 16 176 48C204 80 190 124 146 134C102 144 38 134 26 98C14 62 14 66 44 40Z"
        fill="#FCE7F3"
      />
      <rect x="64" y="36" width="84" height="82" rx="14" fill="#FFFFFF" stroke="#2E1035" strokeWidth="1.8" />
      <rect x="78" y="54" width="44" height="7" rx="3.5" fill="#FBCFE8" />
      <rect x="78" y="68" width="56" height="6" rx="3" fill="#EDE9FE" />
      <rect x="78" y="80" width="36" height="6" rx="3" fill="#EDE9FE" />
      <circle cx="144" cy="96" r="20" fill="#EDE9FE" stroke="#2E1035" strokeWidth="1.8" />
      <circle cx="144" cy="96" r="10" fill="#FFFFFF" stroke="#EC4899" strokeWidth="2" />
      <line x1="158" y1="110" x2="172" y2="124" stroke="#2E1035" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function AuthEditorialIllustration() {
  return (
    <svg
      viewBox="0 0 380 230"
      className="h-auto w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M58 46C122 14 258 18 320 62C382 106 364 188 290 208C216 228 90 218 46 172C2 126 -6 78 58 46Z"
        fill="#FFFFFF"
        fillOpacity="0.6"
      />
      <rect x="46" y="42" width="176" height="128" rx="18" fill="#FFFFFF" stroke="#FCE7F3" strokeWidth="2" />
      <circle cx="78" cy="76" r="16" fill="#FCE7F3" />
      <circle cx="78" cy="73" r="5.5" fill="#EC4899" />
      <path d="M67 86C69 81 87 81 89 86" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" />
      <rect x="104" y="66" width="94" height="8" rx="4" fill="#2E1035" />
      <rect x="104" y="80" width="66" height="6" rx="3" fill="#A78BFA" />
      <rect x="64" y="110" width="138" height="8" rx="4" fill="#FCE7F3" />
      <rect x="64" y="126" width="112" height="8" rx="4" fill="#EDE9FE" />
      <rect x="64" y="142" width="76" height="14" rx="7" fill="#EC4899" />

      {/* Overlapping Match Card */}
      <rect x="184" y="102" width="152" height="92" rx="18" fill="#FFFFFF" stroke="#EDE9FE" strokeWidth="2" />
      <circle cx="212" cy="132" r="13" fill="#EDE9FE" />
      <path d="M206 132L210 136L218 128" stroke="#EC4899" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="234" y="123" width="82" height="7" rx="3.5" fill="#2E1035" />
      <rect x="234" y="136" width="58" height="5" rx="2.5" fill="#6B5B73" />
      <rect x="200" y="160" width="44" height="18" rx="9" fill="#FCE7F3" />
      <rect x="250" y="160" width="48" height="18" rx="9" fill="#FFEDD5" />
    </svg>
  );
}
