// What the home page shows, in order. To add a project, add an entry here
// and put its picture in src/assets/home/.
import type { ImageMetadata } from 'astro';
import alala from '../assets/home/alala.jpg';
import appleTree from '../assets/home/apple-tree.jpg';
import dwarf from '../assets/home/dwarf.jpg';
import flowerTool from '../assets/home/flower-tool.jpg';
import frank from '../assets/home/frank.jpg';
import honeyLemonRoom from '../assets/home/honey-lemon-room.jpg';
import logoMeta from '../assets/home/logo-meta.png';
import materialEditing from '../assets/home/material-editing-system.jpg';
import miniMinecraft from '../assets/home/mini-minecraft.jpg';
import mushroomTool from '../assets/home/mushroom-tool.jpg';
import neighborhood from '../assets/home/neighborhood-generator.jpg';
import paintingDriver from '../assets/home/painting-driver.jpg';
import paintingGirl from '../assets/home/painting-girl.jpg';
import paintingRed from '../assets/home/painting-red.jpg';
import pencilLibrary from '../assets/home/pencil-library.jpg';
import readingNook from '../assets/home/reading-nook.jpg';
import sigrid from '../assets/home/sigrid.jpg';
import vistas from '../assets/home/switchable-vistas.jpg';
import weeWonderer from '../assets/home/wee-wonderer.jpg';

export interface Clip {
  src: string;
  // 'view' plays while the clip is on screen; 'hover' waits for the pointer
  // (or for scrolling into view on touch screens).
  play: 'view' | 'hover';
}

export interface Card {
  title: string;
  href: string;
  image: ImageMetadata;
  alt: string;
  madeWith?: string;
  clip?: Clip;
  // CSS object-position, for pictures whose subject is off centre.
  focus?: string;
}

export interface FeaturedCard extends Card {
  summary: string;
  madeWith: string;
  note?: string;
}

export interface Group {
  title: string;
  cards: Card[];
  columns: 3 | 4;
  tall?: boolean;
}

export interface Job {
  company: string;
  role: string;
  dates?: string;
  href?: string;
  logo?: string;
}

export const jobs: Job[] = [
  {
    company: 'Meta',
    role: 'Senior Technical Artist, Reality Labs',
    dates: '2024 to now',
    href: '/work-experience/meta',
    logo: logoMeta.src,
  },
  {
    company: 'Applied Intuition',
    role: 'Technical Artist',
    dates: '2023 to 2024',
    href: '/work-experience/applied-intuition',
    logo: '/images/logos/applied-intuition.svg',
  },
  { company: 'Earlier', role: 'ILMxLAB, Marvel Studios, Apple' },
];

export const featured: FeaturedCard[] = [
  {
    title: 'Neighborhood Generator',
    href: 'https://smleegraphics.github.io/procedural-neighborhood/',
    image: neighborhood,
    alt: 'Aerial render of a generated neighborhood',
    summary: 'Whole suburbs from a few settings and a seed.',
    madeWith: 'Houdini, USD, Isaac Sim',
  },
  {
    title: 'Material Editing System',
    href: '/work-experience/applied-intuition',
    image: materialEditing,
    alt: 'White car on a simulated street',
    clip: { src: '/videos/home/material-editing-system.mp4', play: 'view' },
    summary: 'Changes road surfaces in self-driving simulation.',
    madeWith: 'Unreal, C++, React',
    note: 'Applied Intuition, password needed',
  },
  {
    title: 'Wee Wonderer',
    href: '/projects/wee-wonderer',
    image: weeWonderer,
    alt: 'Small green figurine beside a toy digger on a scanned table',
    clip: { src: '/videos/home/wee-wonderer.mp4', play: 'hover' },
    summary: 'A tiny figurine explores a scan of a real room.',
    madeWith: 'Gaussian splats, WebGPU, three.js',
  },
  {
    title: 'Horizon Home Switchable Vistas',
    href: '/work-experience/meta',
    image: vistas,
    alt: 'Virtual home looking out on a canyon',
    clip: { src: '/videos/home/switchable-vistas.mp4', play: 'view' },
    summary: 'VR places people can pick as their Quest home.',
    madeWith: 'Unreal, Python, VR',
    note: 'Meta',
  },
];

export const groups: Group[] = [
  {
    title: 'Procedural tools',
    columns: 4,
    cards: [
      {
        title: 'Mushroom Tool',
        href: '/projects/procedural-mushroom-tool',
        image: mushroomTool,
        alt: 'Stylized mushrooms made with the tool',
        clip: { src: '/videos/home/mushroom-tool.mp4', play: 'hover' },
        madeWith: 'Houdini',
        focus: '60% 50%',
      },
      {
        title: 'Flower Tool',
        href: '/projects/procedural-flower-tool',
        image: flowerTool,
        alt: 'Stylized flowers made with the tool',
        madeWith: 'Houdini',
      },
      {
        title: 'L-System Apple Tree',
        href: '/projects/l-system-apple-tree',
        image: appleTree,
        alt: 'Procedural apple tree',
        madeWith: 'WebGL, TypeScript',
        focus: '50% 60%',
      },
      {
        title: 'Mini Minecraft',
        href: '/projects/mini-minecraft',
        image: miniMinecraft,
        alt: 'Blocky terrain with water and hills',
        madeWith: 'C++, OpenGL',
      },
    ],
  },
  {
    title: 'Characters and rooms',
    columns: 3,
    cards: [
      {
        title: 'Alala',
        href: '/projects/female-warrior',
        image: alala,
        alt: 'Portrait of Alala, a female warrior',
        clip: { src: '/videos/home/alala.mp4', play: 'hover' },
        madeWith: 'ZBrush, Maya, Substance Painter',
        focus: '50% 25%',
      },
      {
        title: 'Sigrid, Space Elf',
        href: '/projects/space-elf',
        image: sigrid,
        alt: 'Portrait of Sigrid, a space elf',
        clip: { src: '/videos/home/sigrid.mp4', play: 'hover' },
        focus: '50% 20%',
      },
      {
        title: 'Dwarf',
        href: '/projects/dwarf',
        image: dwarf,
        alt: 'Stylized dwarf character',
        madeWith: 'ZBrush, Maya, Substance Painter',
        focus: '50% 12%',
      },
      {
        title: 'Honey Lemon Room',
        href: '/projects/honey-lemon-room',
        image: honeyLemonRoom,
        alt: 'Cozy stylized bedroom',
        clip: { src: '/videos/home/honey-lemon-room.mp4', play: 'hover' },
        madeWith: 'Unreal, Maya, Substance Painter',
      },
      {
        title: 'Cozy Reading Nook',
        href: '/projects/cozy-reading-nook',
        image: readingNook,
        alt: 'Reading nook on a snowy night',
        madeWith: 'Maya, ZBrush, Substance Painter',
      },
      {
        title: 'Frank',
        href: '/projects/cozy-reading-nook',
        image: frank,
        alt: 'Frank, the character from the reading nook',
        madeWith: 'Maya, ZBrush, Substance Painter',
        focus: '60% 50%',
      },
    ],
  },
  {
    title: 'Drawing and painting',
    columns: 4,
    tall: true,
    cards: [
      { title: 'Digital painting', href: '/art/sketchbook', image: paintingGirl, alt: 'Digital painting of a girl', focus: '50% 40%' },
      { title: 'Pencil', href: '/art/sketchbook', image: pencilLibrary, alt: 'Pencil drawing of a library' },
      { title: 'Digital painting', href: '/art/sketchbook', image: paintingRed, alt: 'Digital painting in red', focus: '50% 20%' },
      { title: 'Digital painting', href: '/art/sketchbook', image: paintingDriver, alt: 'Digital painting of a driver', focus: '50% 30%' },
    ],
  },
];
