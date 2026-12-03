export type Villa = {
  id: string;
  name: string;
  clubhouse?: boolean;
  tag?: string;
  sizeLabel?: string;
  beds: number;
  baths: number;
  sqm: number | "";
  sqft?: number;
  price: string;
  units: number;
  img: string;
  /* riverside: beside the river (per descriptions); garden: garden & jungle settings */
  setting?: "riverside" | "garden";
  gallery?: string[];
  feat: string;
  feats: string[];
  desc: string;
};

/* Villa data: names, prices, galleries and descriptions.
   Image paths point into /public/img. */
export const VILLAS: Villa[] = [
  { id: 'jungle-loft', setting: 'garden', name: 'Jungle Loft', beds: 1, baths: 2, sqm: 48, sqft: 517, price: '$93,500', units: 18, img: '/img/villa-jungle-loft.jpg',
    gallery: ['/img/villa-jungle-loft.jpg', '/img/jungle-g2.jpg', '/img/jungle-g3.jpg', '/img/jungle-g4.jpg', '/img/jungle-g5.jpg', '/img/jungle-g6.jpg', '/img/jungle-g7.jpg', '/img/jungle-g8.jpg'],
    feat: 'Private pool - mezzanine loft - entry-level villa',
    feats: ['Private pool', 'Mezzanine bedroom', 'Double-height glazing', 'Garden outlook'],
    desc: 'An intimate one-bedroom mezzanine villa that pairs contemporary design with its own private pool. Double-height glazing draws the jungle inside, while the loft bedroom floats quietly above the living space.' },

  { id: 'townhouse', setting: 'garden', name: 'Townhouse', beds: 2, baths: 3, sqm: 88, sqft: 953, price: '$133,100', units: 12, img: '/img/villa-townhouse.jpg',
    gallery: ['/img/villa-townhouse.jpg', '/img/townhouse-g4.jpg', '/img/townhouse-g8.jpg', '/img/townhouse-g2.jpg', '/img/townhouse-g9.jpg', '/img/townhouse-g7.jpg', '/img/townhouse-g6.jpg'],
    feat: 'Private pool - modern minimal design',
    feats: ['Private pool', 'Two storeys', 'Minimal interiors', 'Efficient layout'],
    desc: 'A modern, minimal two-bedroom villa with a private pool - designed for ease, efficiency and contemporary living across two calm, light-filled storeys.' },

  { id: 'hobbit', setting: 'garden', name: 'Hobbit House', beds: 1, baths: 2, sqm: 75, sqft: 807, price: '$145,200', units: 11, img: '/img/villa-hobbit.jpg',
    gallery: ['/img/villa-hobbit.jpg', '/img/hobbit-g7.jpg', '/img/hobbit-g10.jpg', '/img/hobbit-g3.jpg', '/img/hobbit-g5.jpg', '/img/hobbit-g6.jpg', '/img/hobbit-g9.jpg', '/img/hobbit-g2.jpg', '/img/hobbit-g11.jpg'],
    feat: 'Organic architecture - communal pools',
    feats: ['Living green roof', 'Organic curves', 'Mezzanine bedroom', 'Communal pools'],
    desc: 'A distinctive one-bedroom mezzanine villa concept designed to sit gently within the natural landscape. Sculpted, earth-covered forms stay naturally cool, opening onto shared lagoon-style pools and gardens.' },

  { id: 'aura', setting: 'garden', name: 'Aura Villa', beds: 2, baths: 3, sqm: 97, sqft: 1047, price: '$205,700', units: 5, img: '/img/villa-aura.jpg',
    gallery: ['/img/villa-aura.jpg', '/img/aura-g2.jpg', '/img/aura-g3.jpg', '/img/aura-g4.jpg', '/img/aura-g5.jpg', '/img/aura-g6.jpg', '/img/aura-g7.jpg', '/img/aura-g8.jpg', '/img/aura-g9.jpg', '/img/aura-g10.jpg'],
    feat: 'Private pool - rooftop seating',
    feats: ['Private pool', 'Rooftop terrace', 'Resort views', 'Limited availability'],
    desc: 'A modern two-bedroom home with a private pool and a rooftop seating terrace that looks out across the resort - made for long sunsets and slow mornings.' },

  { id: 'garden', setting: 'garden', name: 'The Garden', beds: 2, baths: 3, sqm: 166, sqft: 1787, price: '$278,784', units: 2, img: '/img/villa-garden.jpg',
    feat: 'Private pools - generous balconies',
    feats: ['Private pool', 'Generous balconies', 'Garden courtyards', 'Two residences only'],
    desc: 'Two attached, modern homes designed around private pools, generous balconies and a thoughtful indoor-outdoor rhythm - green at every turn.' },

  { id: 'garden-lux', setting: 'garden', name: 'The Garden Lux', beds: 3, baths: 4, sqm: 253, sqft: 2728, price: '$512,435', units: 1, img: '/img/villa-garden-lux.jpg',
    gallery: ['/img/villa-garden-lux.jpg', '/img/gardenlux-g2.jpg', '/img/gardenlux-g3.jpg', '/img/gardenlux-g4.jpg', '/img/gardenlux-g5.jpg', '/img/gardenlux-g6.jpg', '/img/gardenlux-g7.jpg', '/img/gardenlux-g8.jpg', '/img/gardenlux-g9.jpg'],
    feat: 'Expanded open-plan living - one residence only',
    feats: ['Open-plan living', 'Indoor-outdoor flow', 'Private pool deck', 'One-of-one'],
    desc: 'The Garden Lux expands on The Garden with a light, modern open-plan layout where the pool deck, living space and gardens read as one continuous room.' },

  { id: 'denaya', setting: 'garden', name: 'The Denaya', beds: 3, baths: 3, sqm: 225, sqft: 2422, price: '$467,500', units: 4, img: '/img/villa-denaya.jpg',
    gallery: ['/img/villa-denaya.jpg', '/img/denaya-g2.jpg', '/img/denaya-g3.jpg', '/img/denaya-g4.jpg', '/img/denaya-g5.jpg', '/img/denaya-g6.jpg', '/img/denaya-g7.jpg', '/img/denaya-g8.jpg'],
    feat: 'Nature-integrated design - private pools',
    feats: ['Private pool', 'Vine-draped courtyards', 'Warm natural palette', 'Three bedrooms'],
    desc: 'Four attached villas that capture the resort’s warm, nature-inspired atmosphere - green courtyards, cascading planting and interiors in a soft, earthen palette.' },

  { id: 'riverside-nest', setting: 'riverside', name: 'Riverside Nest', beds: 2, baths: 3, sqm: 207, sqft: 2229, price: '$283,140', units: 3, img: '/img/villa-riverside-nest.jpg',
    feat: 'Detached villas - river outlook',
    feats: ['River outlook', 'Detached & private', 'Jungle views', 'Three residences only'],
    desc: 'Three exclusive two-bedroom detached villas positioned along the river, folded into the hillside with living roofs and uninterrupted jungle views.' },

  { id: 'riverside-lux', setting: 'riverside', name: 'Riverside Lux', beds: 3, baths: 4, sqm: 423, sqft: 4554, price: '$767,250', units: 1, img: '/img/villa-riverside-lux.jpg',
    gallery: ['/img/villa-riverside-lux.jpg', '/img/rivlux-g2.jpg', '/img/rivlux-g3.jpg', '/img/rivlux-g4.jpg', '/img/rivlux-g5.jpg', '/img/rivlux-g6.jpg', '/img/rivlux-g7.jpg', '/img/rivlux-g8.jpg', '/img/rivlux-g9.jpg', '/img/rivlux-g10.jpg'],
    feat: 'Floor-to-ceiling glazing - wraparound balconies',
    feats: ['Floor-to-ceiling glazing', 'Wraparound balconies', 'River frontage', 'One-of-one'],
    desc: 'The Riverside Lux builds on the Riverside Nest concept with expanded floor-to-ceiling glazing, generous jungle-facing balconies and a commanding position above the water.' },

  { id: 'lakeside', setting: 'riverside', name: 'Lakeside', beds: 4, baths: 5, sqm: 450, sqft: 4838, price: '$792,550', units: 2, img: '/img/villa-lakeside.jpg',
    gallery: ['/img/villa-lakeside.jpg', '/img/lakeside-g2.jpg', '/img/lakeside-g3.jpg', '/img/lakeside-g4.jpg', '/img/lakeside-g5.jpg', '/img/lakeside-g6.jpg', '/img/lakeside-g7.jpg', '/img/lakeside-g8.jpg', '/img/lakeside-g9.jpg', '/img/lakeside-g10.jpg'],
    feat: 'Three levels - cinema room - two villas only',
    feats: ['Three levels', 'Cinema room', 'Private pool', 'Two residences only'],
    desc: 'Two expansive four-bedroom residences beside the natural river, rising across three levels - with a private cinema room and terraces that step down toward the water.' },

  { id: 'signature', setting: 'riverside', name: 'Riverside Signature', beds: 4, baths: 5, sqm: 484, sqft: 5199, price: '$1,072,775', units: 1, img: '/img/villa-signature.jpg',
    feat: 'Flagship villa - private gym - customisable',
    feats: ['Flagship one-of-one', 'Private gym', 'Water features', 'Customisable layout'],
    desc: 'The one-of-a-kind flagship of The Nest, set in the most private corner of the resort beside the river - sculpted architecture, its own gym, water features throughout and a layout that can be tailored to its owner.' },

  { id: 'clubhouse', name: 'The Clubhouse', clubhouse: true, tag: 'Owners & guests', sizeLabel: 'Shared amenities', beds: 0, baths: 0, sqm: '', price: '', units: 0, img: '/img/clubhouse.jpg',
    gallery: ['/img/clubhouse.jpg', '/img/clubhouse-g2.jpg', '/img/clubhouse-g3.jpg', '/img/clubhouse-g4.jpg', '/img/clubhouse-g5.jpg', '/img/clubhouse-g6.jpg'],
    feat: 'Restaurant - spa - co-work - ricefield pool',
    feats: ['Farm-to-table restaurant', 'Fully equipped gym', 'Meeting space & co-work', 'Intimate spa', 'Yoga shala', 'Communal pool over the ricefields'],
    desc: 'The Clubhouse is the social heart of The Nest - shared by owners and guests alike. Mornings begin in the yoga shala, long lunches unfold at the farm-to-table restaurant, and afternoons drift between the gym, the co-work space and the spa - always returning to the communal pool looking out over the ricefields.' }
];
