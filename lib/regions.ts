// Country regions we deliver tiles to by pallet (/tiles-delivered/[region]), chosen 2026-12-05 for towns
// with no specialist tile shop nearby (research: the nearest is 45 min to 2+ hours away). Each region's
// towns are priced live (lib/regionFreight.ts); the copy here is the region-specific advice and FAQs.
// No em dashes in customer copy. Don't name competitors.

export type RegionTown = { name: string; postcode: string };
export type Region = {
  slug: string;
  name: string; // "Western Downs"
  the?: boolean; // say "the Western Downs" in sentences
  heading?: string; // H1 tail when it reads better than the name ("the South Burnett")
  state: "QLD" | "NSW";
  metaTitle: string;
  metaDescription: string;
  intro: string[];
  towns: RegionTown[]; // priced in the table
  alsoTowns?: string[]; // smaller places mentioned, not priced
  homeWord?: string; // "From our showroom to your ___"
  deliveryNote?: string; // extra line on the delivery step
  showroomLine: string; // the "see it first" band
  tips: { title: string; body: string; href?: string; hrefLabel?: string }[];
  faqs: { q: string; a: string }[];
  popularSlugs?: string[];
  popularIntro?: string;
};

// FAQs every region shares (the price questions are generated from the live table).
const commonFaqs = (area: string, town: string) => [
  {
    q: `How long does tile delivery to ${town} take?`,
    a: "We confirm stock and batch within one business day of your order, and orders are usually packed and ready to go within 1 to 5 business days. Mainfreight then usually takes 1 to 3 business days to reach you, so allow about 2 to 8 business days from order to delivery. If you need it on a certain date, choose \"not before a date\" at checkout and we'll hold it until then.",
  },
  {
    q: `Do you deliver to farms and acreage around ${area}?`,
    a: "Yes, as long as a truck can get in. Tell us about gates, long or steep driveways and soft ground in the delivery notes and we'll check with Mainfreight. If access is tricky, a work or business address in town with a forklift is often easier and cheaper.",
  },
  {
    q: "What if something arrives damaged?",
    a: "Check the pallet before you sign. If anything looks damaged, write it on the delivery paperwork, take a few photos and let us know within 48 hours so we can put it right. Keep the boxes and packaging until we've sorted it out.",
  },
  {
    q: "Can I see the tiles before I order?",
    a: "You're welcome at our Baringa showroom on the Sunshine Coast to see full-size boards. If the drive doesn't suit, call us and we'll talk you through sizes, colours and finishes, and how much to order.",
  },
  {
    q: `Do you supply builders and tilers in ${area}?`,
    a: "Yes. Builders and tilers can apply for a trade account for trade pricing and online ordering, with the same pallet delivery to site.",
  },
];

export const REGIONS: Record<string, Region> = {
  "western-downs": {
    slug: "western-downs",
    name: "Western Downs",
    the: true,
    state: "QLD",
    metaTitle: "Tiles Delivered to Chinchilla, Miles, Tara & Dalby",
    metaDescription: "Porcelain floor and wall tiles delivered by pallet to Chinchilla, Miles, Tara, Jandowae and Dalby. Real delivery prices, stock checked in one business day, order online or by phone.",
    intro: [
      "Building or renovating in Chinchilla, Miles, Tara or Jandowae? When the nearest tile shop is hours away, choosing tiles shouldn't mean a day on the road.",
      "Order online or over the phone and we'll pack your tiles on a pallet at our Sunshine Coast showroom. Mainfreight delivers it to your home, farm or building site.",
    ],
    towns: [
      { name: "Chinchilla", postcode: "4413" },
      { name: "Miles", postcode: "4415" },
      { name: "Tara", postcode: "4421" },
      { name: "Jandowae", postcode: "4410" },
      { name: "Dalby", postcode: "4405" },
    ],
    alsoTowns: ["Condamine", "Kogan", "Brigalow", "Warra"],
    homeWord: "home or site",
    showroomLine: "Our showroom is in Baringa on the Sunshine Coast, about four hours from Chinchilla, so most of our Western Downs customers order by phone or online.",
    tips: [
      {
        title: "Black soil and moving slabs",
        body: "A lot of the Western Downs sits on reactive black soil that swells and shrinks with the seasons, so slabs can move. Ask your builder or tiler about movement joints and a flexible adhesive, and save very large tiles for slabs that are flat and stable.",
      },
      {
        title: "Verandahs in a Downs summer",
        body: "Lighter tiles stay cooler underfoot on verandahs and around pools. For anywhere that gets wet, choose an outdoor porcelain with a slip rating so it stays safe in the rain.",
        href: "/tiles/outdoor",
        hrefLabel: "Outdoor tiles",
      },
      {
        title: "Dust and hard water",
        body: "Dust shows far less on mid-tone floors and grout than on bright white. Matt and lightly textured finishes also hide marks from hard or bore water better than high gloss.",
        href: "/tiles/floor",
        hrefLabel: "Floor tiles",
      },
      {
        title: "Order everything in one go",
        body: "Order all your tiles plus about 10% spare at once, so they come from one batch on one delivery. Topping up later means another freight charge, and the new batch might not be quite the same shade.",
      },
    ],
    faqs: commonFaqs("the Western Downs", "Chinchilla"),
  },

  "south-burnett": {
    slug: "south-burnett",
    name: "South Burnett",
    the: true,
    state: "QLD",
    metaTitle: "Tiles Delivered to Kingaroy, Nanango, Murgon & Wondai",
    metaDescription: "Porcelain floor and wall tiles delivered by pallet to Kingaroy, Nanango, Murgon, Wondai, Blackbutt and Proston. Real delivery prices, stock checked in one business day, order online or by phone.",
    intro: [
      "Tiling a new build, a farmhouse bathroom or a verandah in the South Burnett? You shouldn't have to give up a day driving to a tile shop to get a good range.",
      "Order online or over the phone and we'll pack your tiles on a pallet at our Sunshine Coast showroom. Mainfreight delivers it to your door in Kingaroy, Nanango, Murgon, Wondai, Blackbutt, Proston and the farms around them.",
    ],
    towns: [
      { name: "Kingaroy", postcode: "4610" },
      { name: "Nanango", postcode: "4615" },
      { name: "Murgon", postcode: "4605" },
      { name: "Wondai", postcode: "4606" },
      { name: "Blackbutt", postcode: "4314" },
      { name: "Proston", postcode: "4613" },
    ],
    alsoTowns: ["Kumbia", "Cherbourg", "Yarraman", "Maidenwell"],
    showroomLine: "Our showroom is in Baringa on the Sunshine Coast, about two and a half hours from Kingaroy via Blackbutt and Kilcoy, if you want to make a day of it.",
    tips: [
      {
        title: "Frosty winters",
        body: "The South Burnett gets frosts most winters. Porcelain soaks up almost no water, so it stands up to frost on verandahs and paths where some natural stone and cheaper ceramic tiles can crack.",
        href: "/tiles/outdoor",
        hrefLabel: "Outdoor tiles",
      },
      {
        title: "Red soil at the back door",
        body: "Red dirt gets walked in. Mid-tone floors and grout in warm greys, beiges and wood-looks hide it far better than white, and a textured outdoor tile at the back door helps keep it outside.",
      },
      {
        title: "Farmhouses, sheds and granny flats",
        body: "Wood-look porcelain gives you the warmth of timber floors without worrying about termites, water or work boots. It suits farmhouses, shed conversions and granny flats.",
        href: "/tiles/timber-look",
        hrefLabel: "Timber-look tiles",
      },
      {
        title: "Order everything in one go",
        body: "Order all your tiles plus about 10% spare at once, so they come from one batch on one delivery. Topping up later means another freight charge, and the new batch might not be quite the same shade.",
      },
    ],
    faqs: commonFaqs("the South Burnett", "Kingaroy"),
  },

  "brisbane-valley": {
    slug: "brisbane-valley",
    name: "Upper Brisbane Valley",
    the: true,
    heading: "Kilcoy, Toogoolawah and Esk",
    state: "QLD",
    metaTitle: "Tiles Delivered to Kilcoy, Toogoolawah & Esk",
    metaDescription: "Porcelain floor and wall tiles delivered by pallet to Kilcoy, Toogoolawah and Esk, or collect free from our Sunshine Coast showroom about an hour from Kilcoy. Real delivery prices.",
    intro: [
      "Renovating a Queenslander in Esk, building on acreage near Toogoolawah or tiling a verandah in Kilcoy? We deliver tiles by pallet across the Upper Brisbane Valley.",
      "Order online or by phone and Mainfreight brings it to your door. Kilcoy is only about an hour from our Baringa showroom, so you can also come and see the tiles, then collect your order for free.",
    ],
    towns: [
      { name: "Kilcoy", postcode: "4515" },
      { name: "Toogoolawah", postcode: "4313" },
      { name: "Esk", postcode: "4312" },
    ],
    alsoTowns: ["Moore", "Linville", "Harlin", "Coominya", "Somerset Dam"],
    deliveryNote: "Or collect it free from Baringa.",
    showroomLine: "Our Baringa showroom is about an hour from Kilcoy and an hour and a half from Esk. Come and see full-size boards, then take your order home in the ute or have it delivered.",
    tips: [
      {
        title: "Verandahs and lake weekends",
        body: "Wet feet from the lake, the pool or a summer storm need a tile that grips. Choose outdoor porcelain with a slip rating for verandahs, steps and outdoor showers.",
        href: "/tiles/outdoor",
        hrefLabel: "Outdoor tiles",
      },
      {
        title: "Older timber-floored homes",
        body: "Tiling a bathroom in an older Queenslander? Tilers usually lay a cement sheet underlay over the timber floor and use a flexible adhesive, so the tiles don't crack when the floor moves. We can help with the tiles, trims and floor wastes.",
        href: "/tiles/bathroom",
        hrefLabel: "Bathroom tiles",
      },
      {
        title: "Getting a truck in",
        body: "On acreage, tell us about gates, long or steep driveways and soft ground when you order. If it's tricky, a work or business address with a forklift is often easier, or collect from our showroom.",
      },
      {
        title: "Order everything in one go",
        body: "Order all your tiles plus about 10% spare at once, so they come from one batch. Topping up later means another trip or another freight charge, and the new batch might not be quite the same shade.",
      },
    ],
    faqs: commonFaqs("the Upper Brisbane Valley", "Kilcoy"),
  },
};

export const REGION_LIST: Region[] = Object.values(REGIONS);
export const getRegion = (slug: string): Region | null => REGIONS[slug] ?? null;
/** The region's name as it reads in a sentence ("the Western Downs"). */
export const regionIn = (r: Region) => (r.the ? `the ${r.name}` : r.name);
