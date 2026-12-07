import { isValidSriLankanNic } from "./nic";
import { SupportedLang, WORKFLOWS, WorkflowId } from "./workflows";

export interface CivicGuidance {
  officeToVisit: Record<SupportedLang, string>;
  publicDaysTip: Record<SupportedLang, string>;
  estimatedTurnaround: Record<SupportedLang, string>;
  officialFee: Record<SupportedLang, string>;
  helpline: string;
}

export const CIVIC_KNOWLEDGE: Record<WorkflowId, CivicGuidance> = {
  residence_character: {
    officeToVisit: {
      en: "Relevant Divisional Secretariat or Local Public Office",
      si: "අදාළ ප්‍රාදේශීය ලේකම් කාර්යාලය හෝ ප්‍රාදේශීය රාජ්‍ය කාර්යාලය",
      ta: "தொடர்புடைய பிரதேச செயலகம் அல்லது உள்ளூர் அரச அலுவலகம்",
    },
    publicDaysTip: {
      en: "Public service counters typically operate Mon–Fri mornings (8:30 AM – 12:30 PM); Mondays & Wednesdays are primary public days.",
      si: "මහජන සේවා කවුළු සාමාන්‍යයෙන් සඳුදා–සිකුරාදා පෙ.ව. 8:30 – 12:30 විවෘතව පවතී (සඳුදා සහ බදාදා ප්‍රධාන මහජන දින වේ).",
      ta: "பொது சேவை கவுண்டர்கள் திங்கள்–வெள்ளி காலை 8:30 – 12:30 திறந்திருக்கும் (திங்கள் மற்றும் புதன் முக்கிய பொது நாட்கள்).",
    },
    estimatedTurnaround: {
      en: "Same day to 3 working days",
      si: "එදිනම හෝ වැඩ කරන දින 1–3ක් ඇතුළත",
      ta: "அதே நாள் அல்லது 1–3 வேலை நாட்களுக்குள்",
    },
    officialFee: {
      en: "Free (Rs. 0) for standard verification letters",
      si: "නොමිලේ (රු. 0) — සාමාන්‍ය සහතික සඳහා",
      ta: "இலவசம் (ரூ. 0) — சாதாரண சான்றிதழ்களுக்கு",
    },
    helpline: "1919 (Government Information Center)",
  },
  samurdhi_welfare: {
    officeToVisit: {
      en: "Divisional Secretariat (Welfare Unit) / Welfare Benefits Office",
      si: "ප්‍රාදේශීය ලේකම් කාර්යාලය (සුබසාධන අංශය)",
      ta: "பிரதேச செயலகம் (நலன்புரிப் பிரிவு)",
    },
    publicDaysTip: {
      en: "Divisional Secretariats hold primary public service days on Mondays & Wednesdays.",
      si: "ප්‍රාදේශීය ලේකම් කාර්යාලවල මහජන දින සාමාන්‍යයෙන් සඳුදා සහ බදාදා පැවැත්වේ.",
      ta: "பிரதேச செயலகப் பொது சேவை நாட்கள் திங்கள் மற்றும் புதன்கிழமைகளில் நடைபெறும்.",
    },
    estimatedTurnaround: {
      en: "7–14 working days for review",
      si: "සමාලෝචනය සඳහා වැඩ කරන දින 7–14ක්",
      ta: "மதிப்பாய்வுக்கு 7–14 வேலை நாட்கள்",
    },
    officialFee: {
      en: "Free (Rs. 0)",
      si: "නොමිලේ (රු. 0)",
      ta: "இலவசம் (ரூ. 0)",
    },
    helpline: "1919 / Welfare Benefits Board",
  },
  ds_land_permit: {
    officeToVisit: {
      en: "Divisional Secretariat / Municipal or Urban Council (Land & Permit Branch)",
      si: "ප්‍රාදේශීය ලේකම් කාර්යාලය හෝ නගර/ප්‍රාදේශීය සභාව (ඉඩම් / අවසරපත් අංශය)",
      ta: "பிரதேச செயலகம் / மாநகர அல்லது நகர சபை (காணி / அனுமதிப் பிரிவு)",
    },
    publicDaysTip: {
      en: "Divisional Secretariats typically hold public service days on Mondays & Wednesdays.",
      si: "ප්‍රාදේශීය ලේකම් කාර්යාලවල මහජන දින සාමාන්‍යයෙන් සඳුදා සහ බදාදා පැවැත්වේ.",
      ta: "பிரதேச செயலகப் பொது சேவை நாட்கள் பொதுவாக திங்கள் மற்றும் புதன்கிழமைகளில் நடைபெறும்.",
    },
    estimatedTurnaround: {
      en: "5–14 working days (site inspection may be scheduled)",
      si: "වැඩ කරන දින 5–14ක් (ස්ථාන පරීක්ෂාවක් සිදු විය හැක)",
      ta: "5–14 வேலை நாட்கள் (கள ஆய்வு நடைபெறலாம்)",
    },
    officialFee: {
      en: "Standard stamp/permit fee applies at DS counter",
      si: "අදාළ රජයේ මුද්දර/අවසර ගාස්තු කවුන්ටරයෙන් විමසන්න",
      ta: "உரிய அரச கட்டணம்/முத்திரைக் கட்டணம் பொருந்தும்",
    },
    helpline: "1919 (Government Information Center)",
  },
  custom_public_office: {
    officeToVisit: {
      en: "The specific Ministry, Department, or Municipal/Urban Council",
      si: "අදාළ අමාත්‍යාංශය, දෙපාර්තමේන්තුව හෝ නගර/ප්‍රාදේශීය සභාව",
      ta: "குறிப்பிட்ட அமைச்சு, திணைக்களம் அல்லது மாநகர/நகர சபை",
    },
    publicDaysTip: {
      en: "Most government departments accept public submissions Mon–Fri 8:30 AM – 3:30 PM.",
      si: "බොහෝ රාජ්‍ය ආයතන සඳුදා–සිකුරාදා පෙ.ව. 8:30 – ප.ව. 3:30 අතර මහජන ඉල්ලීම් භාර ගනී.",
      ta: "பெரும்பாலான அரச திணைக்களங்கள் திங்கள்–வெள்ளி காலை 8:30 – மாலை 3:30 வரை திறந்திருக்கும்.",
    },
    estimatedTurnaround: {
      en: "3–14 working days depending on department",
      si: "ආයතනය අනුව වැඩ කරන දින 3–14ක්",
      ta: "திணைக்களத்தைப் பொறுத்து 3–14 வேலை நாட்கள்",
    },
    officialFee: {
      en: "Varies by service (confirm at counter)",
      si: "සේවාව අනුව වෙනස් වේ (කවුන්ටරයෙන් විමසන්න)",
      ta: "சேவைக்கு ஏற்ப மாறுபடும் (கவுண்டரில் சரிபார்க்கவும்)",
    },
    helpline: "1919 (Government Information Center)",
  },
  notice_explainer: {
    officeToVisit: {
      en: "Office named on your notice",
      si: "නිවේදනයේ සඳහන් කාර්යාලය",
      ta: "அறிவித்தலில் குறிப்பிடப்பட்டுள்ள அலுவலகம்",
    },
    publicDaysTip: {
      en: "Arrive before 11:00 AM with the original notice and your NIC.",
      si: "මුල් නිවේදනය සහ හැඳුනුම්පත සමඟ පෙ.ව. 11:00ට පෙර පැමිණෙන්න.",
      ta: "அசல் அறிவித்தல் மற்றும் NIC உடன் காலை 11:00 மணிக்கு முன் செல்லவும்.",
    },
    estimatedTurnaround: {
      en: "Depends on notice type",
      si: "නිවේදන වර්ගය මත රඳා පවතී",
      ta: "அறிவித்தல் வகையைப் பொறுத்தது",
    },
    officialFee: {
      en: "Check notice details",
      si: "නිවේදනයේ විස්තර පරීක්ෂා කරන්න",
      ta: "அறிவித்தல் விவரங்களைச் சரிபார்க்கவும்",
    },
    helpline: "1919 (Government Information Center)",
  },
};

export function computeReadinessScore(
  workflowId: WorkflowId,
  fields: Record<string, string>,
  hasCrossCheckMatch?: boolean
): { score: number; label: string } {
  const wf = WORKFLOWS[workflowId];
  if (!wf || wf.fields.length === 0) {
    return { score: 85, label: "Ready" };
  }

  const filled = wf.fields.filter((f) => Boolean(fields[f.key]?.trim())).length;
  const fieldRatio = filled / wf.fields.length;
  const nicBonus = fields.nicNumber && isValidSriLankanNic(fields.nicNumber) ? 15 : 0;
  const docBonus = hasCrossCheckMatch ? 15 : 0;

  const score = Math.min(100, Math.round(fieldRatio * 70 + nicBonus + docBonus));
  const label =
    score >= 90 ? "Visit-Ready" : score >= 70 ? "Good · Bring Originals" : "Incomplete";

  return { score, label };
}
