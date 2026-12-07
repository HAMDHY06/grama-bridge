export type SupportedLang = "en" | "si" | "ta";

export type WorkflowId =
  | "residence_character"
  | "samurdhi_welfare"
  | "ds_land_permit"
  | "custom_public_office"
  | "notice_explainer";

export interface WorkflowField {
  key: string;
  label: Record<SupportedLang, string>;
  placeholder: string;
  required: boolean;
  isNic?: boolean;
}

export interface WorkflowDefinition {
  id: WorkflowId;
  title: Record<SupportedLang, string>;
  shortDesc: Record<SupportedLang, string>;
  recipientTitle: Record<SupportedLang, string>;
  fields: WorkflowField[];
  checklist: Record<SupportedLang, string[]>;
}

export const WORKFLOWS: Record<WorkflowId, WorkflowDefinition> = {
  residence_character: {
    id: "residence_character",
    title: {
      en: "Residence & Character Certificate",
      si: "පදිංචි හා චරිත සහතික ඉල්ලීම",
      ta: "வதிவிட மற்றும் நன்னடத்தை சான்றிதழ்",
    },
    shortDesc: {
      en: "Request an official residence, character, or verification certificate for jobs, schools, passports, or banks.",
      si: "රැකියා, පාසල්, විදේශ ගමන් බලපත්‍ර හෝ බැංකු කටයුතු සඳහා නිල පදිංචි හා චරිත සහතික ඉල්ලීම.",
      ta: "வேலை, பாடசாலை, கடவுச்சீட்டு அல்லது வங்கி தேவைகளுக்கான உத்தியோகபூர்வ சான்றிதழ் கோரிக்கை.",
    },
    recipientTitle: {
      en: "The Authorized Officer / Divisional Secretariat",
      si: "බලයලත් නිලධාරීතුමා / ප්‍රාදේශීය ලේකම් කාර්යාලය",
      ta: "அதிகாரமளிக்கப்பட்ட அலுவலர் / பிரதேச செயலகம்",
    },
    fields: [
      {
        key: "fullName",
        label: { en: "Full Name", si: "සම්පූර්ණ නම", ta: "முழுப் பெயர்" },
        placeholder: "K. A. Nimal Perera",
        required: true,
      },
      {
        key: "nicNumber",
        label: { en: "NIC Number", si: "ජාතික හැඳුනුම්පත් අංකය", ta: "தேசிய அடையாள அட்டை எண்" },
        placeholder: "199512345678 or 951234567V",
        required: true,
        isNic: true,
      },
      {
        key: "address",
        label: { en: "Residential Address", si: "පදිංචි ලිපිනය", ta: "வதிவிட முகவரி" },
        placeholder: "No. 42, Temple Road, Maharagama",
        required: true,
      },
      {
        key: "gnDivision",
        label: { en: "Division / Local Area", si: "කොට්ඨාසය / ප්‍රදේශය", ta: "பிரிவு / உள்ளூர் பகுதி" },
        placeholder: "Maharagama West (524A)",
        required: true,
      },
      {
        key: "yearsAtAddress",
        label: { en: "Years at Current Address", si: "පදිංචි කාලය (වසර)", ta: "வசிக்கும் காலம் (ஆண்டுகள்)" },
        placeholder: "10 years",
        required: true,
      },
      {
        key: "purpose",
        label: { en: "Purpose of Certificate", si: "සහතිකය අවශ්‍ය කාරණය", ta: "சான்றிதழ் தேவைப்படும் காரணம்" },
        placeholder: "Bank account opening / Employment",
        required: true,
      },
    ],
    checklist: {
      en: [
        "Original National Identity Card (NIC) + 1 photocopy",
        "Recent utility bill (electricity/water) or assessment tax receipt",
        "Electoral register extract (if newly moved to the division)",
        "Supporting letter from employer/school (if applicable)",
      ],
      si: [
        "මුල් ජාතික හැඳුනුම්පත (NIC) සහ ඡායා පිටපතක්",
        "මෑතකදී ලැබුණු විදුලි/ජල බිල්පතක් හෝ වරිපනම් රිසිට්පතක්",
        "ඡන්ද හිමි නාමලේඛන උපුටා ගැනීම (අලුතින් පදිංචි වූයේ නම්)",
        "රැකියා ස්ථානයේ හෝ පාසලේ ඉල්ලීම් ලිපිය (අදාළ නම්)",
      ],
      ta: [
        "அசல் தேசிய அடையாள அட்டை (NIC) மற்றும் 1 நகல்",
        "சமீபத்திய மின்சார/நீர் கட்டண ரசீது அல்லது வரி ரசீது",
        "வாக்காளர் இடாப்புப் பதிவு (புதிதாகக் குடியேறியவராயின்)",
        "தொழில் வழங்குநர் அல்லது பாடசாலைக் கடிதம் (பொருந்தினால்)",
      ],
    },
  },
  samurdhi_welfare: {
    id: "samurdhi_welfare",
    title: {
      en: "Samurdhi / Aswesuma Welfare Appeal",
      si: "සමෘද්ධි / අස්වැසුම සහනාධාර අභියාචනය",
      ta: "சமுர்த்தி / அஸ்வெசும நலன்புரி மேல்முறையீடு",
    },
    shortDesc: {
      en: "Draft a clear welfare aid request or appeal for review by the Divisional Secretariat or Welfare Board.",
      si: "සහනාධාර ලබාගැනීම හෝ නැවත සලකා බැලීම සඳහා ප්‍රාදේශීය ලේකම් කාර්යාලය වෙත නිල අභියාචනා ලිපිය.",
      ta: "நலன்புரி உதவி அல்லது மறுபரிசீலனைக்கான பிரதேச செயலக உத்தியோகபூர்வ மேல்முறையீட்டுக் கடிதம்.",
    },
    recipientTitle: {
      en: "The Divisional Secretary / Welfare Officer",
      si: "ප්‍රාදේශීය ලේකම්තුමා / සුබසාධන නිලධාරී",
      ta: "பிரதேச செயலாளர் / நலன்புரி அலுவலர்",
    },
    fields: [
      {
        key: "fullName",
        label: { en: "Applicant Full Name", si: "අයදුම්කරුගේ සම්පූර්ණ නම", ta: "விண்ணப்பதாரரின் முழுப் பெயர்" },
        placeholder: "R. M. Seetha Kumari",
        required: true,
      },
      {
        key: "nicNumber",
        label: { en: "NIC Number", si: "ජාතික හැඳුනුම්පත් අංකය", ta: "தேசிய அடையாள அட்டை எண்" },
        placeholder: "197856701234",
        required: true,
        isNic: true,
      },
      {
        key: "address",
        label: { en: "Home Address", si: "ලිපිනය", ta: "வீட்டு முகவரி" },
        placeholder: "No. 14, Lake View, Kurunegala",
        required: true,
      },
      {
        key: "gnDivision",
        label: { en: "Division / Local Area", si: "කොට්ඨාසය / ප්‍රදේශය", ta: "பிரிவு / உள்ளூர் பகுதி" },
        placeholder: "Kurunegala South",
        required: true,
      },
      {
        key: "householdSize",
        label: { en: "Family Members Count", si: "පවුලේ සාමාජික සංඛ්‍යාව", ta: "குடும்ப உறுப்பினர்களின் எண்ணிக்கை" },
        placeholder: "4",
        required: true,
      },
      {
        key: "monthlyIncomeOrSituation",
        label: { en: "Current Livelihood / Income", si: "වර්තමාන ආදායම් තත්ත්වය", ta: "தற்போதைய வாழ்வாதாரம் / வருமானம்" },
        placeholder: "Daily wage earner, irregular income (~Rs. 25,000/mo)",
        required: true,
      },
      {
        key: "appealReason",
        label: { en: "Reason for Appeal / Hardship", si: "අභියාචනයට හේතුව", ta: "மேல்முறையீட்டிற்கான காரணம்" },
        placeholder: "Elderly parent medical expenses / missed in previous survey",
        required: true,
      },
    ],
    checklist: {
      en: [
        "Original NIC and copies of family members' NICs / birth certificates",
        "Bank passbook front page copy",
        "Medical reports or school letters (if claiming disability/student support)",
        "Existing Aswesuma/Samurdhi reference slip (if appealing a decision)",
      ],
      si: [
        "මුල් ජාතික හැඳුනුම්පත සහ පවුලේ අයගේ හැඳුනුම්පත්/උප්පැන්න පිටපත්",
        "බැංකු ගිණුම් පොතේ මුල් පිටුවේ පිටපතක්",
        "වෛද්‍ය වාර්තා හෝ පාසල් ලිපි (අදාළ නම්)",
        "පෙර අස්වැසුම/සමෘද්ධි යොමු අංක පත්‍රිකාව (තිබේ නම්)",
      ],
      ta: [
        "அசல் NIC மற்றும் குடும்ப உறுப்பினர்களின் NIC / பிறப்புச் சான்றிதழ் நகல்கள்",
        "வங்கிக் கணக்குப் புத்தகத்தின் முதல் பக்க நகல்",
        "மருத்துவ அறிக்கைகள் அல்லது பாடசாலைக் கடிதங்கள் (பொருந்தினால்)",
        "முந்தைய அஸ்வெசும/சமுர்த்தி குறிப்புத் தாள் (இருப்பின்)",
      ],
    },
  },
  ds_land_permit: {
    id: "ds_land_permit",
    title: {
      en: "Divisional Secretariat / Land & Tree Permit",
      si: "ප්‍රාදේශීය ලේකම් / ඉඩම් හා ගස් කැපීමේ අවසරය",
      ta: "பிரதேச செயலகம் / காணி மற்றும் மரம் வெட்டு அனுமதி",
    },
    shortDesc: {
      en: "Formal request to the Divisional Secretary for land matters or hazardous tree-felling permits.",
      si: "ඉඩම් ගැටලු හෝ අනතුරුදායක ගස් කැපීමේ අවසරය සඳහා ප්‍රාදේශීය ලේකම් වෙත ලිපිය.",
      ta: "காணி விவகாரங்கள் அல்லது ஆபத்தான மரம் வெட்டு அனுமதிக்கான பிரதேச செயலாளர் கடிதம்.",
    },
    recipientTitle: {
      en: "The Divisional Secretary",
      si: "ප්‍රාදේශීය ලේකම්තුමා / තුමිය",
      ta: "பிரதேச செயலாளர் அவர்களுக்கு",
    },
    fields: [
      {
        key: "fullName",
        label: { en: "Applicant Full Name", si: "අයදුම්කරුගේ නම", ta: "விண்ணப்பதாரரின் பெயர்" },
        placeholder: "M. S. Jayawardena",
        required: true,
      },
      {
        key: "nicNumber",
        label: { en: "NIC Number", si: "ජාතික හැඳුනුම්පත් අංකය", ta: "தேசிய அடையாள அட்டை எண்" },
        placeholder: "198234567890",
        required: true,
        isNic: true,
      },
      {
        key: "address",
        label: { en: "Address", si: "ලිපිනය", ta: "முகவரி" },
        placeholder: "No. 8, Kandy Road, Gampaha",
        required: true,
      },
      {
        key: "gnDivision",
        label: { en: "Division / Local Area", si: "කොට්ඨාසය / ප්‍රදේශය", ta: "பிரிவு / உள்ளூர் பகுதி" },
        placeholder: "Gampaha East",
        required: true,
      },
      {
        key: "requestCategory",
        label: { en: "Permit / Inquiry Type", si: "අවසර / විමසීම් වර්ගය", ta: "அனுமதி / விசாரணை வகை" },
        placeholder: "Hazardous Jak/Coconut tree felling / Land boundary inquiry",
        required: true,
      },
      {
        key: "landLocationOrDeedNo",
        label: { en: "Deed / Lot Number & Location", si: "ඔප්පු අංකය සහ ඉඩමේ පිහිටීම", ta: "உறுதி இலக்கம் மற்றும் காணியின் இடம்" },
        placeholder: "Deed No. 4412, Lot 3, Gampaha",
        required: true,
      },
      {
        key: "reason",
        label: { en: "Reason / Urgency", si: "හේතුව / හදිසි තත්ත්වය", ta: "காரணம் / அவசர நிலை" },
        placeholder: "Tree branches leaning over house roof during monsoon",
        required: true,
      },
    ],
    checklist: {
      en: [
        "Original NIC + 1 photocopy",
        "Certified copy of Land Deed and Survey Plan",
        "Local area officer preliminary recommendation (if required)",
        "2–3 clear photos of the tree/site (for tree-felling permits)",
      ],
      si: [
        "මුල් ජාතික හැඳුනුම්පත සහ පිටපතක්",
        "ඉඩම් ඔප්පුවේ සහ මිනින්දෝරු සැලැස්මේ පිටපතක්",
        "ප්‍රාදේශීය නිලධාරී නිර්දේශය (අවශ්‍ය නම්)",
        "ගසේ හෝ ස්ථානයේ පැහැදිලි ඡායාරූප 2-3ක් (ගස් කැපීමේ අවසර සඳහා)",
      ],
      ta: [
        "அசல் NIC மற்றும் 1 நகல்",
        "காணி உறுதி மற்றும் நில அளவைப் படத்தின் சான்றுப்படுத்தப்பட்ட நகல்",
        "உள்ளூர் அலுவலரின் ஆரம்பப் பரிந்துரை (தேவையெனில்)",
        "மரம்/இடத்தின் 2–3 தெளிவான புகைப்படங்கள் (மரம் வெட்டு அனுமதிக்கு)",
      ],
    },
  },
  custom_public_office: {
    id: "custom_public_office",
    title: {
      en: "Any Public Office / Ministry / Council",
      si: "ඕනෑම රාජ්‍ය කාර්යාලයක් / අමාත්‍යාංශයක් / සභාවක්",
      ta: "எந்தவொரு அரச அலுவலகம் / அமைச்சு / சபை",
    },
    shortDesc: {
      en: "Draft an official letter to Motor Traffic, Passport Office, Municipal Council, or any Ministry.",
      si: "මෝටර් රථ ප්‍රවාහන, විදේශ ගමන් බලපත්‍ර, නගර සභා හෝ ඕනෑම අමාත්‍යාංශයක් සඳහා ලිපිය.",
      ta: "மோட்டார் போக்குவரத்து, கடவுச்சீட்டு, மாநகர சபை அல்லது எந்த அமைச்சுக்கும் கடிதம்.",
    },
    recipientTitle: {
      en: "The Head of Department / Authorized Officer",
      si: "දෙපාර්තමේන්තු ප්‍රධානී / බලයලත් නිලධාරීතුමා",
      ta: "திணைக்களத் தலைவர் / அதிகாரமளிக்கப்பட்ட அலுவலர்",
    },
    fields: [
      {
        key: "fullName",
        label: { en: "Full Name", si: "සම්පූර්ණ නම", ta: "முழுப் பெயர்" },
        placeholder: "K. A. Nimal Perera",
        required: true,
      },
      {
        key: "nicNumber",
        label: { en: "NIC Number", si: "ජාතික හැඳුනුම්පත් අංකය", ta: "தேசிய அடையாள அட்டை எண்" },
        placeholder: "199512345678",
        required: true,
        isNic: true,
      },
      {
        key: "address",
        label: { en: "Your Address", si: "ඔබේ ලිපිනය", ta: "உங்கள் முகவரி" },
        placeholder: "No. 42, Temple Road, Maharagama",
        required: true,
      },
      {
        key: "targetOffice",
        label: { en: "Target Public Office / Council", si: "අදාළ රාජ්‍ය කාර්යාලය", ta: "தொடர்புடைய அரச அலுவலகம்" },
        placeholder: "Department of Motor Traffic / Colombo Municipal Council",
        required: true,
      },
      {
        key: "purpose",
        label: { en: "Request / Issue Summary", si: "ඉල්ලීම / ගැටලුව", ta: "கோரிக்கை / விபரம்" },
        placeholder: "Street light repair / Driving license renewal inquiry",
        required: true,
      },
    ],
    checklist: {
      en: [
        "Original National Identity Card (NIC) + 1 photocopy",
        "Any relevant reference number, receipt, or prior letter",
        "Supporting photos or documents related to your request",
      ],
      si: [
        "මුල් ජාතික හැඳුනුම්පත (NIC) සහ ඡායා පිටපතක්",
        "අදාළ යොමු අංක, රිසිට්පත් හෝ පෙර ලිපි",
        "ඔබේ ඉල්ලීමට අදාළ ඡායාරූප හෝ ලේඛන",
      ],
      ta: [
        "அசல் தேசிய அடையாள அட்டை (NIC) மற்றும் 1 நகல்",
        "தொடர்புடைய குறிப்பு எண், ரசீது அல்லது முந்தைய கடிதம்",
        "உங்கள் கோரிக்கை தொடர்பான ஆவணங்கள் அல்லது புகைப்படங்கள்",
      ],
    },
  },
  notice_explainer: {
    id: "notice_explainer",
    title: {
      en: "Government Notice / Form Explainer",
      si: "රජයේ නිවේදන / පෝරම පැහැදිලි කරන්නා",
      ta: "அரச அறிவித்தல் / படிவ விளக்கம்",
    },
    shortDesc: {
      en: "Upload a photo of any confusing government notice or form to get a plain-language action plan.",
      si: "නොතේරෙන රජයේ ලිපියක හෝ පෝරමයක ඡායාරූපයක් යොමු කර සරල පැහැදිලි කිරීමක් ලබාගන්න.",
      ta: "புரியாத அரச கடிதம் அல்லது படிவத்தின் புகைப்படத்தை பதிவேற்றி எளிய விளக்கம் பெறுங்கள்.",
    },
    recipientTitle: {
      en: "Citizen Action Summary",
      si: "පුරවැසි ක්‍රියාමාර්ග සාරාංශය",
      ta: "குடிமக்கள் நடவடிக்கைச் சுருக்கம்",
    },
    fields: [],
    checklist: {
      en: ["Keep the original notice/letter safe when visiting the office"],
      si: ["කාර්යාලයට යන විට මුල් ලිපිය/නිවේදනය රැගෙන යන්න"],
      ta: ["அலுவலகத்திற்குச் செல்லும்போது அசல் அறிவித்தலை எடுத்துச் செல்லுங்கள்"],
    },
  },
};

export const UI_COPY: Record<
  SupportedLang,
  {
    tagline: string;
    subtitle: string;
    step1: string;
    step2: string;
    step3: string;
    recordVoice: string;
    stopRecording: string;
    uploadPhoto: string;
    typePlaceholder: string;
    analyzeBtn: string;
    analyzing: string;
    nextQuestion: string;
    sendReply: string;
    generateLetter: string;
    citizenView: string;
    officerView: string;
    printBtn: string;
    resetBtn: string;
    checklistTitle: string;
    disclaimer: string;
    privacyBadge: string;
  }
> = {
  en: {
    tagline: "Speak or snap a photo — get a ready-to-print Sri Lankan official letter.",
    subtitle: "Voice-first trilingual civic assistant for Sri Lankan public services & offices",
    step1: "1. Choose Service or Speak / Snap Photo",
    step2: "2. Quick Guided Check",
    step3: "3. Official Letter & Checklist",
    recordVoice: "Speak (Sinhala / Tamil / Singlish)",
    stopRecording: "Stop Recording",
    uploadPhoto: "Snap / Upload Notice Photo",
    typePlaceholder:
      "Type or speak naturally for any public office (e.g., Divisional Secretariat, Municipal Council, or Ministry request in Sinhala/Tamil/Singlish/English)...",
    analyzeBtn: "Understand & Start",
    analyzing: "Understanding with Gemini AI...",
    nextQuestion: "Assistant Question",
    sendReply: "Continue",
    generateLetter: "Generate Official Letter",
    citizenView: "Citizen Letter (A4 Print)",
    officerView: "Officer Summary Card",
    printBtn: "Print / Save PDF",
    resetBtn: "Start New Request",
    checklistTitle: "Documents to Bring",
    disclaimer:
      "AI-assisted draft for convenience. Please verify all personal details and sign before submitting to any public office or Divisional Secretariat.",
    privacyBadge: "Privacy-First: NIC masked in logs · No permanent storage",
  },
  si: {
    tagline: "කතා කරන්න හෝ ඡායාරූපයක් ගන්න — නිල රජයේ ලිපිය ක්ෂණිකව සකසා ගන්න.",
    subtitle: "සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් සියලුම රාජ්‍ය සේවා සහ ප්‍රාදේශීය ලේකම් කටයුතු සඳහා",
    step1: "1. සේවාව තෝරන්න හෝ කතා කරන්න",
    step2: "2. සරල තොරතුරු පරීක්ෂාව",
    step3: "3. නිල ලිපිය සහ ලේඛන ලැයිස්තුව",
    recordVoice: "කතා කරන්න (සිංහල / Singlish)",
    stopRecording: "පටිගත කිරීම නවතන්න",
    uploadPhoto: "නිවේදනයක ඡායාරූපයක්",
    typePlaceholder:
      "ඔබට අවශ්‍ය දේ කතා කරන්න හෝ ලියන්න (උදා: 'මට පදිංචි සහතිකයක් ගන්න ලියුමක් හදන්න')...",
    analyzeBtn: "ආරම්භ කරන්න",
    analyzing: "Gemini AI මගින් පරීක්ෂා කරමින්...",
    nextQuestion: "සහායක ප්‍රශ්නය",
    sendReply: "ඉදිරියට යන්න",
    generateLetter: "නිල ලිපිය සකසන්න",
    citizenView: "පුරවැසි ලිපිය (A4 මුද්‍රණය)",
    officerView: "නිලධාරී සාරාංශය",
    printBtn: "මුද්‍රණය / PDF සුරකින්න",
    resetBtn: "නව ඉල්ලීමක්",
    checklistTitle: "රැගෙන යා යුතු ලේඛන",
    disclaimer:
      "මෙය AI මගින් සැකසූ කෙටුම්පතකි. අදාළ රාජ්‍ය කාර්යාලයට හෝ ප්‍රාදේශීය ලේකම් කාර්යාලයට භාර දීමට පෙර සියලු තොරතුරු පරීක්ෂා කර අත්සන් කරන්න.",
    privacyBadge: "පෞද්ගලිකත්වය සුරැකේ: NIC දත්ත ස්ථිරව ගබඩා නොවේ",
  },
  ta: {
    tagline: "பேசுங்கள் அல்லது புகைப்படம் எடுங்கள் — உத்தியோகபூர்வ அரசு கடிதத்தைப் பெறுங்கள்.",
    subtitle: "அரச அலுவலகங்கள் மற்றும் பிரதேச செயலக சேவைகளுக்கான மும்மொழி AI உதவியாளர்",
    step1: "1. சேவையைத் தேர்ந்தெடுக்கவும் அல்லது பேசவும்",
    step2: "2. எளிய விவரச் சரிபார்ப்பு",
    step3: "3. உத்தியோகபூர்வ கடிதம் & ஆவணப் பட்டியல்",
    recordVoice: "பேசுங்கள் (தமிழ் / Tanglish)",
    stopRecording: "பதிவை நிறுத்து",
    uploadPhoto: "அறிவித்தல் புகைப்படம்",
    typePlaceholder:
      "உங்களுக்குத் தேவையானதைப் பேசுங்கள் அல்லது தட்டச்சு செய்யுங்கள்...",
    analyzeBtn: "தொடங்கவும்",
    analyzing: "Gemini AI மூலம் பகுப்பாய்வு செய்கிறது...",
    nextQuestion: "உதவியாளர் கேள்வி",
    sendReply: "தொடரவும்",
    generateLetter: "உத்தியோகபூர்வ கடிதம் உருவாக்கு",
    citizenView: "குடிமக்கள் கடிதம் (A4 அச்சு)",
    officerView: "அலுவலர் சுருக்கம்",
    printBtn: "அச்சிடு / PDF சேமி",
    resetBtn: "புதிய கோரிக்கை",
    checklistTitle: "எடுத்துச் செல்ல வேண்டிய ஆவணங்கள்",
    disclaimer:
      "இது AI உதவியுடன் உருவாக்கப்பட்ட வரைவு. எந்தவொரு அரச அலுவலகத்திலும் சமர்ப்பிக்கும் முன் விவரங்களைச் சரிபார்த்து கையொப்பமிடவும்.",
    privacyBadge: "தனியுரிமைப் பாதுகாப்பு: NIC நிரந்தரமாகச் சேமிக்கப்படாது",
  },
};
