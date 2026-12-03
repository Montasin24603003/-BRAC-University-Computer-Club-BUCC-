export type RiverSystem = 'Brahmaputra–Jamuna' | 'Ganges–Padma' | 'Meghna' | 'Northeast' | 'Southwest' | 'Southeast' | 'North';

export interface RiverInfo {
  id: string;
  name: string;
  bnName: string;
  system: RiverSystem;
  color: string;
  lengthKmInBd: number;
  path: [number, number][];
  districts: string[];
  agriRole: string;
  hazard: string;
}

export interface RiverStation {
  id: string;
  name: string;
  riverId: string;
  riverName: string;
  lat: number;
  lng: number;
  /** Indicative model discharge thresholds (m³/s) */
  warningFlow: number;
  dangerFlow: number;
}

export interface WaterwayRoute {
  id: string;
  name: string;
  type: 'Passenger Launch' | 'Ferry Crossing' | 'Cargo Route';
  path: [number, number][];
  distanceKm: number;
  note: string;
}

export const RIVERS: RiverInfo[] = [
  {
    id: 'jamuna',
    name: 'Brahmaputra–Jamuna',
    bnName: 'ব্রহ্মপুত্র–যমুনা',
    system: 'Brahmaputra–Jamuna',
    color: '#0369a1',
    lengthKmInBd: 276,
    path: [
      [26.0, 89.8], [25.75, 89.7], [25.46, 89.68], [25.2, 89.65], [25.04, 89.6],
      [24.8, 89.68], [24.55, 89.72], [24.35, 89.72], [24.1, 89.74], [23.85, 89.73], [23.8, 89.72],
    ],
    districts: ['Kurigram', 'Gaibandha', 'Jamalpur', 'Bogura', 'Sirajganj', 'Tangail', 'Manikganj'],
    agriRole: 'Char lands grow maize, chilli, groundnut and jute; monsoon silt renews floodplain fertility.',
    hazard: 'Monsoon flooding and severe bank erosion of char and riverbank villages.',
  },
  {
    id: 'padma',
    name: 'Ganges–Padma',
    bnName: 'গঙ্গা–পদ্মা',
    system: 'Ganges–Padma',
    color: '#1d4ed8',
    lengthKmInBd: 366,
    path: [
      [24.6, 88.05], [24.42, 88.4], [24.35, 88.6], [24.2, 88.85], [24.07, 89.03],
      [23.95, 89.25], [23.85, 89.55], [23.78, 89.75], [23.6, 90.05], [23.45, 90.25],
      [23.33, 90.36], [23.2, 90.5], [23.13, 90.58],
    ],
    districts: ['Chapainawabganj', 'Rajshahi', 'Kushtia', 'Pabna', 'Rajbari', 'Faridpur', 'Munshiganj', 'Shariatpur'],
    agriRole: 'Feeds the Ganges-Kobadak irrigation project; supports wheat, pulses, sugarcane and Boro rice.',
    hazard: 'Dry-season low flow causes salinity intrusion downstream; monsoon erosion at Padma char belts.',
  },
  {
    id: 'meghna',
    name: 'Meghna',
    bnName: 'মেঘনা',
    system: 'Meghna',
    color: '#0f766e',
    lengthKmInBd: 264,
    path: [
      [24.55, 91.25], [24.3, 91.05], [24.05, 90.98], [23.8, 90.8], [23.55, 90.65],
      [23.23, 90.6], [23.13, 90.58], [22.9, 90.65], [22.6, 90.75], [22.3, 90.85], [22.0, 91.0],
    ],
    districts: ['Kishoreganj', 'Brahmanbaria', 'Narsingdi', 'Chandpur', 'Lakshmipur', 'Bhola'],
    agriRole: 'Lower Meghna estuary supports Aman rice, soybean and hilsa fisheries.',
    hazard: 'Tidal surge, cyclone exposure and estuarine erosion around Bhola and Chandpur.',
  },
  {
    id: 'teesta',
    name: 'Teesta',
    bnName: 'তিস্তা',
    system: 'North',
    color: '#0891b2',
    lengthKmInBd: 115,
    path: [[26.25, 88.95], [26.08, 89.05], [25.9, 89.25], [25.78, 89.42], [25.6, 89.6], [25.5, 89.67]],
    districts: ['Nilphamari', 'Lalmonirhat', 'Rangpur', 'Kurigram', 'Gaibandha'],
    agriRole: 'Teesta Barrage irrigation serves Boro rice, potato and maize across greater Rangpur.',
    hazard: 'Flash floods during upstream releases; very low flow in the dry season.',
  },
  {
    id: 'surma',
    name: 'Surma',
    bnName: 'সুরমা',
    system: 'Northeast',
    color: '#2563eb',
    lengthKmInBd: 249,
    path: [[24.88, 92.35], [24.9, 92.1], [24.89, 91.87], [24.95, 91.6], [25.05, 91.4], [24.85, 91.25], [24.55, 91.25]],
    districts: ['Sylhet', 'Sunamganj', 'Netrokona'],
    agriRole: 'Feeds haor wetlands where single-crop Boro rice is the main livelihood.',
    hazard: 'Pre-monsoon flash floods (April–May) can wipe out haor Boro before harvest.',
  },
  {
    id: 'kushiyara',
    name: 'Kushiyara',
    bnName: 'কুশিয়ারা',
    system: 'Northeast',
    color: '#4f46e5',
    lengthKmInBd: 161,
    path: [[24.88, 92.35], [24.85, 92.15], [24.7, 91.85], [24.55, 91.55], [24.5, 91.3], [24.55, 91.25]],
    districts: ['Sylhet', 'Moulvibazar', 'Habiganj'],
    agriRole: 'Irrigates Boro paddy and tea-estate valleys in Moulvibazar and Habiganj.',
    hazard: 'Flash floods and embankment breaches during heavy upstream rain.',
  },
  {
    id: 'old-brahmaputra',
    name: 'Old Brahmaputra',
    bnName: 'পুরাতন ব্রহ্মপুত্র',
    system: 'Brahmaputra–Jamuna',
    color: '#0284c7',
    lengthKmInBd: 240,
    path: [[25.1, 89.8], [24.95, 90.1], [24.75, 90.41], [24.45, 90.7], [24.1, 90.9], [24.05, 90.98]],
    districts: ['Jamalpur', 'Mymensingh', 'Kishoreganj'],
    agriRole: 'Supports rice–fish farming and winter vegetables on the Old Brahmaputra floodplain.',
    hazard: 'Siltation and reduced dry-season flow limit surface irrigation.',
  },
  {
    id: 'gorai',
    name: 'Gorai–Madhumati',
    bnName: 'গড়াই–মধুমতি',
    system: 'Southwest',
    color: '#7c3aed',
    lengthKmInBd: 300,
    path: [[23.9, 89.15], [23.7, 89.35], [23.53, 89.55], [23.2, 89.75], [22.9, 89.85], [22.5, 89.95], [22.1, 89.95]],
    districts: ['Kushtia', 'Magura', 'Narail', 'Gopalganj', 'Bagerhat'],
    agriRole: 'Main freshwater supply to the southwest, pushing back salinity for coastal farming.',
    hazard: 'Dry-season siltation increases salinity in Khulna and Bagerhat.',
  },
  {
    id: 'rupsha',
    name: 'Rupsha–Pasur',
    bnName: 'রূপসা–পশুর',
    system: 'Southwest',
    color: '#9333ea',
    lengthKmInBd: 142,
    path: [[22.85, 89.58], [22.6, 89.6], [22.3, 89.62], [21.95, 89.6]],
    districts: ['Khulna', 'Bagerhat'],
    agriRole: 'Tidal river feeding shrimp ghers, saline-tolerant rice and dyke vegetables.',
    hazard: 'Tidal surge and high salinity, especially from March to May.',
  },
  {
    id: 'buriganga',
    name: 'Buriganga–Dhaleshwari',
    bnName: 'বুড়িগঙ্গা–ধলেশ্বরী',
    system: 'Ganges–Padma',
    color: '#64748b',
    lengthKmInBd: 160,
    path: [[23.85, 90.3], [23.72, 90.38], [23.62, 90.48], [23.55, 90.55]],
    districts: ['Dhaka', 'Narayanganj', 'Munshiganj'],
    agriRole: 'Peri-urban vegetable belts around Keraniganj and Munshiganj potato areas.',
    hazard: 'Water pollution affects irrigation water quality; urban flooding.',
  },
  {
    id: 'karnaphuli',
    name: 'Karnaphuli',
    bnName: 'কর্ণফুলী',
    system: 'Southeast',
    color: '#be123c',
    lengthKmInBd: 161,
    path: [[22.75, 92.25], [22.55, 92.07], [22.4, 91.9], [22.3, 91.8], [22.22, 91.82]],
    districts: ['Rangamati', 'Chattogram'],
    agriRole: 'Kaptai reservoir irrigation, hill fruit gardens and coastal plain rice.',
    hazard: 'Hill flash floods, landslides and cyclone storm surge at the mouth.',
  },
];

export const RIVER_STATIONS: RiverStation[] = [
  { id: 'chilmari', name: 'Chilmari', riverId: 'jamuna', riverName: 'Brahmaputra', lat: 25.46, lng: 89.68, warningFlow: 45000, dangerFlow: 60000 },
  { id: 'bahadurabad', name: 'Bahadurabad', riverId: 'jamuna', riverName: 'Jamuna', lat: 25.04, lng: 89.6, warningFlow: 45000, dangerFlow: 60000 },
  { id: 'sirajganj', name: 'Sirajganj', riverId: 'jamuna', riverName: 'Jamuna', lat: 24.35, lng: 89.72, warningFlow: 47000, dangerFlow: 62000 },
  { id: 'aricha', name: 'Aricha', riverId: 'jamuna', riverName: 'Jamuna', lat: 23.8, lng: 89.72, warningFlow: 75000, dangerFlow: 95000 },
  { id: 'hardinge', name: 'Hardinge Bridge', riverId: 'padma', riverName: 'Ganges', lat: 23.97, lng: 89.08, warningFlow: 40000, dangerFlow: 52000 },
  { id: 'goalundo', name: 'Goalundo', riverId: 'padma', riverName: 'Padma', lat: 23.73, lng: 89.8, warningFlow: 75000, dangerFlow: 95000 },
  { id: 'mawa', name: 'Mawa', riverId: 'padma', riverName: 'Padma', lat: 23.33, lng: 90.36, warningFlow: 80000, dangerFlow: 100000 },
  { id: 'bhairab', name: 'Bhairab Bazar', riverId: 'meghna', riverName: 'Upper Meghna', lat: 23.95, lng: 90.88, warningFlow: 9000, dangerFlow: 12000 },
  { id: 'chandpur', name: 'Chandpur', riverId: 'meghna', riverName: 'Lower Meghna', lat: 23.13, lng: 90.55, warningFlow: 110000, dangerFlow: 140000 },
  { id: 'bhola', name: 'Bhola', riverId: 'meghna', riverName: 'Meghna Estuary', lat: 22.6, lng: 90.75, warningFlow: 110000, dangerFlow: 140000 },
  { id: 'dalia', name: 'Dalia', riverId: 'teesta', riverName: 'Teesta', lat: 26.08, lng: 89.05, warningFlow: 3500, dangerFlow: 5000 },
  { id: 'kaunia', name: 'Kaunia', riverId: 'teesta', riverName: 'Teesta', lat: 25.68, lng: 89.47, warningFlow: 3500, dangerFlow: 5000 },
  { id: 'sylhet', name: 'Sylhet', riverId: 'surma', riverName: 'Surma', lat: 24.79, lng: 91.97, warningFlow: 2500, dangerFlow: 3500 },
  { id: 'sheola', name: 'Sheola', riverId: 'kushiyara', riverName: 'Kushiyara', lat: 24.89, lng: 92.08, warningFlow: 2500, dangerFlow: 3500 },
  { id: 'mymensingh', name: 'Mymensingh', riverId: 'old-brahmaputra', riverName: 'Old Brahmaputra', lat: 24.65, lng: 90.41, warningFlow: 1200, dangerFlow: 1800 },
  { id: 'kamarkhali', name: 'Kamarkhali', riverId: 'gorai', riverName: 'Gorai', lat: 23.43, lng: 89.45, warningFlow: 3500, dangerFlow: 5000 },
  { id: 'munshiganj', name: 'Munshiganj', riverId: 'buriganga', riverName: 'Dhaleshwari', lat: 23.6, lng: 90.5, warningFlow: 9000, dangerFlow: 12000 },
  { id: 'rangamati', name: 'Rangamati', riverId: 'karnaphuli', riverName: 'Karnaphuli', lat: 22.55, lng: 92.07, warningFlow: 2500, dangerFlow: 3800 },
];

export const WATERWAYS: WaterwayRoute[] = [
  {
    id: 'dhaka-barishal',
    name: 'Dhaka (Sadarghat) – Barishal',
    type: 'Passenger Launch',
    path: [[23.705, 90.41], [23.6, 90.5], [23.45, 90.55], [23.2, 90.6], [22.95, 90.5], [22.7, 90.37]],
    distanceKm: 170,
    note: 'Overnight launch route; main channel for southern farm produce to Dhaka.',
  },
  {
    id: 'dhaka-chandpur',
    name: 'Dhaka – Chandpur',
    type: 'Passenger Launch',
    path: [[23.705, 90.41], [23.6, 90.5], [23.45, 90.57], [23.23, 90.65]],
    distanceKm: 75,
    note: 'Busy day route carrying passengers, hilsa and vegetables.',
  },
  {
    id: 'dhaka-bhola',
    name: 'Dhaka – Bhola',
    type: 'Passenger Launch',
    path: [[23.705, 90.41], [23.6, 90.5], [23.2, 90.6], [22.9, 90.65], [22.69, 90.65]],
    distanceKm: 190,
    note: 'Links the Bhola island district with the capital.',
  },
  {
    id: 'paturia-daulatdia',
    name: 'Paturia – Daulatdia',
    type: 'Ferry Crossing',
    path: [[23.83, 89.83], [23.77, 89.77]],
    distanceKm: 8,
    note: 'Key ferry crossing for trucks moving crops from the southwest.',
  },
  {
    id: 'aricha-kazirhat',
    name: 'Aricha – Kazirhat',
    type: 'Ferry Crossing',
    path: [[23.88, 89.77], [23.95, 89.65]],
    distanceKm: 12,
    note: 'Jamuna crossing linking Manikganj and Pabna.',
  },
  {
    id: 'khulna-mongla',
    name: 'Khulna – Mongla Port',
    type: 'Cargo Route',
    path: [[22.82, 89.58], [22.65, 89.6], [22.48, 89.6]],
    distanceKm: 45,
    note: 'Fertilizer and grain cargo route via the Pasur river.',
  },
  {
    id: 'ctg-ashuganj',
    name: 'Chattogram – Ashuganj',
    type: 'Cargo Route',
    path: [[22.27, 91.8], [22.45, 91.3], [22.8, 90.95], [23.2, 90.65], [23.6, 90.75], [24.03, 91.0]],
    distanceKm: 330,
    note: 'Inland container and fertilizer route up the Meghna to Ashuganj.',
  },
];
