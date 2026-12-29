// What the home page shows, in order. To add a project, add an entry here
// and put its picture in src/assets/home/ (or src/assets/drawings/).
import type { ImageMetadata } from 'astro';
import artistAtWork from '../assets/drawings/artist-at-work.jpg';
import driver from '../assets/drawings/driver.jpg';
import flowerGirl from '../assets/drawings/flower-girl.jpg';
import portraitStudies from '../assets/drawings/portrait-studies.jpg';
import redHair from '../assets/drawings/red-hair.jpg';
import staircase from '../assets/drawings/staircase.jpg';
import tealPortrait from '../assets/drawings/teal-portrait.jpg';
import varsityJacket from '../assets/drawings/varsity-jacket.jpg';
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
import readingNook from '../assets/home/reading-nook.jpg';
import sigrid from '../assets/home/sigrid.jpg';
import vistas from '../assets/home/switchable-vistas.jpg';
import weeWonderer from '../assets/home/wee-wonderer.jpg';

export interface Company {
  name: string;
  logo: string;
}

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
  summary?: string;
  madeWith?: string[];
  clip?: Clip;
  // CSS object-position, for pictures whose subject is off centre.
  focus?: string;
}

export interface FeaturedCard extends Card {
  summary: string;
  madeWith: string[];
  // Puts the company's logo on the picture.
  company?: Company;
  // Shows a lock: the page asks for a password.
  locked?: boolean;
}

export interface Group {
  title: string;
  cards: Card[];
  columns: 3 | 4;
  // Shows the first card twice as big, with its summary.
  bigFirst?: boolean;
}

export interface Drawing {
  image: ImageMetadata;
  alt: string;
}

export interface Job {
  company: string;
  role: string;
  dates?: string;
  href?: string;
  logo?: string;
}

const meta: Company = { name: 'Meta', logo: logoMeta.src };
const appliedIntuition: Company = { name: 'Applied Intuition', logo: '/images/logos/applied-intuition.svg' };

export const jobs: Job[] = [
  {
    company: meta.name,
    role: 'Senior Technical Artist, Reality Labs',
    dates: '2024 to now',
    href: '/work-experience/meta',
    logo: meta.logo,
  },
  {
    company: appliedIntuition.name,
    role: 'Technical Artist',
    dates: '2023 to 2024',
    href: '/work-experience/applied-intuition',
    logo: appliedIntuition.logo,
  },
  { company: 'Earlier', role: 'ILMxLAB, Marvel Studios, Apple' },
];

export const featured: FeaturedCard[] = [
  {
    title: 'Neighborhood Generator',
    href: 'https://smleegraphics.github.io/procedural-neighborhood/',
    image: neighborhood,
    alt: 'Aerial render of a generated neighborhood',
    summary:
      'Turns a seed and a few settings into a whole suburb, with streets, homes, trees, cars and people. Each one is a new place to train and test robots in simulation.',
    madeWith: ['Houdini', 'USD', 'Isaac Sim'],
  },
  {
    title: 'Material Editing System',
    href: '/work-experience/applied-intuition',
    image: materialEditing,
    alt: 'White car on a simulated street',
    clip: { src: '/videos/home/material-editing-system.mp4', play: 'view' },
    summary:
      'Lets people change how surfaces look and reflect inside a self-driving simulator, and see it live. I designed the API, wrote the Unreal side in C++ and helped build the interface.',
    madeWith: ['Unreal', 'C++', 'React'],
    company: appliedIntuition,
    locked: true,
  },
  {
    title: 'Wee Wonderer',
    href: '/projects/wee-wonderer',
    image: weeWonderer,
    alt: 'Small green figurine beside a toy digger on a scanned table',
    clip: { src: '/videos/home/wee-wonderer.mp4', play: 'hover' },
    summary:
      'A tiny figurine runs, jumps and climbs around a 3D scan of a real room, right in your browser. A scan has nothing solid to stand on, so I build the collision from it automatically.',
    madeWith: ['Gaussian splats', 'WebGPU', 'three.js'],
  },
  {
    title: 'Horizon Home Switchable Vistas',
    href: '/work-experience/meta',
    image: vistas,
    alt: 'Virtual home looking out on a canyon',
    clip: { src: '/videos/home/switchable-vistas.mp4', play: 'view' },
    summary:
      'Detailed 3D places you can pick as your home inside a Quest headset. I helped take them from prototype to product, and they shipped at Meta Connect 2025.',
    madeWith: ['Unreal', 'Python', 'VR'],
    company: meta,
  },
];

export const groups: Group[] = [
  {
    title: 'Characters and environments',
    columns: 3,
    bigFirst: true,
    cards: [
      {
        title: 'Honey Lemon Room',
        href: '/projects/honey-lemon-room',
        image: honeyLemonRoom,
        alt: 'Cozy stylized bedroom',
        clip: { src: '/videos/home/honey-lemon-room.mp4', play: 'view' },
        summary: 'Honey Lemon’s bedroom from Big Hero 6, rebuilt in Unreal Engine from concept art by Dinah Kalaha.',
        madeWith: ['Unreal', 'Maya', 'Substance Painter'],
      },
      {
        title: 'Alala',
        href: '/projects/female-warrior',
        image: alala,
        alt: 'Portrait of Alala, a female warrior',
        clip: { src: '/videos/home/alala.mp4', play: 'hover' },
        madeWith: ['ZBrush', 'Maya', 'Substance Painter'],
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
        madeWith: ['ZBrush', 'Maya', 'Substance Painter'],
        focus: '50% 12%',
      },
      {
        title: 'Cozy Reading Nook',
        href: '/projects/cozy-reading-nook',
        image: readingNook,
        alt: 'Reading nook on a snowy night',
        madeWith: ['Maya', 'ZBrush', 'Substance Painter'],
      },
      {
        title: 'Frank',
        href: '/projects/cozy-reading-nook',
        image: frank,
        alt: 'Frank, the character from the reading nook',
        madeWith: ['Maya', 'ZBrush', 'Substance Painter'],
        focus: '60% 50%',
      },
    ],
  },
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
        madeWith: ['Houdini'],
        focus: '60% 50%',
      },
      {
        title: 'Flower Tool',
        href: '/projects/procedural-flower-tool',
        image: flowerTool,
        alt: 'Stylized flowers made with the tool',
        madeWith: ['Houdini'],
      },
      {
        title: 'L-System Apple Tree',
        href: '/projects/l-system-apple-tree',
        image: appleTree,
        alt: 'Procedural apple tree',
        madeWith: ['WebGL', 'TypeScript'],
        focus: '50% 60%',
      },
      {
        title: 'Mini Minecraft',
        href: '/projects/mini-minecraft',
        image: miniMinecraft,
        alt: 'Blocky terrain with water and hills',
        madeWith: ['C++', 'OpenGL'],
      },
    ],
  },
];

export const drawings: Drawing[] = [
  { image: flowerGirl, alt: 'Digital painting of a woman surrounded by flowers' },
  { image: redHair, alt: 'Digital painting of a woman with red hair in warm light' },
  { image: staircase, alt: 'Pencil drawing of an ornate staircase and lamps' },
  { image: driver, alt: 'Digital painting of a bearded man driving' },
  { image: varsityJacket, alt: 'Digital painting of a man in a varsity jacket crossing a street' },
  { image: artistAtWork, alt: 'Red chalk drawing of an artist holding a drawing board' },
  { image: tealPortrait, alt: 'Digital portrait of a woman on a teal background' },
  { image: portraitStudies, alt: 'Four digital portrait studies' },
];
