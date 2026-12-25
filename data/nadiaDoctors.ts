// Conflux AI — Source-Verified Doctors by Specialization (Nadia District, West Bengal)
// Checked 2026-12-25 strictly from official hospital/clinic websites.
// NO fabricated ratings, trust scores, fees, or scraped doctor portraits.
// Doctors practising at multiple hospitals are merged into a single entry with both chambers listed.

export interface DoctorChamber {
  hospital: string;
  city: 'kalyani' | 'ranaghat' | 'krishnanagar' | 'chakdaha' | 'santipur' | 'nabadwip';
  opdSchedule?: string;
  bookingPhone?: string;
  sourceName: string;
  sourceUrl: string;
}

export interface NadiaDoctor {
  id: string;
  name: string;
  initials: string;
  specialtySlug:
    | 'cardiology'
    | 'gynecology'
    | 'pediatrics'
    | 'orthopedics'
    | 'general-medicine'
    | 'neurology'
    | 'ent'
    | 'dermatology'
    | 'ophthalmology'
    | 'dental'
    | 'urology-or-surgery'
    | 'nephrology';
  specialtyName: string;
  specialtyNameBn: string;
  qualifications: string;
  designation: string;
  chambers: DoctorChamber[];
  verifiedOn: string;
}

export const DOCTOR_SPECIALTIES = [
  { slug: 'cardiology', en: 'Cardiology', bn: 'হৃদরোগ' },
  { slug: 'gynecology', en: 'Gynecology', bn: 'স্ত্রীরোগ ও প্রসূতি' },
  { slug: 'pediatrics', en: 'Pediatrics', bn: 'শিশু রোগ' },
  { slug: 'orthopedics', en: 'Orthopedics', bn: 'অস্থি ও সন্ধি' },
  { slug: 'general-medicine', en: 'General Medicine', bn: 'মেডিসিন ও ডায়াবেটিস' },
  { slug: 'neurology', en: 'Neurology', bn: 'স্নায়ুরোগ' },
  { slug: 'ent', en: 'ENT', bn: 'নাক কান গলা' },
  { slug: 'dermatology', en: 'Dermatology', bn: 'চর্মরোগ' },
  { slug: 'ophthalmology', en: 'Ophthalmology', bn: 'চক্ষু' },
  { slug: 'dental', en: 'Dental', bn: 'দন্ত চিকিৎসা' },
  { slug: 'urology-or-surgery', en: 'Urology / Surgery', bn: 'ইউরোলজি ও শল্য' },
  { slug: 'nephrology', en: 'Nephrology', bn: 'কিডনি রোগ' }
] as const;

export const NADIA_DOCTORS: NadiaDoctor[] = [
  // Cardiology
  {
    id: 'doc-koushik-paul',
    name: 'Dr. Koushik Paul',
    initials: 'KP',
    specialtySlug: 'cardiology',
    specialtyName: 'Cardiology',
    specialtyNameBn: 'হৃদরোগ বিশেষজ্ঞ',
    qualifications: 'MBBS, MD (Medicine), DM (Cardiology)',
    designation: 'Consultant Cardiologist',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        opdSchedule: 'Tuesday',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Official Profile',
        sourceUrl: 'https://mmnh.in/wdk-listing/dr-koushik-paul/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-rn-karmakar',
    name: 'Dr. R.N. Karmakar',
    initials: 'RK',
    specialtySlug: 'cardiology',
    specialtyName: 'Cardiology',
    specialtyNameBn: 'হৃদরোগ বিশেষজ্ঞ',
    qualifications: 'MBBS, MD, DM (Cardiology)',
    designation: 'Consultant Interventional Cardiologist',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-prajit-roy',
    name: 'Dr. Prajit Roy',
    initials: 'PR',
    specialtySlug: 'cardiology',
    specialtyName: 'Cardiology',
    specialtyNameBn: 'হৃদরোগ বিশেষজ্ঞ',
    qualifications: 'MBBS, PDCC (IGNU)',
    designation: 'Consultant Interventional Cardiologist',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow Cardiology Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/interventional-cardiology-in-kalyani/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-manish-saha',
    name: 'Dr. Manish Saha',
    initials: 'MS',
    specialtySlug: 'cardiology',
    specialtyName: 'Cardiology',
    specialtyNameBn: 'হৃদরোগ বিশেষজ্ঞ',
    qualifications: 'MD, DM',
    designation: 'Cardiologist; Visiting Consultant',
    chambers: [
      {
        hospital: 'Pratibha Nursing Home',
        city: 'ranaghat',
        bookingPhone: '+91 96415 80544',
        sourceName: 'Pratibha Doctors Directory',
        sourceUrl: 'https://pratibhanursinghome.com/doctor/'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // Gynecology
  {
    id: 'doc-debika-biswas',
    name: 'Dr. Debika Biswas',
    initials: 'DB',
    specialtySlug: 'gynecology',
    specialtyName: 'Gynecology',
    specialtyNameBn: 'স্ত্রীরোগ ও প্রসূতি বিশেষজ্ঞ',
    qualifications: 'MBBS, MD (Gynecology)',
    designation: 'Consultant Gynecologist',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        opdSchedule: 'Monday – Friday',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Official Profile',
        sourceUrl: 'https://mmnh.in/wdk-listing/dr-debika-biswas/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-dipankar-banerjee',
    name: 'Dr. Dipankar Banerjee',
    initials: 'DB',
    specialtySlug: 'gynecology',
    specialtyName: 'Gynecology',
    specialtyNameBn: 'স্ত্রীরোগ ও প্রসূতি বিশেষজ্ঞ',
    qualifications: 'MBBS, DCH, MD (G&O)',
    designation: 'Consultant Obstetrician & Gynecologist',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Official Profile',
        sourceUrl: 'https://mmnh.in/wdk-listing/dr-dipankar-banerjee/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-sajal-sharma',
    name: 'Dr. Sajal Sharma',
    initials: 'SS',
    specialtySlug: 'gynecology',
    specialtyName: 'Gynecology',
    specialtyNameBn: 'স্ত্রীরোগ ও প্রসূতি বিশেষজ্ঞ',
    qualifications: 'MBBS, MD (Gynae & Obs.)',
    designation: 'Consultant Obs. & Gynaecologist',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-ranita-roy-chowdhury',
    name: 'Dr. Ranita Roy Chowdhury',
    initials: 'RC',
    specialtySlug: 'gynecology',
    specialtyName: 'Gynecology',
    specialtyNameBn: 'স্ত্রীরোগ ও প্রসূতি বিশেষজ্ঞ',
    qualifications: 'MBBS, DGO, MS (G&O), FIAOG',
    designation: 'Consultant Obs. & Gynecologist',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-arijit-debnath',
    name: 'Dr. Arijit Debnath',
    initials: 'AD',
    specialtySlug: 'gynecology',
    specialtyName: 'Gynecology',
    specialtyNameBn: 'স্ত্রীরোগ ও প্রসূতি বিশেষজ্ঞ',
    qualifications: 'MBBS, DGO (KOL), DNB, OBG (DELHI)',
    designation: 'Visiting Consultant; Obstetrics & Gynaecology',
    chambers: [
      {
        hospital: 'Pratibha Nursing Home',
        city: 'ranaghat',
        bookingPhone: '+91 96415 80544',
        sourceName: 'Pratibha Official Profile',
        sourceUrl: 'https://pratibhanursinghome.com/doctor/arijit-debnath/'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // Pediatrics (merged Dr. Subhendu Samanta across MMNH & Rainbow)
  {
    id: 'doc-subhendu-samanta',
    name: 'Dr. Subhendu Samanta',
    initials: 'SS',
    specialtySlug: 'pediatrics',
    specialtyName: 'Pediatrics',
    specialtyNameBn: 'শিশু রোগ বিশেষজ্ঞ',
    qualifications: 'MBBS (Kol), MD (Pediatrics)',
    designation: 'Consultant Pediatrician',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        opdSchedule: 'Daily (Mon – Sun)',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Official Profile',
        sourceUrl: 'https://mmnh.in/wdk-listing/dr-subhendu-samanta/'
      },
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-anik-majumder',
    name: 'Dr. Anik Majumder',
    initials: 'AM',
    specialtySlug: 'pediatrics',
    specialtyName: 'Pediatrics',
    specialtyNameBn: 'শিশু রোগ বিশেষজ্ঞ',
    qualifications: 'MBBS, MD (Pediatric)',
    designation: 'Consultant Pediatrician',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Doctors Directory',
        sourceUrl: 'https://mmnh.in/meet-our-doctors/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-sonali-ghosh',
    name: 'Dr. Sonali Ghosh',
    initials: 'SG',
    specialtySlug: 'pediatrics',
    specialtyName: 'Pediatrics',
    specialtyNameBn: 'শিশু রোগ বিশেষজ্ঞ',
    qualifications: 'MD (Paediatrics), PGPN (Boston), ENS (Boston)',
    designation: 'Consultant Paediatrician & Neonatologist',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // Orthopedics
  {
    id: 'doc-biswajit-sarkar',
    name: 'Dr. Biswajit Sarkar',
    initials: 'BS',
    specialtySlug: 'orthopedics',
    specialtyName: 'Orthopedics',
    specialtyNameBn: 'অস্থি ও সন্ধি বিশেষজ্ঞ',
    qualifications: 'MBBS, D.Ortho',
    designation: 'Consultant Orthopedic Surgeon',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-sujay-kumar-das',
    name: 'Dr. Sujay Kumar Das',
    initials: 'SD',
    specialtySlug: 'orthopedics',
    specialtyName: 'Orthopedics',
    specialtyNameBn: 'অস্থি ও সন্ধি বিশেষজ্ঞ',
    qualifications: 'MBBS, MS (Ortho); Fellow in Traumatology (Boston Univ.)',
    designation: 'Arthroscopic, Arthroplasty & Trauma Surgeon',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-satyakinkar-dey',
    name: 'Dr. Satyakinkar Dey',
    initials: 'SD',
    specialtySlug: 'orthopedics',
    specialtyName: 'Orthopedics',
    specialtyNameBn: 'অস্থি ও সন্ধি বিশেষজ্ঞ',
    qualifications: 'MBBS, D.Ortho',
    designation: 'Consultant Orthopedic Surgeon',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Doctors Directory',
        sourceUrl: 'https://mmnh.in/meet-our-doctors/'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // General Medicine
  {
    id: 'doc-kp-haldar',
    name: 'Dr. K.P. Haldar',
    initials: 'KH',
    specialtySlug: 'general-medicine',
    specialtyName: 'General Medicine',
    specialtyNameBn: 'জেনারেল মেডিসিন বিশেষজ্ঞ',
    qualifications: 'MBBS (CAL), MD (Med), DFID (CMC Vellore); Diabetes Mgmt (PHFI)',
    designation: 'Consultant Physician; Director',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-prasanta-sharma',
    name: 'Dr. Prasanta Sharma',
    initials: 'PS',
    specialtySlug: 'general-medicine',
    specialtyName: 'General Medicine',
    specialtyNameBn: 'জেনারেল মেডিসিন বিশেষজ্ঞ',
    qualifications: 'MD (Medicine)',
    designation: 'Consultant Physician',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-dibyajyoti-karmakar',
    name: 'Dr. Dibyajyoti Karmakar',
    initials: 'DK',
    specialtySlug: 'general-medicine',
    specialtyName: 'General Medicine',
    specialtyNameBn: 'জেনারেল মেডিসিন বিশেষজ্ঞ',
    qualifications: 'MD (Medicine)',
    designation: 'Consultant Physician',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-tapas-datta',
    name: 'Dr. Tapas Datta',
    initials: 'TD',
    specialtySlug: 'general-medicine',
    specialtyName: 'General Medicine',
    specialtyNameBn: 'জেনারেল মেডিসিন বিশেষজ্ঞ',
    qualifications: 'MBBS, MD (General Medicine)',
    designation: 'General Physician',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Official Profile',
        sourceUrl: 'https://mmnh.in/wdk-listing/dr-tapas-datta/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-riya-saha',
    name: 'Dr. Riya Saha',
    initials: 'RS',
    specialtySlug: 'general-medicine',
    specialtyName: 'General Medicine',
    specialtyNameBn: 'জেনারেল মেডিসিন বিশেষজ্ঞ',
    qualifications: 'MBBS, MD (General Medicine)',
    designation: 'General Physician',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Doctors Directory',
        sourceUrl: 'https://mmnh.in/meet-our-doctors/'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // Neurology
  {
    id: 'doc-saikat-ghosh',
    name: 'Dr. Saikat Ghosh',
    initials: 'SG',
    specialtySlug: 'neurology',
    specialtyName: 'Neurology',
    specialtyNameBn: 'স্নায়ুরোগ বিশেষজ্ঞ',
    qualifications: 'MD (Med), DM (Neuro), MRCP SCE (Neuro-UK)',
    designation: 'Consultant Neurologist',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-bidhan-mondal',
    name: 'Dr. Bidhan Mondal',
    initials: 'BM',
    specialtySlug: 'neurology',
    specialtyName: 'Neurology',
    specialtyNameBn: 'স্নায়ুরোগ বিশেষজ্ঞ',
    qualifications: 'MBBS, MD, DM (Neurology)',
    designation: 'Consultant Neurologist',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        opdSchedule: 'Monday',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Doctors Directory',
        sourceUrl: 'https://mmnh.in/meet-our-doctors/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-argya-deb',
    name: 'Dr. Argya Deb',
    initials: 'AD',
    specialtySlug: 'neurology',
    specialtyName: 'Neurology',
    specialtyNameBn: 'স্নায়ুরোগ বিশেষজ্ঞ',
    qualifications: 'MBBS, DM (Neuro Medicine)',
    designation: 'Consultant Neurologist',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Doctors Directory',
        sourceUrl: 'https://mmnh.in/meet-our-doctors/'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // ENT
  {
    id: 'doc-somnath-patra',
    name: 'Dr. Somnath Patra',
    initials: 'SP',
    specialtySlug: 'ent',
    specialtyName: 'ENT',
    specialtyNameBn: 'নাক কান গলা বিশেষজ্ঞ',
    qualifications: 'MBBS, DGO, MS (ENT)',
    designation: 'Consultant ENT Specialist',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH ENT Page',
        sourceUrl: 'https://mmnh.in/departments-specialities/ent/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-indranil-pal',
    name: 'Dr. Indranil Pal',
    initials: 'IP',
    specialtySlug: 'ent',
    specialtyName: 'ENT',
    specialtyNameBn: 'নাক কান গলা বিশেষজ্ঞ',
    qualifications: 'MBBS, MS (ENT)',
    designation: 'Consultant ENT Specialist',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH ENT Page',
        sourceUrl: 'https://mmnh.in/departments-specialities/ent/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-avik-mondal',
    name: 'Dr. Avik Mondal',
    initials: 'AM',
    specialtySlug: 'ent',
    specialtyName: 'ENT',
    specialtyNameBn: 'নাক কান গলা বিশেষজ্ঞ',
    qualifications: 'MS (ENT)',
    designation: 'Consultant ENT Surgeon',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // Dermatology
  {
    id: 'doc-arpita-sen-mukherjee',
    name: 'Dr. Arpita Sen Mukherjee',
    initials: 'AM',
    specialtySlug: 'dermatology',
    specialtyName: 'Dermatology',
    specialtyNameBn: 'চর্মরোগ বিশেষজ্ঞ',
    qualifications: 'MBBS, MD (Dermatology)',
    designation: 'Consultant Dermatologist',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        opdSchedule: 'Saturday',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Official Profile',
        sourceUrl: 'https://mmnh.in/wdk-listing/dr-arpita-sen-mukherjee/'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // Ophthalmology
  {
    id: 'doc-pk-das',
    name: 'Dr. P K Das',
    initials: 'PD',
    specialtySlug: 'ophthalmology',
    specialtyName: 'Ophthalmology',
    specialtyNameBn: 'চক্ষু বিশেষজ্ঞ',
    qualifications: 'MBBS, MS (Eye)',
    designation: 'Eye Specialist',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Official Profile',
        sourceUrl: 'https://mmnh.in/wdk-listing/dr-p-k-das/'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // Dental
  {
    id: 'doc-subhrangshu-roy',
    name: 'Dr. Subhrangshu Roy',
    initials: 'SR',
    specialtySlug: 'dental',
    specialtyName: 'Dental',
    specialtyNameBn: 'দন্ত চিকিৎসক',
    qualifications: 'BDS',
    designation: 'General Dentist',
    chambers: [
      {
        hospital: 'Swadesh Medical Hall',
        city: 'kalyani',
        opdSchedule: '1st & 3rd Friday, 10:30 AM',
        bookingPhone: '8768875576',
        sourceName: 'Swadesh Directory',
        sourceUrl: 'https://swadeshmedical.com/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-shubhankar-mondal',
    name: 'Dr. Shubhankar Mondal',
    initials: 'SM',
    specialtySlug: 'dental',
    specialtyName: 'Dental',
    specialtyNameBn: 'দন্ত চিকিৎসক',
    qualifications: 'BDS',
    designation: 'General Dentist',
    chambers: [
      {
        hospital: 'Swadesh Medical Hall',
        city: 'kalyani',
        opdSchedule: 'Wed & Sun, 10:30 AM & 2:00 PM',
        bookingPhone: '8768875576',
        sourceName: 'Swadesh Directory',
        sourceUrl: 'https://swadeshmedical.com/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-arindam-halder',
    name: 'Dr. Arindam Halder',
    initials: 'AH',
    specialtySlug: 'dental',
    specialtyName: 'Dental',
    specialtyNameBn: 'দন্ত চিকিৎসক',
    qualifications: 'BDS',
    designation: 'General Dentist',
    chambers: [
      {
        hospital: 'Swadesh Medical Hall',
        city: 'kalyani',
        opdSchedule: 'Thu & Sat, 10:30 AM & 2:00 PM',
        bookingPhone: '8768875576',
        sourceName: 'Swadesh Directory',
        sourceUrl: 'https://swadeshmedical.com/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-aheli-banerjee',
    name: 'Dr. Aheli Banerjee',
    initials: 'AB',
    specialtySlug: 'dental',
    specialtyName: 'Dental',
    specialtyNameBn: 'শিশু দন্ত বিশেষজ্ঞ',
    qualifications: 'MDS',
    designation: 'Child Dental Specialist',
    chambers: [
      {
        hospital: 'Swadesh Medical Hall',
        city: 'kalyani',
        opdSchedule: 'Sunday, 10:00 AM – 2:00 PM',
        bookingPhone: '8768875576',
        sourceName: 'Swadesh Directory',
        sourceUrl: 'https://swadeshmedical.com/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-payel-kundu',
    name: 'Dr. Payel Kundu',
    initials: 'PK',
    specialtySlug: 'dental',
    specialtyName: 'Dental',
    specialtyNameBn: 'দন্ত চিকিৎসক',
    qualifications: 'BDS',
    designation: 'Dentist',
    chambers: [
      {
        hospital: 'Ranaghat Lions Trust Dental Clinic',
        city: 'ranaghat',
        opdSchedule: 'Wed & Thu, 11:00 AM',
        bookingPhone: '9748916169',
        sourceName: 'Ranaghat Lions Directory',
        sourceUrl: 'https://www.ranaghatlions.org/Diagnostic-Centre/dentalClinic'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-poulami-guha',
    name: 'Dr. Poulami Guha',
    initials: 'PG',
    specialtySlug: 'dental',
    specialtyName: 'Dental',
    specialtyNameBn: 'শিশু দন্ত বিশেষজ্ঞ',
    qualifications: 'BDS, MDS (Pedodontics)',
    designation: 'Dentist; Pedodontics',
    chambers: [
      {
        hospital: 'Ranaghat Lions Trust Dental Clinic',
        city: 'ranaghat',
        opdSchedule: 'Friday, 10:00 AM',
        bookingPhone: '6290009232',
        sourceName: 'Ranaghat Lions Directory',
        sourceUrl: 'https://www.ranaghatlions.org/Diagnostic-Centre/dentalClinic'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-a-dasgupta',
    name: 'Dr. A. Dasgupta',
    initials: 'AD',
    specialtySlug: 'dental',
    specialtyName: 'Dental',
    specialtyNameBn: 'দন্ত চিকিৎসক',
    qualifications: 'BDS (WBUHS, Kolkata)',
    designation: 'Dentist',
    chambers: [
      {
        hospital: 'Ranaghat Lions Trust Dental Clinic',
        city: 'ranaghat',
        opdSchedule: 'Thursday, 10:00 AM',
        bookingPhone: '9051622711',
        sourceName: 'Ranaghat Lions Directory',
        sourceUrl: 'https://www.ranaghatlions.org/Diagnostic-Centre/dentalClinic'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-sukanta-seal',
    name: 'Dr. Sukanta Seal',
    initials: 'SS',
    specialtySlug: 'dental',
    specialtyName: 'Dental',
    specialtyNameBn: 'দন্ত চিকিৎসক',
    qualifications: 'BDS, MDS',
    designation: 'Orthodontist',
    chambers: [
      {
        hospital: 'Ranaghat Lions Trust Dental Clinic',
        city: 'ranaghat',
        opdSchedule: 'Thursday, 9:30 AM',
        bookingPhone: '7980251702',
        sourceName: 'Ranaghat Lions Directory',
        sourceUrl: 'https://www.ranaghatlions.org/Diagnostic-Centre/dentalClinic'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // Urology / Surgery (merged Dr. Raju Mitra / Dr. Raju K. Mitra across Rainbow & MMNH)
  {
    id: 'doc-rajib-ranjan-kr',
    name: 'Dr. Rajib Ranjan Kr',
    initials: 'RK',
    specialtySlug: 'urology-or-surgery',
    specialtyName: 'Urology / Surgery',
    specialtyNameBn: 'ইউরোলজি ও শল্য চিকিৎসা বিশেষজ্ঞ',
    qualifications: 'MS, MCh (Urology)',
    designation: 'Consultant Urologist / Uro-Surgeon',
    chambers: [
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-raju-k-mitra',
    name: 'Dr. Raju K. Mitra',
    initials: 'RM',
    specialtySlug: 'urology-or-surgery',
    specialtyName: 'Urology / Surgery',
    specialtyNameBn: 'সাধারণ শল্য চিকিৎসক',
    qualifications: 'MBBS, MS (General & Laparoscopic Surgery)',
    designation: 'Consultant General & Laparoscopic Surgeon',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        opdSchedule: 'Daily (Mon – Sun)',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Official Profile',
        sourceUrl: 'https://mmnh.in/wdk-listing/dr-raju-k-mitra/'
      },
      {
        hospital: 'Rainbow Specialty Hospital',
        city: 'kalyani',
        bookingPhone: '8274007051',
        sourceName: 'Rainbow OPD Page',
        sourceUrl: 'https://www.rainbowcsh.com/our-department/out-patient-department/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-surajit-das',
    name: 'Dr. Surajit Das',
    initials: 'SD',
    specialtySlug: 'urology-or-surgery',
    specialtyName: 'Urology / Surgery',
    specialtyNameBn: 'মূত্ররোগ বিশেষজ্ঞ',
    qualifications: 'MBBS, MS, MCh (Urology)',
    designation: 'Consultant Urologist',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Doctors Directory',
        sourceUrl: 'https://mmnh.in/meet-our-doctors/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-debasish-das',
    name: 'Dr. Debasish Das',
    initials: 'DD',
    specialtySlug: 'urology-or-surgery',
    specialtyName: 'Urology / Surgery',
    specialtyNameBn: 'মূত্ররোগ বিশেষজ্ঞ',
    qualifications: 'MBBS, MS, MCh (Urology)',
    designation: 'Consultant Urologist',
    chambers: [
      {
        hospital: 'Majumder Millennium Nursing Home & RDC (MMNH)',
        city: 'kalyani',
        bookingPhone: '+91 81005 60994',
        sourceName: 'MMNH Doctors Directory',
        sourceUrl: 'https://mmnh.in/meet-our-doctors/'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // ── KRISHNANAGAR (Official Clinic Websites) ──
  {
    id: 'doc-utpal-chakraborty',
    name: 'Dr. Utpal Chakraborty',
    initials: 'UC',
    specialtySlug: 'dental',
    specialtyName: 'Dental',
    specialtyNameBn: 'দন্ত চিকিৎসক',
    qualifications: 'BDS (Dr. R. Ahmed Dental College)',
    designation: 'Senior Dental Surgeon',
    chambers: [
      {
        hospital: "Dr. Chakraborty's Dental Clinic",
        city: 'krishnanagar',
        opdSchedule: '10:00 AM – 7:00 PM (By appointment)',
        bookingPhone: '+91 99330 92055',
        sourceName: 'Official Clinic Website',
        sourceUrl: 'https://drchakrabortydentalclinic.com/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-swapan-kumar-biswas',
    name: 'Dr. Swapan Kumar Biswas',
    initials: 'SB',
    specialtySlug: 'dental',
    specialtyName: 'Dental',
    specialtyNameBn: 'দন্ত চিকিৎসক',
    qualifications: 'Dental Practitioner (confirm exact degrees directly)',
    designation: 'Dental Clinic & Lab',
    chambers: [
      {
        hospital: 'Maa Dental Care and Lab',
        city: 'krishnanagar',
        opdSchedule: 'Daily, 8:00 AM – 10:00 PM',
        bookingPhone: '+91 90540 32337',
        sourceName: 'Official Clinic Website',
        sourceUrl: 'https://maadentalcareandlab.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // ── NABADWIP & CHAKDAHA (Official Hospital Websites: nabadeepalok.in & chpnh.in) ──
  {
    id: 'doc-subhrangshu-paul',
    name: 'Dr. Subhrangshu Paul',
    initials: 'SP',
    specialtySlug: 'general-medicine',
    specialtyName: 'General Medicine',
    specialtyNameBn: 'জেনারেল মেডিসিন বিশেষজ্ঞ',
    qualifications: 'MBBS, FCCS',
    designation: 'General Physician',
    chambers: [
      {
        hospital: 'Nabadeepalok Nursing Home',
        city: 'nabadwip',
        bookingPhone: '9874931835',
        sourceName: 'Nabadeepalok Official Website',
        sourceUrl: 'https://nabadeepalok.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-pramatha-nath-dutta',
    name: 'Dr. Pramatha Nath Dutta',
    initials: 'PD',
    specialtySlug: 'urology-or-surgery',
    specialtyName: 'Urology / Surgery',
    specialtyNameBn: 'সাধারণ শল্য চিকিৎসক',
    qualifications: 'General Surgery (confirm degrees directly)',
    designation: 'Associate Professor; General Surgery',
    chambers: [
      {
        hospital: 'Nabadeepalok Nursing Home',
        city: 'nabadwip',
        bookingPhone: '9874931835',
        sourceName: 'Nabadeepalok Official Website',
        sourceUrl: 'https://nabadeepalok.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-sujan-kumar-mandal',
    name: 'Dr. Sujan Kumar Mandal',
    initials: 'SM',
    specialtySlug: 'urology-or-surgery',
    specialtyName: 'Urology / Surgery',
    specialtyNameBn: 'সাধারণ শল্য চিকিৎসক',
    qualifications: 'MBBS, MS',
    designation: 'General Surgeon',
    chambers: [
      {
        hospital: 'Nabadeepalok Nursing Home',
        city: 'nabadwip',
        bookingPhone: '9874931835',
        sourceName: 'Nabadeepalok Official Website',
        sourceUrl: 'https://nabadeepalok.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-bakul-chand-sk',
    name: 'Dr. Bakul Chand Sk',
    initials: 'BS',
    specialtySlug: 'urology-or-surgery',
    specialtyName: 'Urology / Surgery',
    specialtyNameBn: 'সাধারণ শল্য চিকিৎসক',
    qualifications: 'MBBS, MS',
    designation: 'General Surgeon',
    chambers: [
      {
        hospital: 'Nabadeepalok Nursing Home',
        city: 'nabadwip',
        bookingPhone: '9874931835',
        sourceName: 'Nabadeepalok Official Website',
        sourceUrl: 'https://nabadeepalok.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-palash-roy',
    name: 'Dr. Palash Roy',
    initials: 'PR',
    specialtySlug: 'gynecology',
    specialtyName: 'Gynecology',
    specialtyNameBn: 'স্ত্রীরোগ ও প্রসূতি বিশেষজ্ঞ',
    qualifications: 'MBBS, DGO',
    designation: 'Gynecologist & Surgeon',
    chambers: [
      {
        hospital: 'Nabadeepalok Nursing Home',
        city: 'nabadwip',
        bookingPhone: '9874931835',
        sourceName: 'Nabadeepalok Official Website',
        sourceUrl: 'https://nabadeepalok.in/'
      },
      {
        hospital: 'Charu Health Point Nursing Home',
        city: 'chakdaha',
        bookingPhone: '8101961544',
        sourceName: 'Charu Health Point Official Website',
        sourceUrl: 'https://chpnh.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-ramiz-islam',
    name: 'Dr. Ramiz Islam',
    initials: 'RI',
    specialtySlug: 'nephrology',
    specialtyName: 'Nephrology',
    specialtyNameBn: 'কিডনি রোগ বিশেষজ্ঞ',
    qualifications: 'Nephrologist (confirm exact degrees directly)',
    designation: 'Consultant Nephrologist; Asst. Professor',
    chambers: [
      {
        hospital: 'Nabadeepalok Nursing Home',
        city: 'nabadwip',
        bookingPhone: '9874931835',
        sourceName: 'Nabadeepalok Official Website',
        sourceUrl: 'https://nabadeepalok.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-d-kumar-purakait',
    name: 'Dr. D. Kumar Purakait',
    initials: 'DP',
    specialtySlug: 'gynecology',
    specialtyName: 'Gynecology',
    specialtyNameBn: 'স্ত্রীরোগ ও প্রসূতি বিশেষজ্ঞ',
    qualifications: 'MS',
    designation: 'Gynecologist',
    chambers: [
      {
        hospital: 'Nabadeepalok Nursing Home',
        city: 'nabadwip',
        bookingPhone: '9874931835',
        sourceName: 'Nabadeepalok Official Website',
        sourceUrl: 'https://nabadeepalok.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-sk-basarat-mahammad',
    name: 'Dr. Sk. Basarat Mahammad',
    initials: 'SM',
    specialtySlug: 'gynecology',
    specialtyName: 'Gynecology',
    specialtyNameBn: 'স্ত্রীরোগ ও প্রসূতি বিশেষজ্ঞ',
    qualifications: 'MBBS, MS',
    designation: 'Gynecologist',
    chambers: [
      {
        hospital: 'Nabadeepalok Nursing Home',
        city: 'nabadwip',
        bookingPhone: '9874931835',
        sourceName: 'Nabadeepalok Official Website',
        sourceUrl: 'https://nabadeepalok.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },

  // ── CHAKDAHA (Official Website: chpnh.in — Charu Health Point Nursing Home) ──
  {
    id: 'doc-avijit-mitra',
    name: 'Dr. Avijit Mitra',
    initials: 'AM',
    specialtySlug: 'urology-or-surgery',
    specialtyName: 'Urology / Surgery',
    specialtyNameBn: 'শিশু ও সাধারণ শল্য চিকিৎসক',
    qualifications: 'MBBS (Hons), DNB, M.Ch',
    designation: 'Pediatric Surgery & General Surgery',
    chambers: [
      {
        hospital: 'Charu Health Point Nursing Home',
        city: 'chakdaha',
        bookingPhone: '8101961544',
        sourceName: 'Charu Health Point Official Website',
        sourceUrl: 'https://chpnh.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-santi-kumar-sarkar',
    name: 'Dr. Santi Kumar Sarkar',
    initials: 'SS',
    specialtySlug: 'pediatrics',
    specialtyName: 'Pediatrics',
    specialtyNameBn: 'শিশু রোগ বিশেষজ্ঞ',
    qualifications: 'MBBS, MD (Paediatrics)',
    designation: 'Pediatrics & Neonatology',
    chambers: [
      {
        hospital: 'Charu Health Point Nursing Home',
        city: 'chakdaha',
        bookingPhone: '8101961544',
        sourceName: 'Charu Health Point Official Website',
        sourceUrl: 'https://chpnh.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-siddhartha-shankar-paul',
    name: 'Dr. Siddhartha Shankar Paul',
    initials: 'SP',
    specialtySlug: 'orthopedics',
    specialtyName: 'Orthopedics',
    specialtyNameBn: 'অস্থি ও সন্ধি বিশেষজ্ঞ',
    qualifications: 'MBBS, MS (Ortho)',
    designation: 'Orthopedic Surgeon',
    chambers: [
      {
        hospital: 'Charu Health Point Nursing Home',
        city: 'chakdaha',
        bookingPhone: '8101961544',
        sourceName: 'Charu Health Point Official Website',
        sourceUrl: 'https://chpnh.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-soumyajit-ghosh',
    name: 'Dr. Soumyajit Ghosh',
    initials: 'SG',
    specialtySlug: 'general-medicine',
    specialtyName: 'General Medicine',
    specialtyNameBn: 'জেনারেল মেডিসিন বিশেষজ্ঞ',
    qualifications: 'MBBS, MD (Medicine)',
    designation: 'General Physician',
    chambers: [
      {
        hospital: 'Charu Health Point Nursing Home',
        city: 'chakdaha',
        bookingPhone: '8101961544',
        sourceName: 'Charu Health Point Official Website',
        sourceUrl: 'https://chpnh.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-partho-ghosh',
    name: 'Dr. Partho Ghosh',
    initials: 'PG',
    specialtySlug: 'gynecology',
    specialtyName: 'Gynecology',
    specialtyNameBn: 'স্ত্রীরোগ ও প্রসূতি বিশেষজ্ঞ',
    qualifications: 'MS (Gyno)',
    designation: 'Gynecology Specialist',
    chambers: [
      {
        hospital: 'Charu Health Point Nursing Home',
        city: 'chakdaha',
        bookingPhone: '8101961544',
        sourceName: 'Charu Health Point Official Website',
        sourceUrl: 'https://chpnh.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  },
  {
    id: 'doc-aakash-nag',
    name: 'Dr. Aakash Nag',
    initials: 'AN',
    specialtySlug: 'general-medicine',
    specialtyName: 'General Medicine',
    specialtyNameBn: 'জেনারেল মেডিসিন বিশেষজ্ঞ',
    qualifications: 'MBBS, MCGP, CMU',
    designation: 'General Physician',
    chambers: [
      {
        hospital: 'Charu Health Point Nursing Home',
        city: 'chakdaha',
        bookingPhone: '8101961544',
        sourceName: 'Charu Health Point Official Website',
        sourceUrl: 'https://chpnh.in/'
      }
    ],
    verifiedOn: '2026-12-25'
  }
];
