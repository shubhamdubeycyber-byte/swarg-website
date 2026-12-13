// Central image map. Swap any `src` for your own file in /public/images.
// `fb` + `pos` are the local fallback and crop used if a remote photo fails to load.
const U = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`;
const A = "/images/architecture-detail.webp";
const B = "/images/residence-exterior.webp";

export const IMG = {
  hero: { src: A, fb: A, pos: "50% 50%" },
  facade: { src: B, fb: B, pos: "50% 50%" },
  noteForm: { src: U("photo-1600585154340-be6161a56a0c"), fb: A, pos: "15% 50%" },
  noteMaterial: { src: B, fb: B, pos: "50% 40%" },
  noteLight: { src: U("photo-1600210492486-724fe5c67fb0"), fb: A, pos: "85% 50%" },
  intro: { src: U("photo-1600596542815-ffad4c1539a9"), fb: A, pos: "50% 70%" },
  g1: { src: U("photo-1600573472592-401b489a3cdc"), fb: B, pos: "30% 20%" },
  g2: { src: U("photo-1600607687644-c7171b42498f"), fb: B, pos: "70% 60%" },
  g3: { src: U("photo-1600566753190-17f0baa2a6c3"), fb: A, pos: "60% 40%" },
  s1: { src: U("photo-1613490493576-7fde63acd811"), fb: B, pos: "50% 80%" },
  interior: { src: U("photo-1600607687939-ce8a6c25118c"), fb: A, pos: "40% 60%" },
  s2: { src: U("photo-1564013799919-ab600027ffc6"), fb: A, pos: "30% 60%" },
};
