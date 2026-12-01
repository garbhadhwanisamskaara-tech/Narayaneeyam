export interface ChecklistItem {
  id: string;
  label: string;
}

export interface ChecklistGroup {
  id: string;
  title: string;
  note?: string;
  items: ChecklistItem[];
}

export interface Checklist {
  id: string;
  title: string;
  description: string;
  groups: ChecklistGroup[];
}

// Item ids are "<group id>-<position>" and are what get saved when a user ticks an item.
// To keep saved ticks correct, add new items at the END of a group; never reorder or delete.
const mk = (prefix: string, labels: string[]): ChecklistItem[] =>
  labels.map((label, i) => ({ id: `${prefix}-${i + 1}`, label }));

export const PARAYANAM_CHECKLISTS: Checklist[] = [
  {
    id: "planning",
    title: "Planning Countdown",
    description: "Decide and plan your home parayanam, step by step.",
    groups: [
      {
        id: "plan-10-14",
        title: "10–14 days before",
        items: mk("plan-10-14", [
          "Decide between Sampoorna and Mini Narayaneeyam.",
          "Finalise the venue.",
          "Decide whether you want a simple or elaborate celebration.",
          "Estimate the number of participants.",
          "Send invitations to family and friends.",
          "Identify volunteers and allocate sevas.",
          "Arrange external services, if required.",
        ]),
      },
      {
        id: "plan-7",
        title: "One week before",
        items: mk("plan-7", [
          "Finalise the chanting sequence.",
          "Decide on the special naivedyams.",
          "Identify the significant avatarams and divine events you would like to celebrate.",
          "Allocate naivedyam preparations among participants.",
          "Finalise the breakfast, refreshments and lunch menu.",
          "Plan the seating and altar arrangements.",
          "Prepare your shopping list.",
        ]),
      },
      {
        id: "plan-3",
        title: "Three days before",
        items: mk("plan-3", [
          "Purchase groceries and non-perishable ingredients.",
          "Check the availability of all puja samagri.",
          "Confirm flower and decoration arrangements.",
          "Confirm the number of participants.",
          "Arrange the accessories required for special celebrations.",
        ]),
      },
      {
        id: "plan-1",
        title: "One day before",
        items: mk("plan-1", [
          "Clean and prepare the venue.",
          "Arrange the altar and seating.",
          "Procure fresh flowers, fruits and tulasi.",
          "Complete preparations that can safely be done in advance.",
          "Test the audio, television and Narayaneeyam.app.",
          "Review the schedule with your volunteers.",
          "Rest well and look forward to the beautiful day ahead.",
        ]),
      },
    ],
  },
  {
    id: "samagri",
    title: "Puja Samagri",
    description: "Everything to keep ready for arati, naivedyam and namaskaram.",
    groups: [
      {
        id: "samagri-lamps",
        title: "Lamps and Aradhana",
        note: "Ensure sufficient ghee, oil, cotton wicks and camphor for the entire duration.",
        items: mk("samagri-lamps", [
          "Traditional kuthuvilakku or brass lamp",
          "Lamp oil",
          "Ghee",
          "Cotton wicks",
          "Small ghee diyas",
          "Arati plate",
          "Karpooram – camphor",
          "Karpoora arati holder",
          "Matchbox or lighter",
          "Mani – puja bell",
          "Oodubathi – incense sticks",
          "Incense stick holder",
        ]),
      },
      {
        id: "samagri-vessels",
        title: "Puja Vessels and Accessories",
        items: mk("samagri-vessels", [
          "Panchapatram",
          "Uddharani",
          "Vessel containing clean water",
          "Plates for naivedyam",
          "Small bowls and cups",
          "Spoons for individual offerings",
          "Tamboolam plate",
          "Flower baskets",
          "Containers for offered prasadam",
          "Clean trays for organising special naivedyams",
          "Banana leaves, if required",
          "Clean cloths and towels",
        ]),
      },
      {
        id: "samagri-offerings",
        title: "Traditional Puja Offerings",
        note: "Adapt the list according to your family traditions and your chanting group's parayana vidhanam.",
        items: mk("samagri-offerings", [
          "Fresh tulasi leaves",
          "Loose flowers",
          "Flower garlands",
          "Chandanam – sandalwood paste",
          "Kumkum",
          "Akshatai, according to family tradition",
          "Vetrilai – betel leaves",
          "Paaku – areca nut",
          "Coconuts",
          "Bananas and other fruits",
          "Kalkandu – sugar candy",
          "Dry fruits",
        ]),
      },
    ],
  },
  {
    id: "preparation",
    title: "Preparation Countdown",
    description: "Prepare your altar, naivedyams and arrangements with love.",
    groups: [
      {
        id: "prep-7",
        title: "One week before",
        items: mk("prep-7", [
          "Finalise altar decoration plan",
          "Confirm participant count",
          "Review puja samagri checklist",
          "Finalise special naivedyam list",
          "Allocate naivedyam preparations",
          "Finalise breakfast, refreshments and lunch",
          "Arrange catering or decoration services",
          "Order flowers, garlands and tulasi",
          "Arrange Krishna cradle, kolattam sticks and other accessories",
          "Confirm seating and television arrangements",
        ]),
      },
      {
        id: "prep-3",
        title: "Three days before",
        items: mk("prep-3", [
          "Purchase groceries and dry ingredients",
          "Purchase ghee, oil, camphor and cotton wicks",
          "Purchase dry fruits, jaggery and kalkandu",
          "Clean brass lamps and puja vessels",
          "Check plates, bowls, baskets and containers",
          "Confirm arrangements with volunteers",
          "Prepare labels for special naivedyams",
          "Check technical setup",
        ]),
      },
      {
        id: "prep-1",
        title: "One day before",
        items: mk("prep-1", [
          "Clean parayanam area",
          "Arrange altar and backdrop",
          "Complete major decorations",
          "Arrange chairs, mats and cushions",
          "Procure fresh flowers, fruits, mango leaves and tulasi",
          "Prepare flower garlands",
          "Prepare naivedyams that can safely be made in advance",
          "Arrange naivedyam and prasadam tables",
          "Decorate Bala Krishna's cradle",
          "Prepare flower ball for Bala Leela",
          "Keep kolattam sticks ready",
          "Arrange all puja samagri",
          "Test Narayaneeyam.app on television",
          "Review next day's schedule",
        ]),
      },
      {
        id: "prep-0",
        title: "Morning of the parayanam",
        items: mk("prep-0", [
          "Complete kolam and entrance decorations",
          "Complete fresh flower alankaram",
          "Arrange tulasi and flowers for offerings",
          "Prepare fresh naivedyams",
          "Fill Panchapatram with clean water",
          "Prepare lamps and arati plates",
          "Arrange naivedyams in required sequence",
          "Keep drinking water ready",
          "Switch on and test chanting setup",
          "Welcome devotees",
          "Light the lamp and prepare to begin",
        ]),
      },
    ],
  },
  {
    id: "technical",
    title: "Technical Readiness",
    description: "Be ready to chant together with Narayaneeyam.app.",
    groups: [
      {
        id: "tech-ready",
        title: "Technical readiness",
        note: "Complete a trial run at least one day before. Assign one person to manage the chanting audio and pauses.",
        items: mk("tech-ready", [
          "Television or large display",
          "Mobile phone, tablet or laptop",
          "Screen casting or mirroring facility",
          "Reliable internet connection",
          "Speaker, if required",
          "Chargers",
          "Extension cords",
          "Selected parayanam sequence",
          "Preferred script",
          "Comfortable chanting speed",
          "Printed Narayaneeyam book as backup",
        ]),
      },
    ],
  },
];

// Images live in the Cloudflare R2 bucket (Blog/ folder). If the public address ever changes, edit only this line.
const GUIDE_IMAGE_BASE = "https://pub-0ca5d37ca9db49d1ae3f5988ffdb7ff0.r2.dev/Blog";

export const GUIDE_POSTS = [
  {
    slug: "how-to-conduct-narayaneeyam-parayanam-part-1",
    part: "Part 1 of 3",
    title: "Decide & Plan",
    blurb: "Choose Sampoorna or Mini, plan the gathering, venue and schedule.",
    image: `${GUIDE_IMAGE_BASE}/guide-part-1.webp`,
    imageAlt:
      "Infographic: Bring Guruvayurappan into Your Home, Part 1 of 3 – Decide and Plan, a ten-step guide from choosing your parayanam to getting ready to welcome Guruvayurappan.",
  },
  {
    slug: "how-to-conduct-narayaneeyam-parayanam-part-2",
    part: "Part 2 of 3",
    title: "Prepare & Organise",
    blurb: "Altar, puja samagri, naivedyams, special celebrations and food.",
    image: `${GUIDE_IMAGE_BASE}/guide-part-2.webp`,
    imageAlt:
      "Infographic: Bring Guruvayurappan into Your Home, Part 2 of 3 – Prepare and Organise, nine preparation areas from altar and puja samagri to technical readiness.",
  },
  {
    slug: "how-to-conduct-narayaneeyam-parayanam-part-3",
    part: "Part 3 of 3",
    title: "Chant, Celebrate & Experience",
    blurb: "Conduct the parayanam from opening prayers to Mangala Arati.",
    image: `${GUIDE_IMAGE_BASE}/guide-part-3.webp`,
    imageAlt:
      "Infographic: Bring Guruvayurappan into Your Home, Part 3 of 3 – Chant, Celebrate and Experience, a six-step guide for the day of the parayanam.",
  },
];
