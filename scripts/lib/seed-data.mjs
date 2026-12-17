/** Doctors to seed. `portrait` describes the illustration drawn by doctor-portraits.mjs. */
export const DOCTOR_PASSWORD = 'Doctor@1234';
export const PATIENT_PASSWORD = 'Patient@1234';

export const DOCTORS = [
  {
    name: 'Ayesha Siddiqui',
    speciality: 'General Physician',
    degree: 'MBBS, FCPS (Medicine)',
    experience: 14,
    fees: 2500,
    address: { line1: 'Suite 4, Clifton Medical Centre', line2: 'Block 5, Clifton, Karachi' },
    about:
      'Dr. Siddiqui looks after adults with diabetes, high blood pressure and the everyday illnesses that never seem to pick a good week. She explains each result in plain language and prefers small, steady changes over long prescriptions. Patients often stay with her for years, and many now bring their parents too.',
    portrait: { hair: 'hijab', hairTone: 'teal', skin: 1, backdrop: 'sand' },
  },
  {
    name: 'Bilal Ahmed',
    speciality: 'General Physician',
    degree: 'MBBS, MRCGP (UK)',
    experience: 6,
    fees: 1500,
    address: { line1: '22-B Main Boulevard', line2: 'Gulberg III, Lahore' },
    about:
      'Dr. Ahmed trained in family medicine in Lahore and Leeds, and runs a practical, unhurried clinic. He sees fevers, infections, stomach trouble and routine check-ups, and is careful to prescribe antibiotics only when they will help. You will leave knowing what to watch for and when to come back.',
    portrait: { hair: 'short', hairTone: 'black', skin: 2, beard: 'trim', backdrop: 'teal' },
  },
  {
    name: 'Sana Mirza',
    speciality: 'Gynecologist',
    degree: 'MBBS, FCPS (Obs & Gynae)',
    experience: 18,
    fees: 4000,
    address: { line1: 'Level 2, Margalla Women’s Clinic', line2: 'F-8 Markaz, Islamabad' },
    about:
      'Dr. Mirza has cared for women through pregnancy, birth and menopause for eighteen years, with a particular interest in high-risk pregnancies. Her consultations are private and never rushed. She encourages questions, including the ones that feel awkward to ask.',
    portrait: { hair: 'bun', hairTone: 'brown', skin: 1, backdrop: 'tint' },
  },
  {
    name: 'Farah Qureshi',
    speciality: 'Gynecologist',
    degree: 'MBBS, MCPS, DGO',
    experience: 9,
    fees: 3000,
    address: { line1: '15 Officers Colony', line2: 'Bosan Road, Multan' },
    about:
      'Dr. Qureshi helps patients with irregular cycles, PCOS, fertility concerns and antenatal care. She combines up-to-date evidence with a gentle manner, and lays out every option with its pros and cons so that the decision stays with you.',
    portrait: { hair: 'hijab', hairTone: 'sand', skin: 2, glasses: true, backdrop: 'teal' },
  },
  {
    name: 'Hina Baig',
    speciality: 'Dermatologist',
    degree: 'MBBS, FCPS (Dermatology)',
    experience: 11,
    fees: 3500,
    address: { line1: 'Office 9, Dolmen Arcade', line2: 'Phase 6, DHA, Karachi' },
    about:
      'Dr. Baig treats acne, eczema, pigmentation and hair loss, with routines designed for Karachi’s heat and humidity. She is frank about what works, what is marketing and how long results take. Most of her treatment plans fit on a single page.',
    portrait: { hair: 'long', hairTone: 'black', skin: 2, backdrop: 'sand' },
  },
  {
    name: 'Usman Tariq',
    speciality: 'Dermatologist',
    degree: 'MBBS, Diploma in Dermatology (Cardiff)',
    experience: 5,
    fees: 2200,
    address: { line1: '41 Satellite Town', line2: 'Block D, Rawalpindi' },
    about:
      'Dr. Tariq focuses on skin allergies, fungal infections and early mole checks. He photographs and tracks changes over time, so small differences are not missed. His clinic is a good first stop if you have a rash you cannot explain.',
    portrait: { hair: 'side', hairTone: 'brown', skin: 1, backdrop: 'tint' },
  },
  {
    name: 'Maryam Iqbal',
    speciality: 'Pediatrician',
    degree: 'MBBS, FCPS (Paediatrics)',
    experience: 13,
    fees: 2800,
    address: { line1: 'Little Steps Clinic, 8-C Jail Road', line2: 'Lahore' },
    about:
      'Dr. Iqbal has spent thirteen years with newborns, toddlers and teenagers, and knows that worried parents need care as well. She covers vaccinations, growth checks, asthma and feeding problems. Children usually leave her room in a better mood than they arrived.',
    portrait: { hair: 'bob', hairTone: 'brown', skin: 1, glasses: true, backdrop: 'teal' },
  },
  {
    name: 'Hamza Sheikh',
    speciality: 'Pediatrician',
    degree: 'MBBS, MRCPCH (UK)',
    experience: 8,
    fees: 2400,
    address: { line1: '3rd Floor, City Care Building', line2: 'University Road, Peshawar' },
    about:
      'Dr. Sheikh treats childhood infections, allergies and nutrition problems, and has a special interest in sleep. He talks to the child first and the parents second, which tends to make examinations much easier. Follow-up plans are written down so the whole family can use them.',
    portrait: { hair: 'curly', hairTone: 'black', skin: 2, backdrop: 'sand' },
  },
  {
    name: 'Imran Chaudhry',
    speciality: 'Neurologist',
    degree: 'MBBS, FCPS (Neurology), FRCP',
    experience: 25,
    fees: 6000,
    address: { line1: 'Neuro Centre, 60 Shadman', line2: 'Lahore' },
    about:
      'Dr. Chaudhry is a senior neurologist with twenty-five years’ experience in epilepsy, stroke recovery and movement disorders. He takes a detailed history before ordering any scan, and coordinates closely with physiotherapists. Families value his calm, honest guidance on long-term conditions.',
    portrait: {
      hair: 'side',
      hairTone: 'grey',
      skin: 1,
      beard: 'moustache',
      glasses: true,
      backdrop: 'tint',
    },
  },
  {
    name: 'Nadia Rehman',
    speciality: 'Neurologist',
    degree: 'MBBS, FCPS (Neurology)',
    experience: 10,
    fees: 4500,
    address: { line1: 'Room 12, Blue Area Specialists', line2: 'Jinnah Avenue, Islamabad' },
    about:
      'Dr. Rehman runs a dedicated headache and migraine clinic, and also sees patients with dizziness, numbness and nerve pain. She works with a simple symptom diary to find triggers before reaching for stronger medicine. Expect clear next steps at the end of every visit.',
    portrait: { hair: 'hijab', hairTone: 'deep', skin: 2, backdrop: 'sand' },
  },
  {
    name: 'Kamran Malik',
    speciality: 'Gastroenterologist',
    degree: 'MBBS, FCPS (Gastroenterology)',
    experience: 16,
    fees: 4200,
    address: { line1: 'Digestive Health Clinic, 5 Susan Road', line2: 'Faisalabad' },
    available: false,
    about:
      'Dr. Malik treats reflux, ulcers, hepatitis and irritable bowel syndrome, and performs diagnostic endoscopy. He is known for diet advice that works with a normal Pakistani kitchen rather than against it. Complex cases are reviewed with a surgical colleague before any procedure.',
    portrait: { hair: 'bald', hairTone: 'black', skin: 2, beard: 'full', backdrop: 'teal' },
  },
  {
    name: 'Zainab Hussain',
    speciality: 'Gastroenterologist',
    degree: 'MBBS, MRCP (Gastroenterology)',
    experience: 2,
    fees: 1800,
    address: { line1: 'Unit 7, Gulshan Health Point', line2: 'Block 13, Gulshan-e-Iqbal, Karachi' },
    about:
      'Dr. Hussain recently joined practice after specialist training in Karachi. She sees patients with bloating, food intolerance, constipation and liver concerns, and leaves generous time for first visits. Her aim is to find the cause, not only quieten the symptom.',
    portrait: { hair: 'ponytail', hairTone: 'black', skin: 1, backdrop: 'tint' },
  },
];

export const PATIENTS = [
  {
    name: 'Ali Raza',
    email: 'patient1@medislot.test',
    phone: '03001234567',
    gender: 'male',
    dob: '1996-04-18',
    address: { line1: 'House 12, Street 4', line2: 'Gulshan-e-Iqbal, Karachi' },
  },
  {
    name: 'Mehwish Khan',
    email: 'patient2@medislot.test',
    phone: '03219876543',
    gender: 'female',
    dob: '1989-11-02',
    address: { line1: 'Flat 3-A, Al-Noor Apartments', line2: 'Johar Town, Lahore' },
  },
  {
    name: 'Saad Farooq',
    email: 'patient3@medislot.test',
    phone: '03335550142',
    gender: 'male',
    dob: '2001-07-25',
    address: { line1: '27 Park Road', line2: 'F-10/2, Islamabad' },
  },
];

/**
 * Appointments to seed. `patient` and `doctor` are indexes into the lists above; `day` is relative
 * to today and `made` is how many days ago it was booked. Together they cover every combination of
 * status, payment and cancelling role.
 */
export const APPOINTMENTS = [
  // Upcoming
  { patient: 0, doctor: 0, day: 1, time: '10:30', made: 0.1 },
  { patient: 0, doctor: 4, day: 3, time: '17:00', made: 1, paid: true },
  { patient: 1, doctor: 2, day: 2, time: '12:00', made: 0.4, paid: true },
  { patient: 1, doctor: 0, day: 4, time: '15:30', made: 0.2 },
  { patient: 2, doctor: 8, day: 5, time: '19:00', made: 0.6 },
  // Cancelled by each role, with and without payment
  { patient: 0, doctor: 6, day: 2, time: '11:00', made: 2, cancelledBy: 'patient' },
  { patient: 2, doctor: 4, day: 1, time: '14:00', made: 3, paid: true, cancelledBy: 'doctor' },
  { patient: 1, doctor: 9, day: -2, time: '16:30', made: 6, cancelledBy: 'admin' },
  // Completed, paid online or at the clinic
  { patient: 0, doctor: 1, day: -5, time: '10:00', made: 9, paid: true, completed: true },
  { patient: 1, doctor: 0, day: -3, time: '13:30', made: 8, paid: true, completed: true },
  { patient: 2, doctor: 0, day: -6, time: '18:00', made: 10, completed: true },
  { patient: 2, doctor: 11, day: -1, time: '20:30', made: 4, paid: true, completed: true },
];
