import type { Rng } from "./rng";

export const FIRST_NAMES = [
  "Aoife", "Ciara", "Niamh", "Siobhán", "Gráinne", "Orla", "Clodagh", "Róisín", "Saoirse", "Éabha",
  "Sinéad", "Caoimhe", "Méabh", "Fiadh", "Emma", "Sarah", "Rachel", "Priya", "Ana", "Zainab",
  "Seán", "Ciarán", "Darragh", "Cian", "Oisín", "Conor", "Eoin", "Pádraig", "Diarmuid", "Fionn",
  "Liam", "Rory", "Declan", "Colm", "Tadhg", "Jack", "Mark", "Tomasz", "Kofi", "Rafael",
];

export const SURNAMES = [
  "Murphy", "Kelly", "O'Sullivan", "Walsh", "Byrne", "Ryan", "O'Brien", "Doyle", "McCarthy", "Gallagher",
  "O'Connor", "Kennedy", "Lynch", "Quinn", "Moran", "Nolan", "Brennan", "Dunne", "Keane", "Daly",
  "Fitzgerald", "Hogan", "Kavanagh", "Mulligan", "Power", "Duffy", "Brady", "Fahy", "Nowak", "Okafor",
];

export const TOWNS: { town: string; county: string }[] = [
  { town: "Cork", county: "Cork" }, { town: "Kinsale", county: "Cork" }, { town: "Mallow", county: "Cork" },
  { town: "Galway", county: "Galway" }, { town: "Clifden", county: "Galway" }, { town: "Tuam", county: "Galway" },
  { town: "Limerick", county: "Limerick" }, { town: "Kilmallock", county: "Limerick" },
  { town: "Dublin", county: "Dublin" }, { town: "Swords", county: "Dublin" }, { town: "Dún Laoghaire", county: "Dublin" },
  { town: "Kilkenny", county: "Kilkenny" }, { town: "Wexford", county: "Wexford" }, { town: "Enniscorthy", county: "Wexford" },
  { town: "Waterford", county: "Waterford" }, { town: "Dungarvan", county: "Waterford" },
  { town: "Tralee", county: "Kerry" }, { town: "Killarney", county: "Kerry" }, { town: "Dingle", county: "Kerry" },
  { town: "Ennis", county: "Clare" }, { town: "Sligo", county: "Sligo" }, { town: "Westport", county: "Mayo" },
  { town: "Castlebar", county: "Mayo" }, { town: "Letterkenny", county: "Donegal" }, { town: "Donegal Town", county: "Donegal" },
  { town: "Athlone", county: "Westmeath" }, { town: "Mullingar", county: "Westmeath" }, { town: "Tullamore", county: "Offaly" },
  { town: "Navan", county: "Meath" }, { town: "Drogheda", county: "Louth" }, { town: "Dundalk", county: "Louth" },
  { town: "Carlow", county: "Carlow" }, { town: "Portlaoise", county: "Laois" }, { town: "Naas", county: "Kildare" },
  { town: "Wicklow", county: "Wicklow" }, { town: "Bray", county: "Wicklow" }, { town: "Clonmel", county: "Tipperary" },
  { town: "Nenagh", county: "Tipperary" }, { town: "Longford", county: "Longford" }, { town: "Carrick-on-Shannon", county: "Leitrim" },
  { town: "Roscommon", county: "Roscommon" }, { town: "Cavan", county: "Cavan" }, { town: "Monaghan", county: "Monaghan" },
  { town: "Carrickmacross", county: "Monaghan" },
];

export interface Person {
  first: string;
  surname: string;
  full: string;
}

export function pickPeople(rng: Rng, n: number): Person[] {
  const firsts = rng.shuffle(FIRST_NAMES).slice(0, n);
  const surs = rng.shuffle(SURNAMES).slice(0, n);
  return firsts.map((first, i) => ({ first, surname: surs[i], full: `${first} ${surs[i]}` }));
}

/** Find an Irish town or county mentioned in free text such as "set in a Cork coffee shop". */
export function findPlace(text: string): { town: string; county: string } | undefined {
  const t = text.toLowerCase();
  const byTown = [...TOWNS].sort((a, b) => b.town.length - a.town.length).find((p) => t.includes(p.town.toLowerCase()));
  if (byTown) return byTown;
  const byCounty = TOWNS.find((p) => t.includes(p.county.toLowerCase()));
  return byCounty;
}

export function pickPlace(rng: Rng, counties?: string[]): { town: string; county: string } {
  const pool = counties?.length ? TOWNS.filter((t) => counties.includes(t.county)) : TOWNS;
  return rng.pick(pool.length ? pool : TOWNS);
}
