// The selected work every concept shows, and the card markup for it.
const IMG = '../public/images/';

export const WORK = [
  { t: 'Wee Wonderer', y: 2026, k: 'Browser toy', img: IMG + 'projects/wee-wonderer/wee-wonderer-thumbnail.jpg', d: 'A tiny figurine explores a Gaussian-splat scan of a real room, with collision built from the scan.' },
  { t: 'Switchable Vistas', y: 2025, k: 'Meta Reality Labs', co: 'Meta', logo: IMG + 'logos/meta-logo.png', img: IMG + 'work-experiences/meta/end-of-year-recap-hzos-events-tech-art-team-meta-reality-labs-google-docs.png', d: 'High-fidelity VR environments users switch between as their Quest home space.' },
  { t: 'Material Editing System', y: 2023, k: 'Applied Intuition', co: 'Applied Intuition', logo: IMG + 'logos/applied_intuition_inc_logo.jpeg', img: IMG + 'work-experiences/applied%20intuition/MetaTechnicalArtistPresentation-ezgif.com-crop.gif', d: 'A full-stack tool for editing road surfaces and materials in AV simulation.' },
  { t: 'Honey Lemon Room', y: 2022, k: 'Environment', img: IMG + 'projects/honey-lemon-room/lighted_room.png', d: 'A cozy stylized bedroom built and lit in Unreal Engine.' },
  { t: 'Procedural Mushroom Tool', y: 2022, k: 'Houdini tool', img: IMG + 'projects/procedural-mushroom-tool/mushroom_still.png', d: 'Stylized mushrooms with space-colonization growth.' },
  { t: 'Mini Minecraft', y: 2020, k: 'Engine', img: IMG + 'projects/mini-minecraft/minecraft-thumbnail.png', d: 'Procedural terrain, threaded chunk loading and a day/night sky.' },
];

export function renderWork(el) {
  el.innerHTML = WORK.map((w) => `
    <a class="card" href="#">
      <div class="art"><img src="${w.img}" alt="" loading="lazy" />${w.co ? `<span class="badge"><img src="${w.logo}" alt="" />${w.co}</span>` : ''}</div>
      <div class="body"><div class="meta">${w.y} · ${w.k}</div><h3>${w.t}</h3><p>${w.d}</p></div>
    </a>`).join('');
}
