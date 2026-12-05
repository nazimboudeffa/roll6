export const tableStatuses = ["open", "closed", "draft"] as const;

export type TableStatus = (typeof tableStatuses)[number];

export const tableStatusLabels: Record<TableStatus, string> = {
  open: "Ouverte",
  closed: "Fermée",
  draft: "Brouillon",
};

export const tableLevels = [
  "Tous niveaux",
  "Débutant",
  "Intermédiaire",
  "Expert",
] as const;

export type TableLevel = (typeof tableLevels)[number];

export const tableDurations = [
  { value: 60, label: "1 heure" },
  { value: 120, label: "2 heures" },
  { value: 180, label: "3 heures" },
  { value: 240, label: "4 heures" },
  { value: 300, label: "5 heures" },
  { value: 360, label: "6 heures" },
  { value: 480, label: "8 heures" },
  { value: 600, label: "10 heures" },
];
