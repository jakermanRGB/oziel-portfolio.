// Vocabulario controlado de disciplinas. Los proyectos solo pueden usar estas claves,
// así los filtros y etiquetas siempre son consistentes.
export const disciplines = {
  photography: { label: 'Photography', blurb: 'Campaign, hospitality and editorial stills.' },
  cinematography: { label: 'Cinematography', blurb: 'Direction of photography for commercial and branded film.' },
  fpv: { label: 'FPV', blurb: 'Proximity flight through spaces, action and terrain.' },
  drone: { label: 'Drone', blurb: 'Aerial cinematography and large-scale perspective.' },
  commercial: { label: 'Commercial', blurb: 'Spots and campaigns, from brief to delivery.' },
  'short-form': { label: 'Short-form', blurb: 'Reels and vertical content built for social.' },
  editing: { label: 'Editing', blurb: 'Rhythm, structure and story in the cut.' },
  'color-grading': { label: 'Color', blurb: 'Grading that holds the look across every format.' },
  wildlife: { label: 'Wildlife', blurb: 'Patience in the field — the Sea of Cortez and beyond.' },
  landscape: { label: 'Landscape', blurb: 'Desert, coast and light.' },
} as const;

export type Discipline = keyof typeof disciplines;
export const disciplineKeys = Object.keys(disciplines) as [Discipline, ...Discipline[]];
export const disciplineLabel = (d: Discipline) => disciplines[d].label;
