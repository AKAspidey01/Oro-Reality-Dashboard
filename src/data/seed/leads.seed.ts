import type { Lead, LeadActivity, LeadNote, LeadStatus } from '@/features/leads';
import type { PropertyType } from '@/features/properties';

import { CUSTOMER_IDS } from './customers.seed';
import { at, hoursAgo, seedId } from './helpers';
import { LEAD_IDS } from './ids';
import { PROPERTY_IDS } from './properties.seed';

interface LeadSeed {
  id: string;
  ref: number;
  fullName: string;
  email: string | null;
  phone: string;
  whatsapp?: boolean;
  propertyId: string | null;
  interestedType: PropertyType | null;
  preferredLocation: string;
  budget: [number, number] | null;
  message: string;
  source: Lead['source'];
  status: LeadStatus;
  priority: Lead['priority'];
  /** Days from seeding; null = no follow-up planned. */
  followUpDay: number | null;
  followUpTime?: string;
  notes: string[];
  /** Hours before seeding the inquiry arrived (recent leads) — or use createdDaysAgo. */
  createdHoursAgo?: number;
  createdDaysAgo?: number;
  customerId?: string;
  /** For converted leads: days from seeding when the sale completed. */
  convertedDay?: number;
}

/** The order a lead normally moves through; used to build a believable history. */
const PIPELINE: LeadStatus[] = [
  'NEW',
  'CONTACTED',
  'INTERESTED',
  'SITE_VISIT_SCHEDULED',
  'NEGOTIATION',
];

const STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  INTERESTED: 'Interested',
  SITE_VISIT_SCHEDULED: 'Site visit scheduled',
  NEGOTIATION: 'Negotiation',
  CONVERTED: 'Converted',
  LOST: 'Lost',
};

const SEEDS: LeadSeed[] = [
  {
    id: LEAD_IDS.arjun,
    ref: 1,
    fullName: 'Arjun Kumar',
    email: 'arjun.kumar84@gmail.com',
    phone: '+91 98480 11234',
    whatsapp: true,
    propertyId: PROPERTY_IDS.seaBreeze,
    interestedType: 'VILLA',
    preferredLocation: 'Rushikonda, Visakhapatnam',
    budget: [20_000_000, 25_000_000],
    message:
      'Looking for a sea-facing villa for my family. Is Villa 7 at Sea Breeze still available? We can visit this weekend.',
    source: 'WEBSITE',
    status: 'CONVERTED',
    priority: 'HIGH',
    followUpDay: null,
    notes: [
      'Pre-approved for ₹1.5 Cr with HDFC; rest from savings.',
      'Asked for a ₹7 L reduction — owner agreed to ₹2.38 Cr.',
    ],
    createdDaysAgo: 262,
    customerId: CUSTOMER_IDS.arjun,
    convertedDay: -210,
  },
  {
    id: LEAD_IDS.lakshmi,
    ref: 2,
    fullName: 'Lakshmi Prasanna Gorle',
    email: 'lakshmi.gorle@outlook.com',
    phone: '+91 94405 67812',
    propertyId: PROPERTY_IDS.saiKrishna,
    interestedType: 'FLAT',
    preferredLocation: 'Gajuwaka, Visakhapatnam',
    budget: [4_000_000, 5_000_000],
    message: 'I want a 2 BHK close to the steel plant for my parents. Please share the floor plan.',
    source: 'WEBSITE',
    status: 'CONVERTED',
    priority: 'MEDIUM',
    followUpDay: null,
    notes: ['First-time buyer, needs help with loan paperwork.'],
    createdDaysAgo: 205,
    customerId: CUSTOMER_IDS.lakshmi,
    convertedDay: -165,
  },
  {
    id: LEAD_IDS.priya,
    ref: 3,
    fullName: 'Priya Sharma',
    email: 'priya.sharma.hyd@gmail.com',
    phone: '+91 99088 45127',
    whatsapp: true,
    propertyId: PROPERTY_IDS.hilltopVilla,
    interestedType: 'VILLA',
    preferredLocation: 'Kondapur / Gachibowli, Hyderabad',
    budget: [28_000_000, 32_000_000],
    message:
      'Interested in the Hilltop Villa with the pool. Does it have solar and home automation?',
    source: 'WEBSITE',
    status: 'CONVERTED',
    priority: 'HIGH',
    followUpDay: null,
    notes: ['Wants possession before the school year starts.'],
    createdDaysAgo: 122,
    customerId: CUSTOMER_IDS.priya,
    convertedDay: -80,
  },
  {
    id: LEAD_IDS.sandeep,
    ref: 4,
    fullName: 'Sandeep Chowdary Kakani',
    email: 'sandeep.kakani@gmail.com',
    phone: '+91 90004 31876',
    whatsapp: true,
    propertyId: PROPERTY_IDS.rushikondaBay,
    interestedType: 'VILLA',
    preferredLocation: 'Rushikonda, Visakhapatnam',
    budget: [25_000_000, 30_000_000],
    message:
      'Looking for a holiday home in Vizag with a pool and sea view. Saw Rushikonda Bay Villa on your website.',
    source: 'WEBSITE',
    status: 'CONVERTED',
    priority: 'HIGH',
    followUpDay: null,
    notes: ['Lives in Hyderabad — prefers video walkthroughs before visiting.'],
    createdDaysAgo: 61,
    customerId: CUSTOMER_IDS.sandeep,
    convertedDay: -18,
  },
  {
    id: LEAD_IDS.divya,
    ref: 5,
    fullName: 'Divya Teja Bommidi',
    email: 'divyateja.b@gmail.com',
    phone: '+91 81067 90234',
    propertyId: PROPERTY_IDS.palmGrove,
    interestedType: 'INDEPENDENT_HOUSE',
    preferredLocation: 'Seethammadhara, Visakhapatnam',
    budget: [15_000_000, 16_500_000],
    message:
      'We need an independent house with a guest room for my in-laws. Palm Grove House looks perfect.',
    source: 'WEBSITE',
    status: 'NEGOTIATION',
    priority: 'HIGH',
    followUpDay: 1,
    followUpTime: '16:00',
    notes: ['Token of ₹5 L paid. Loan sanction letter expected next week.'],
    createdDaysAgo: 38,
  },
  {
    id: LEAD_IDS.rohit,
    ref: 6,
    fullName: 'Rohit Naidu Pilla',
    email: 'rohit.pilla@gmail.com',
    phone: '+91 96524 18803',
    whatsapp: true,
    propertyId: PROPERTY_IDS.banyanCourt,
    interestedType: 'VILLA',
    preferredLocation: 'Madhurawada, Visakhapatnam',
    budget: [18_000_000, 20_000_000],
    message:
      'NRI based in Dubai. Interested in Banyan Court Villa — my father can visit on my behalf.',
    source: 'MANUAL',
    status: 'NEGOTIATION',
    priority: 'HIGH',
    followUpDay: 7,
    followUpTime: '15:00',
    notes: [
      'Agreement to be signed by father under POA.',
      'Wants the price to include the modular kitchen.',
    ],
    createdDaysAgo: 29,
  },
  {
    id: LEAD_IDS.naveen,
    ref: 7,
    fullName: 'Naveen Gupta',
    email: 'naveen.gupta@infosysmail.com',
    phone: '+91 99634 77125',
    propertyId: PROPERTY_IDS.lakeviewHeights,
    interestedType: 'APARTMENT',
    preferredLocation: 'Gachibowli, Hyderabad',
    budget: [11_000_000, 12_000_000],
    message:
      'Is the price for Lakeview Heights 1102 negotiable? I can close quickly with a pre-approved loan.',
    source: 'WEBSITE',
    status: 'NEGOTIATION',
    priority: 'HIGH',
    followUpDay: 4,
    followUpTime: '11:30',
    notes: ['Offered ₹1.15 Cr. Seller holding at ₹1.18 Cr.'],
    createdDaysAgo: 24,
  },
  {
    id: LEAD_IDS.rahul,
    ref: 8,
    fullName: 'Rahul Varma',
    email: 'rahul.varma.vzg@gmail.com',
    phone: '+91 98485 22671',
    whatsapp: true,
    propertyId: PROPERTY_IDS.greenValley,
    interestedType: 'APARTMENT',
    preferredLocation: 'Madhurawada, Visakhapatnam',
    budget: [8_000_000, 9_000_000],
    message:
      'Hi, I saw Green Valley Residency on your website. Can I see the 3 BHK this week? I work in the IT SEZ nearby.',
    source: 'WEBSITE',
    status: 'SITE_VISIT_SCHEDULED',
    priority: 'HIGH',
    followUpDay: 0,
    followUpTime: '10:30',
    notes: ['Site visit booked for today, 10:30 am. Will come with his wife.'],
    createdDaysAgo: 4,
  },
  {
    id: LEAD_IDS.sneha,
    ref: 9,
    fullName: 'Sneha Reddy',
    email: 'sneha.reddy@gmail.com',
    phone: '+91 90306 55418',
    propertyId: PROPERTY_IDS.skyline,
    interestedType: 'PENTHOUSE',
    preferredLocation: 'Banjara Hills / Jubilee Hills, Hyderabad',
    budget: [38_000_000, 45_000_000],
    message:
      'Please share the terrace dimensions and the society maintenance details for the Skyline Penthouse.',
    source: 'WEBSITE',
    status: 'SITE_VISIT_SCHEDULED',
    priority: 'HIGH',
    followUpDay: 1,
    followUpTime: '11:00',
    notes: ['Business owner; decision with her husband.'],
    createdDaysAgo: 9,
  },
  {
    id: LEAD_IDS.kiran,
    ref: 10,
    fullName: 'Kiran Kumar Yadav',
    email: 'kiran.yadav@rediffmail.com',
    phone: '+91 94910 38822',
    propertyId: PROPERTY_IDS.gardenCottage,
    interestedType: 'INDEPENDENT_HOUSE',
    preferredLocation: 'Kakinada',
    budget: [7_000_000, 8_000_000],
    message: 'Retired teacher looking for a peaceful house with a garden in Kakinada.',
    source: 'MANUAL',
    status: 'SITE_VISIT_SCHEDULED',
    priority: 'MEDIUM',
    followUpDay: 3,
    followUpTime: '12:00',
    notes: ['Referred by Venkata Ramana (customer).'],
    createdDaysAgo: 12,
  },
  {
    id: LEAD_IDS.anusha,
    ref: 11,
    fullName: 'Anusha Pothula',
    email: 'anusha@pothulaconsulting.in',
    phone: '+91 99891 20476',
    propertyId: PROPERTY_IDS.coastalBusiness,
    interestedType: 'OFFICE_SPACE',
    preferredLocation: 'MVP Colony / Siripuram, Visakhapatnam',
    budget: [25_000_000, 30_000_000],
    message:
      'We are expanding our consulting team to 50 people. Is the Coastal Business Centre floor available for outright purchase?',
    source: 'WEBSITE',
    status: 'INTERESTED',
    priority: 'MEDIUM',
    followUpDay: 2,
    followUpTime: '14:30',
    notes: ['Needs fire NOC copy and occupancy certificate.'],
    createdDaysAgo: 16,
  },
  {
    id: LEAD_IDS.mahesh,
    ref: 12,
    fullName: 'Mahesh Babu Kolli',
    email: 'mahesh.kolli@kollitextiles.com',
    phone: '+91 98490 61733',
    propertyId: PROPERTY_IDS.benzCircleShowroom,
    interestedType: 'SHOWROOM',
    preferredLocation: 'Benz Circle, Vijayawada',
    budget: [32_000_000, 36_000_000],
    message: 'Looking for a showroom on Bandar Road for our textile brand.',
    source: 'MANUAL',
    status: 'INTERESTED',
    priority: 'MEDIUM',
    followUpDay: 14,
    followUpTime: '10:30',
    notes: ['Site visit last week was cancelled due to rain — rescheduled.'],
    createdDaysAgo: 27,
  },
  {
    id: LEAD_IDS.swathi,
    ref: 13,
    fullName: 'Swathi Gandham',
    email: 'swathi.gandham@gmail.com',
    phone: '+91 70323 95510',
    propertyId: PROPERTY_IDS.godavariMeadows,
    interestedType: 'RESIDENTIAL_PLOT',
    preferredLocation: 'Rajahmundry',
    budget: [3_000_000, 4_000_000],
    message:
      'Is Plot 14 at Godavari Meadows east facing? Interested in building a house next year.',
    source: 'WEBSITE',
    status: 'INTERESTED',
    priority: 'LOW',
    followUpDay: 17,
    followUpTime: '16:00',
    notes: [],
    createdDaysAgo: 8,
  },
  {
    id: LEAD_IDS.vamsi,
    ref: 14,
    fullName: 'Vamsi Krishna Allu',
    email: 'vamsi.allu@gmail.com',
    phone: '+91 96768 30214',
    propertyId: PROPERTY_IDS.lakeviewHeights,
    interestedType: 'APARTMENT',
    preferredLocation: 'Gachibowli, Hyderabad',
    budget: [10_000_000, 12_500_000],
    message: 'Can you share more photos of the kitchen and the lake view from the balcony?',
    source: 'WEBSITE',
    status: 'CONTACTED',
    priority: 'MEDIUM',
    followUpDay: 5,
    followUpTime: '11:00',
    notes: ['Visited yesterday — liked the view, unsure about the budget.'],
    createdDaysAgo: 11,
  },
  {
    id: LEAD_IDS.harika,
    ref: 15,
    fullName: 'Harika Chintala',
    email: 'harika.chintala@gmail.com',
    phone: '+91 81792 64408',
    propertyId: null,
    interestedType: 'APARTMENT',
    preferredLocation: 'Benz Circle / Gunadala, Vijayawada',
    budget: [5_000_000, 7_000_000],
    message: 'Looking for a 2 BHK in Vijayawada near a good school. Ready to move preferred.',
    source: 'MANUAL',
    status: 'CONTACTED',
    priority: 'MEDIUM',
    followUpDay: 6,
    followUpTime: '15:00',
    notes: ['No matching listing yet — share new Vijayawada listings first.'],
    createdDaysAgo: 7,
  },
  {
    id: LEAD_IDS.pavani,
    ref: 16,
    fullName: 'Pavani Lakshmi Duvvuri',
    email: 'pavani.duvvuri@gmail.com',
    phone: '+91 91772 05863',
    propertyId: PROPERTY_IDS.greenValley,
    interestedType: 'APARTMENT',
    preferredLocation: 'Madhurawada, Visakhapatnam',
    budget: [7_500_000, 8_500_000],
    message: 'Is there a 3 BHK on a higher floor at Green Valley Residency?',
    source: 'WEBSITE',
    status: 'CONTACTED',
    priority: 'LOW',
    followUpDay: 0,
    followUpTime: '15:00',
    notes: [],
    createdDaysAgo: 5,
  },
  {
    id: LEAD_IDS.suresh,
    ref: 17,
    fullName: 'Suresh Bandi',
    email: null,
    phone: '+91 94402 87731',
    propertyId: PROPERTY_IDS.sarpavaramFarmland,
    interestedType: 'AGRICULTURAL_LAND',
    preferredLocation: 'Kakinada rural',
    budget: [6_000_000, 7_500_000],
    message: 'Farmer from Pithapuram, called the office asking about irrigated land near Kakinada.',
    source: 'MANUAL',
    status: 'CONTACTED',
    priority: 'LOW',
    followUpDay: 10,
    followUpTime: '10:00',
    notes: ['Prefers phone calls; no email.'],
    createdDaysAgo: 3,
  },
  {
    id: LEAD_IDS.ramya,
    ref: 18,
    fullName: 'Ramya Sri Kanumuri',
    email: 'ramyasri.k@gmail.com',
    phone: '+91 99597 41320',
    propertyId: PROPERTY_IDS.skyline,
    interestedType: 'PENTHOUSE',
    preferredLocation: 'Banjara Hills, Hyderabad',
    budget: [40_000_000, 42_000_000],
    message: 'Is the penthouse price negotiable? We would like to visit on Saturday.',
    source: 'WEBSITE',
    status: 'NEW',
    priority: 'HIGH',
    followUpDay: null,
    notes: [],
    createdHoursAgo: 3,
  },
  {
    id: LEAD_IDS.aditya,
    ref: 19,
    fullName: 'Aditya Raju Datla',
    email: 'aditya.datla@gmail.com',
    phone: '+91 90008 72155',
    propertyId: PROPERTY_IDS.greenValley,
    interestedType: 'APARTMENT',
    preferredLocation: 'Madhurawada, Visakhapatnam',
    budget: [8_000_000, 8_500_000],
    message: 'What is the possession status and is there a car park for two?',
    source: 'WEBSITE',
    status: 'NEW',
    priority: 'MEDIUM',
    followUpDay: null,
    notes: [],
    createdHoursAgo: 26,
  },
  {
    id: LEAD_IDS.bhavana,
    ref: 20,
    fullName: 'Bhavana Kota',
    email: 'bhavana.kota@gmail.com',
    phone: '+91 80740 19962',
    propertyId: null,
    interestedType: 'APARTMENT',
    preferredLocation: 'Kondapur / Gachibowli, Hyderabad',
    budget: [9_000_000, 11_000_000],
    message: 'Looking for a 3 BHK near Kondapur for a family of four. Budget around ₹1 Cr.',
    source: 'WEBSITE',
    status: 'NEW',
    priority: 'MEDIUM',
    followUpDay: null,
    notes: [],
    createdHoursAgo: 49,
  },
  {
    id: LEAD_IDS.raviTeja,
    ref: 21,
    fullName: 'Ravi Teja Pinnamaneni',
    email: 'raviteja@pinnamanenilabs.com',
    phone: '+91 98666 12087',
    propertyId: PROPERTY_IDS.coastalBusiness,
    interestedType: 'OFFICE_SPACE',
    preferredLocation: 'MVP Colony, Visakhapatnam',
    budget: null,
    message: 'Can the Coastal Business Centre floor be split? We need about 2,500 sq ft.',
    source: 'WEBSITE',
    status: 'NEW',
    priority: 'LOW',
    followUpDay: null,
    notes: [],
    createdHoursAgo: 70,
  },
  {
    id: LEAD_IDS.keerthi,
    ref: 22,
    fullName: 'Keerthi Mallela',
    email: 'keerthi.mallela@gmail.com',
    phone: '+91 79950 33146',
    propertyId: PROPERTY_IDS.gardenCottage,
    interestedType: 'INDEPENDENT_HOUSE',
    preferredLocation: 'Kakinada',
    budget: [7_000_000, 8_000_000],
    message: 'Walked into the office asking about independent houses in Sarpavaram.',
    source: 'MANUAL',
    status: 'NEW',
    priority: 'MEDIUM',
    followUpDay: 2,
    followUpTime: '11:00',
    notes: [],
    createdHoursAgo: 20,
  },
  {
    id: LEAD_IDS.srikanth,
    ref: 23,
    fullName: 'Srikanth Ponnada',
    email: 'srikanth.ponnada@gmail.com',
    phone: '+91 94943 70258',
    propertyId: PROPERTY_IDS.godavariBund,
    interestedType: 'VILLA',
    preferredLocation: 'Rajahmundry',
    budget: [13_000_000, 15_000_000],
    message: 'Interested in the villa near the Godavari bund.',
    source: 'WEBSITE',
    status: 'LOST',
    priority: 'LOW',
    followUpDay: null,
    notes: ['Owner paused the sale; buyer moved on to another project.'],
    createdDaysAgo: 140,
  },
  {
    id: LEAD_IDS.deepika,
    ref: 24,
    fullName: 'Deepika Varma',
    email: 'deepika.varma@gmail.com',
    phone: '+91 99496 58307',
    propertyId: PROPERTY_IDS.skyline,
    interestedType: 'PENTHOUSE',
    preferredLocation: 'Banjara Hills, Hyderabad',
    budget: [25_000_000, 30_000_000],
    message: 'Looking for a luxury apartment around ₹2.5–3 Cr in Banjara Hills.',
    source: 'MANUAL',
    status: 'LOST',
    priority: 'LOW',
    followUpDay: null,
    notes: ['Budget well below the asking price; shared alternatives, no response.'],
    createdDaysAgo: 35,
  },
];

const buildHistory = (
  now: Date,
  seed: LeadSeed,
  createdAt: string,
  notes: LeadNote[],
): LeadActivity[] => {
  const created = new Date(createdAt).getTime();
  const end =
    seed.convertedDay !== undefined
      ? new Date(at(now, seed.convertedDay, '13:00')).getTime()
      : now.getTime();
  const activities: LeadActivity[] = [
    {
      id: seedId('act'),
      type: 'CREATED',
      description:
        seed.source === 'WEBSITE'
          ? 'Inquiry received from the website contact form'
          : 'Lead added manually',
      createdAt,
    },
  ];

  const targetIndex =
    seed.status === 'CONVERTED'
      ? PIPELINE.length - 1
      : seed.status === 'LOST'
        ? 2
        : PIPELINE.indexOf(seed.status);
  const steps = Math.max(0, targetIndex);
  for (let step = 1; step <= steps; step += 1) {
    const time = new Date(created + ((end - created) * step) / (steps + 1)).toISOString();
    const previous = PIPELINE[step - 1] ?? 'NEW';
    const next = PIPELINE[step] ?? 'CONTACTED';
    if (next === 'CONTACTED') {
      activities.push({
        id: seedId('act'),
        type: 'CONTACTED',
        description: `Called ${seed.fullName.split(' ')[0] ?? ''} to discuss requirements`,
        createdAt: time,
      });
    }
    activities.push({
      id: seedId('act'),
      type: 'STATUS_CHANGED',
      description: `Status changed from ${STATUS_LABELS[previous]} to ${STATUS_LABELS[next]}`,
      createdAt: time,
    });
  }

  if (seed.status === 'LOST') {
    activities.push({
      id: seedId('act'),
      type: 'STATUS_CHANGED',
      description: 'Status changed from Interested to Lost',
      createdAt: new Date(end - 86_400_000 * 3).toISOString(),
    });
  }
  if (seed.status === 'CONVERTED') {
    activities.push({
      id: seedId('act'),
      type: 'CONVERTED',
      description: 'Converted to a customer when the sale was completed',
      createdAt: new Date(end).toISOString(),
    });
  }
  for (const note of notes) {
    activities.push({
      id: seedId('act'),
      type: 'NOTE_ADDED',
      description: `Note added: “${note.text}”`,
      createdAt: note.createdAt,
    });
  }
  if (seed.followUpDay !== null) {
    activities.push({
      id: seedId('act'),
      type: 'FOLLOW_UP_SCHEDULED',
      description: 'Follow-up scheduled',
      createdAt: new Date(
        Math.min(now.getTime() - 3_600_000, created + 3_600_000 * 5),
      ).toISOString(),
    });
  }

  return activities.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const buildLeads = (now: Date): Lead[] =>
  SEEDS.map((seed) => {
    const createdAt =
      seed.createdHoursAgo !== undefined
        ? hoursAgo(now, seed.createdHoursAgo)
        : at(now, -(seed.createdDaysAgo ?? 1), '09:40');
    const createdMs = new Date(createdAt).getTime();
    const notes: LeadNote[] = seed.notes.map((text, index) => ({
      id: seedId('note'),
      text,
      createdAt: new Date(createdMs + (index + 1) * 86_400_000 * 1.5).toISOString(),
    }));
    const activities = buildHistory(now, seed, createdAt, notes);
    const contacted = activities.find((activity) => activity.type === 'CONTACTED');

    return {
      id: seed.id,
      referenceId: `LD-${String(seed.ref).padStart(5, '0')}`,
      fullName: seed.fullName,
      email: seed.email,
      phone: seed.phone,
      whatsapp: seed.whatsapp ? seed.phone : null,
      propertyId: seed.propertyId,
      interestedType: seed.interestedType,
      preferredLocation: seed.preferredLocation,
      budgetMin: seed.budget?.[0] ?? null,
      budgetMax: seed.budget?.[1] ?? null,
      message: seed.message,
      source: seed.source,
      status: seed.status,
      priority: seed.priority,
      followUpAt:
        seed.followUpDay === null ? null : at(now, seed.followUpDay, seed.followUpTime ?? '11:00'),
      notes: [...notes].reverse(),
      activities,
      customerId: seed.customerId ?? null,
      createdAt,
      updatedAt: activities[0]?.createdAt ?? createdAt,
      lastContactedAt: contacted?.createdAt ?? null,
    };
  });

export const LEAD_SEED_COUNT = SEEDS.length;
