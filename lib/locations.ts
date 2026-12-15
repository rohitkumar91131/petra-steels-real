import dealerData from "../data/dealers.json";
import showroomData from "../data/duroguard-showrooms.json";

export type Dealer = (typeof dealerData.regions)[number]["dealers"][number] & {
  state: string;
  stateSlug: string;
};

export type Showroom = (typeof showroomData.showrooms)[number];

const tirupatiRecord = showroomData.showrooms.find((showroom) => showroom.id === 1)!;

export function getShowrooms(): Showroom[] {
  return showroomData.showrooms.map((showroom) => showroom.id === 1
    ? {
        ...tirupatiRecord,
        name: "TIRUPATI",
        state: "ANDHRA PRADESH",
        slug: "andhra-pradesh-tirupati-1",
        working_hours: "Mon-Sat: 9:30 am to 8:00 pm",
      }
    : showroom,
  );
}

export function getDealers(): Dealer[] {
  return dealerData.regions.flatMap((region) => region.dealers.map((dealer) => ({
    ...dealer,
    state: region.name,
    stateSlug: region.slug,
  })));
}

export function getDealer(slug: string): Dealer | undefined {
  return getDealers().find((dealer) => dealer.slug === slug);
}

export function getShowroom(slug: string): Showroom | undefined {
  return getShowrooms().find((showroom) => showroom.slug === slug);
}

function normalized(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function dealerAliases(name: string): string[] {
  const key = normalized(name);
  const aliases: Record<string, string[]> = {
    bangalore: ["bengaluru"],
    thiruchengode: ["tiruchengode"],
    thirupathur: ["tirupathur"],
    moinabad: ["moninabad"],
    kayankulam: ["kayankullam"],
    "karimnagar": ["karimnagar"],
  };
  return [key, ...(aliases[key] ?? [])];
}

export function getShowroomsForDealer(dealer: Dealer): Showroom[] {
  const region = normalized(dealer.state);
  const aliases = dealerAliases(dealer.name);
  return getShowrooms().filter((showroom) => {
    if (normalized(showroom.state) !== region) return false;
    const searchable = `${normalized(showroom.name)} ${normalized(showroom.address)}`;
    return aliases.some((alias) => searchable.includes(alias));
  });
}

export function groupShowrooms(showrooms: Showroom[]) {
  return showrooms.reduce<Record<string, Showroom[]>>((groups, showroom) => {
    (groups[showroom.state] ??= []).push(showroom);
    return groups;
  }, {});
}

export function formatLocationName(name: string): string {
  return name.toLowerCase().replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}
