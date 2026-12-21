function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function portraitProfile(id) {
  const random = seededRandom((id + 1) * 92821);
  const pick = options => options[Math.floor(random() * options.length)];
  const skin = pick(["#f3c8a4", "#e5ad86", "#ce8f66", "#ad714e", "#805139", "#613e30"]);
  const hair = pick(["#272529", "#493324", "#77492e", "#b87d46", "#d0b47c", "#b3b1a6", "#914735"]);
  const shirt = pick(["#3b6860", "#364d72", "#ab5f55", "#aa8441", "#6e5882", "#4b7b91"]);
  const bg = pick(["#e9d9cb", "#cdded5", "#d9ddeb", "#ead9d9", "#e8e1c7"]);
  const width = 43 + random() * 10;
  const eyes = 18 + random() * 6;
  const gender = random() > .55 ? "female" : "male";
  const long = gender === "female";
  const style = Math.floor(random() * 5);
  const glasses = random() > .72;
  const beard = !long && random() > .6;
  const smile = 3 + random() * 7;
  return { gender, skin, hair, shirt, bg, width, eyes, long, style, glasses, beard, smile };
}

// The fictional character's profile drives both the illustration and name pool.
export function portrait(id) {
  const { skin, hair, shirt, bg, width, eyes, long, style, glasses, beard, smile } = portraitProfile(id);
  const hairTops = [
    `<path d="M${100-width} 94 Q42 28 104 30 Q164 27 ${100+width} 94 L140 66 Q113 77 83 57 L62 94Z" fill="${hair}"/>`,
    `<path d="M${100-width} 92 Q43 36 95 31 Q147 20 ${100+width} 89 L133 55 Q103 78 65 69Z" fill="${hair}"/>`,
    `<path d="M${100-width} 78 Q51 32 100 33 Q149 32 ${100+width} 78 Q121 47 100 50 Q74 48 ${100-width} 78Z" fill="${hair}"/>`,
    `<path d="M${100-width} 94 Q42 34 85 32 Q105 12 125 32 Q163 33 ${100+width} 94 L135 66 L121 75 L104 58 L83 73 L68 67Z" fill="${hair}"/>`,
    `<path d="M${100-width} 90 Q49 33 99 34 Q150 32 ${100+width} 90 L138 62 Q92 48 62 82Z" fill="${hair}"/>`,
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" role="img" aria-label="Illustrated face ${id + 1}">
    <rect width="200" height="220" fill="${bg}"/>
    ${long ? `<path d="M48 95 Q41 26 100 26 Q161 26 153 101 L162 181 Q98 201 39 177Z" fill="${hair}"/>` : ""}
    <path d="M19 220 Q22 174 77 168 L123 168 Q178 173 182 220" fill="${shirt}"/>
    <path d="M82 144 L81 173 Q100 190 119 173 L118 144" fill="${skin}"/>
    <path d="M82 154 Q100 169 118 154 L118 164 Q100 180 82 164" fill="#000" opacity=".09"/>
    <ellipse cx="${100-width}" cy="106" rx="8" ry="13" fill="${skin}"/>
    <ellipse cx="${100+width}" cy="106" rx="8" ry="13" fill="${skin}"/>
    <path d="M${100-width} 83 Q${100-width} 39 100 40 Q${100+width} 40 ${100+width} 83 L${100+width-3} 123 Q136 163 100 166 Q64 163 ${100-width+3} 123Z" fill="${skin}"/>
    ${hairTops[style]}
    <g fill="none" stroke="${hair}" stroke-width="3.5" stroke-linecap="round">
      <path d="M${89-eyes} 91 Q${100-eyes} 86 ${110-eyes} 90"/>
      <path d="M${90+eyes} 90 Q${100+eyes} 86 ${111+eyes} 91"/>
    </g>
    <g fill="#29272a"><ellipse cx="${100-eyes}" cy="103" rx="3.2" ry="4"/><ellipse cx="${100+eyes}" cy="103" rx="3.2" ry="4"/></g>
    <path d="M100 105 L95 121 Q100 125 105 121" fill="none" stroke="#633d30" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>
    ${beard ? `<path d="M${103-width} 118 Q66 140 85 133 Q100 125 115 133 Q137 139 ${97+width} 118 Q136 164 100 165 Q65 163 ${103-width} 118Z" fill="${hair}" opacity=".8"/>` : ""}
    <path d="M87 137 Q100 ${137+smile} 113 137" fill="none" stroke="#6c3835" stroke-width="2.5" stroke-linecap="round"/>
    ${glasses ? `<g fill="none" stroke="#35353c" stroke-width="3"><rect x="${85-eyes}" y="94" width="30" height="21" rx="7"/><rect x="${85+eyes}" y="94" width="30" height="21" rx="7"/><path d="M${115-eyes} 101 Q100 97 ${85+eyes} 101"/></g>` : ""}
    <path d="M78 175 L100 191 L122 175" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>
  </svg>`;
}

export const PORTRAITS = Array.from({ length: 50 }, (_, id) => portrait(id));
export const PORTRAIT_PROFILES = Array.from({ length: 50 }, (_, id) => portraitProfile(id));
const photoIndexes = { male: 0, female: 0 };
export const PHOTO_PORTRAITS = PORTRAIT_PROFILES.map(({ gender }, id) => ({
  src: `/photos/${id}.jpg`,
  gender,
  sourceUrl: `https://randomuser.me/api/portraits/${gender === "male" ? "men" : "women"}/${photoIndexes[gender]++}.jpg`,
}));

export const AI_PORTRAITS = Array.from({ length: 176 }, (_, id) => ({
  src: `/ai-portraits/${id}.jpg`,
  gender: id % 16 < 8 ? "male" : "female",
}));

export function getPortraitSet(style) {
  if (style === "ai") return AI_PORTRAITS;
  if (style === "photo") return PHOTO_PORTRAITS;
  if (style === "cartoon") return PORTRAIT_PROFILES;
  throw new RangeError(`Unknown portrait style: ${style}`);
}
