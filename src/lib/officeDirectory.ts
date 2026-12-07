export interface PublicOfficeInfo {
  id: string;
  district: string;
  name: string;
  type: string;
  address: string;
  hours: string;
  mapsQuery: string;
}

export const SRI_LANKA_OFFICES: PublicOfficeInfo[] = [
  {
    id: "colombo-ds",
    district: "Colombo",
    name: "Colombo Divisional Secretariat",
    type: "Divisional Secretariat",
    address: "No. 35, Norris Canal Road, Colombo 10",
    hours: "Mon–Fri 8:30 AM – 4:15 PM (Public Days: Mon & Wed)",
    mapsQuery: "Colombo Divisional Secretariat Sri Lanka",
  },
  {
    id: "thimbirigasyaya-ds",
    district: "Colombo",
    name: "Thimbirigasyaya Divisional Secretariat",
    type: "Divisional Secretariat",
    address: "Elvitigala Mawatha, Narahenpita, Colombo 05",
    hours: "Mon–Fri 8:30 AM – 4:15 PM (Public Days: Mon & Wed)",
    mapsQuery: "Thimbirigasyaya Divisional Secretariat Colombo",
  },
  {
    id: "maharagama-ds",
    district: "Colombo",
    name: "Maharagama Divisional Secretariat",
    type: "Divisional Secretariat",
    address: "High Level Road, Maharagama",
    hours: "Mon–Fri 8:30 AM – 4:15 PM (Public Days: Mon & Wed)",
    mapsQuery: "Maharagama Divisional Secretariat",
  },
  {
    id: "gampaha-ds",
    district: "Gampaha",
    name: "Gampaha Divisional Secretariat",
    type: "Divisional Secretariat",
    address: "Kandy Road, Gampaha",
    hours: "Mon–Fri 8:30 AM – 4:15 PM (Public Days: Mon & Wed)",
    mapsQuery: "Gampaha Divisional Secretariat",
  },
  {
    id: "kandy-ds",
    district: "Kandy",
    name: "Kandy Four Gravets & Gangawata Korale DS",
    type: "Divisional Secretariat",
    address: "Yatinuwara Veediya, Kandy",
    hours: "Mon–Fri 8:30 AM – 4:15 PM (Public Days: Mon & Wed)",
    mapsQuery: "Kandy Divisional Secretariat Sri Lanka",
  },
  {
    id: "galle-ds",
    district: "Galle",
    name: "Galle Four Gravets Divisional Secretariat",
    type: "Divisional Secretariat",
    address: "Wakwella Road, Galle",
    hours: "Mon–Fri 8:30 AM – 4:15 PM (Public Days: Mon & Wed)",
    mapsQuery: "Galle Four Gravets Divisional Secretariat",
  },
  {
    id: "jaffna-ds",
    district: "Jaffna",
    name: "Nallur / Jaffna Divisional Secretariat",
    type: "Divisional Secretariat",
    address: "Point Pedro Road, Jaffna",
    hours: "Mon–Fri 8:30 AM – 4:15 PM (Public Days: Mon & Wed)",
    mapsQuery: "Jaffna Divisional Secretariat Sri Lanka",
  },
  {
    id: "kurunegala-ds",
    district: "Kurunegala",
    name: "Kurunegala Divisional Secretariat",
    type: "Divisional Secretariat",
    address: "Dambulla Road, Kurunegala",
    hours: "Mon–Fri 8:30 AM – 4:15 PM (Public Days: Mon & Wed)",
    mapsQuery: "Kurunegala Divisional Secretariat",
  },
  {
    id: "matara-ds",
    district: "Matara",
    name: "Matara Four Gravets Divisional Secretariat",
    type: "Divisional Secretariat",
    address: "Station Road, Matara",
    hours: "Mon–Fri 8:30 AM – 4:15 PM (Public Days: Mon & Wed)",
    mapsQuery: "Matara Divisional Secretariat",
  },
  {
    id: "batticaloa-ds",
    district: "Batticaloa",
    name: "Manmunai North Divisional Secretariat",
    type: "Divisional Secretariat",
    address: "Kachcheri Road, Batticaloa",
    hours: "Mon–Fri 8:30 AM – 4:15 PM (Public Days: Mon & Wed)",
    mapsQuery: "Manmunai North Divisional Secretariat Batticaloa",
  },
];

export const DISTRICTS = Array.from(
  new Set(SRI_LANKA_OFFICES.map((o) => o.district))
);
