"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  FileCheck2,
  FileText,
  History,
  Loader2,
  MapPin,
  MessageCircle,
  Mic,
  Printer,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  UserCheck,
  Volume2,
} from "lucide-react";
import { GramaLogo } from "@/components/GramaLogo";
import { SignaturePad } from "@/components/SignaturePad";
import { DISTRICTS, SRI_LANKA_OFFICES } from "@/lib/officeDirectory";
import {
  SupportedLang,
  UI_COPY,
  WORKFLOWS,
  WorkflowId,
} from "@/lib/workflows";

interface NoticeExplanation {
  plainSummary?: string;
  actionRequired?: string;
  deadline?: string;
  officeToVisit?: string;
  documentsNeeded?: string[];
}

interface CrossCheckResult {
  status: "matched" | "mismatch_flagged";
  confidence: number;
  extractedDocType: string;
  extractedName?: string;
  extractedAddress?: string;
  summaryNote: string;
  findings: string[];
}

interface GeneratedLetter {
  date: string;
  senderName: string;
  senderAddress: string;
  senderNic: string;
  senderNicMasked: string;
  gnDivision: string;
  letterSubject: string;
  recipientLines: string[];
  salutation: string;
  bodyParagraphs: string[];
  closing: string;
  checklist: string[];
  readiness?: {
    score: number;
    label: string;
  };
  civicGuidance?: {
    officeToVisit: string;
    publicDaysTip: string;
    estimatedTurnaround: string;
    officialFee: string;
    helpline: string;
  };
  officerSummary: {
    requestType: string;
    keyDetails: string[];
    readinessNote: string;
  };
}

interface SavedDraft {
  id: string;
  savedAt: string;
  workflowId: WorkflowId;
  lang: SupportedLang;
  fields: Record<string, string>;
  letter: GeneratedLetter;
}

const DRAFTS_STORAGE_KEY = "grama_bridge_drafts_v1";

const SAMPLE_PROMPTS: Record<SupportedLang, string> = {
  en: "I need a residence verification letter for opening a bank account from my Divisional Secretariat. My name is K. A. Nimal Perera, NIC 199512345678, living at No. 42 Temple Road Maharagama for 10 years, Maharagama Division.",
  si: "මට බැංකු ගිණුමක් අරින්න ප්‍රාදේශීය ලේකම් කාර්යාලයෙන් පදිංචි සහතිකයක් ගන්න ලියුමක් හදන්න. නම කේ. ඒ. නිමල් පෙරේරා, NIC 199512345678, ලිපිනය අංක 42 පන්සල පාර මහරගම, කොට්ඨාසය මහරගම, අවුරුදු 10ක් පදිංචියි.",
  ta: "வங்கிக் கணக்குத் தொடங்க பிரதேச செயலகத்திலிருந்து வதிவிட சான்றிதழ் பெற கடிதம் வேண்டும். பெயர் க. சுரேஷ், NIC 199412345678, முகவரி 15 கோவில் வீதி யாழ்ப்பாணம், 8 ஆண்டுகள் வசிப்பு.",
};

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || "");
      resolve(result.split(",")[1] || "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export default function HomePage() {
  const [lang, setLang] = useState<SupportedLang>("en");
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowId | "auto">(
    "auto"
  );
  const [activeWorkflow, setActiveWorkflow] = useState<WorkflowId | null>(null);
  const [inputText, setInputText] = useState("");
  const [replyText, setReplyText] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [summary, setSummary] = useState("");
  const [nextQuestion, setNextQuestion] = useState("");
  const [currentAskingField, setCurrentAskingField] = useState("");
  const [validationFeedback, setValidationFeedback] = useState("");
  const [lookingUpOffice, setLookingUpOffice] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [noticeExplanation, setNoticeExplanation] =
    useState<NoticeExplanation | null>(null);

  const [crossCheck, setCrossCheck] = useState<CrossCheckResult | null>(null);
  const [crossChecking, setCrossChecking] = useState(false);

  const [generatedLetter, setGeneratedLetter] =
    useState<GeneratedLetter | null>(null);
  const [outputTab, setOutputTab] = useState<"citizen" | "officer">("citizen");
  const [editMode, setEditMode] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [signatureUrl, setSignatureUrl] = useState<string | null>(null);
  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  // Office Finder state
  const [showOfficeFinder, setShowOfficeFinder] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState("Colombo");

  // Local Drafts History state
  const [drafts, setDrafts] = useState<SavedDraft[]>([]);
  const [showDrafts, setShowDrafts] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [audioData, setAudioData] = useState<{
    base64: string;
    mimeType: string;
  } | null>(null);
  const [imageData, setImageData] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [generatingLetter, setGeneratingLetter] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const docCheckInputRef = useRef<HTMLInputElement | null>(null);

  const copy = UI_COPY[lang];
  const currentStep = generatedLetter ? 3 : activeWorkflow ? 2 : 1;

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
        if (raw) setDrafts(JSON.parse(raw) as SavedDraft[]);
      } catch {
        // ignore localStorage errors
      }
    });
  }, []);

  function saveDraftLocally(
    wfId: WorkflowId,
    targetLang: SupportedLang,
    currentFields: Record<string, string>,
    letter: GeneratedLetter
  ) {
    try {
      const entry: SavedDraft = {
        id: `${Date.now()}`,
        savedAt: new Date().toLocaleString("en-LK"),
        workflowId: wfId,
        lang: targetLang,
        fields: currentFields,
        letter,
      };
      const updated = [entry, ...drafts].slice(0, 5);
      setDrafts(updated);
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }

  function clearAllDrafts() {
    setDrafts([]);
    try {
      localStorage.removeItem(DRAFTS_STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  async function toggleRecording() {
    setErrorMsg("");
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || "audio/webm";
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const base64 = await blobToBase64(blob);
        setAudioData({ base64, mimeType });
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      setErrorMsg(
        "Microphone access denied or unavailable. You can type or upload a photo instead."
      );
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    const base64 = await blobToBase64(file);
    const previewUrl = URL.createObjectURL(file);
    setImageData({
      base64,
      mimeType: file.type || "image/jpeg",
      previewUrl,
    });
    if (selectedWorkflow === "auto") {
      setSelectedWorkflow("notice_explainer");
    }
  }

  async function handleDocCrossCheck(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCrossChecking(true);
    setErrorMsg("");
    try {
      const base64 = await blobToBase64(file);
      const res = await fetch("/api/cross-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          imageMimeType: file.type || "image/jpeg",
          fields,
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Cross-check failed.");
      setCrossCheck(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Supporting doc verification failed."
      );
    } finally {
      setCrossChecking(false);
    }
  }

  async function handleSpeak(textToRead: string) {
    if (!textToRead.trim() || speaking) return;
    setSpeaking(true);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToRead }),
      });
      if (res.ok) {
        const data = await res.json();
        const audio = new Audio(
          `data:${data.mimeType};base64,${data.audioBase64}`
        );
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => setSpeaking(false);
        await audio.play();
        return;
      }
      throw new Error("Fallback to browser speech");
    } catch {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(textToRead);
        utter.onend = () => setSpeaking(false);
        utter.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utter);
      } else {
        setSpeaking(false);
      }
    }
  }

  async function handleCopyLetter() {
    if (!generatedLetter) return;
    const text = [
      generatedLetter.senderName,
      generatedLetter.senderAddress,
      `NIC: ${generatedLetter.senderNic}`,
      generatedLetter.date,
      "",
      ...(generatedLetter.recipientLines || []),
      "",
      generatedLetter.salutation,
      generatedLetter.letterSubject,
      "",
      ...(generatedLetter.bodyParagraphs || []),
      "",
      generatedLetter.closing,
      generatedLetter.senderName,
    ].join("\n");
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleWhatsAppShare() {
    if (!generatedLetter) return;
    const checklistLines = (generatedLetter.checklist || [])
      .map((item, i) => `${checkedDocs[i] ? "✅" : "⬜"} ${item}`)
      .join("\n");
    const msg = `*Grama-Bridge Checklist*\n*Request:* ${generatedLetter.letterSubject}\n*Office:* ${generatedLetter.civicGuidance?.officeToVisit || "Public Office"}\n\n*Documents to Bring:*\n${checklistLines}\n\n_Prepared with Grama-Bridge by Digital Demon Team_`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function runIntake(textPayload: string, isFollowUp = false) {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textPayload,
          audioBase64: isFollowUp ? undefined : audioData?.base64,
          audioMimeType: isFollowUp ? undefined : audioData?.mimeType,
          imageBase64: isFollowUp ? undefined : imageData?.base64,
          imageMimeType: isFollowUp ? undefined : imageData?.mimeType,
          lang,
          selectedWorkflow: activeWorkflow || selectedWorkflow,
          currentFields: fields,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Intake failed.");

      setActiveWorkflow(data.workflowId);
      setFields(data.fields || {});
      setSummary(data.transcriptionOrSummary || "");
      setNextQuestion(data.nextQuestion || "");
      setCurrentAskingField(data.currentAskingField || "");
      setValidationFeedback(data.validationFeedback || "");
      setIsComplete(Boolean(data.isComplete));
      if (data.noticeExplanation) {
        setNoticeExplanation(data.noticeExplanation);
      }
      if (isFollowUp) setReplyText("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateLetter(overrideLang?: SupportedLang) {
    if (!activeWorkflow || activeWorkflow === "notice_explainer") return;
    const targetLang = overrideLang || lang;
    if (overrideLang) setLang(overrideLang);

    setGeneratingLetter(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/generate-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workflowId: activeWorkflow,
          lang: targetLang,
          fields,
          hasCrossCheckMatch: crossCheck?.status === "matched",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate letter.");
      setGeneratedLetter(data);
      setCheckedDocs({});
      setEditMode(false);
    setShowManualForm(false);
      saveDraftLocally(activeWorkflow, targetLang, fields, data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not generate letter."
      );
    } finally {
      setGeneratingLetter(false);
    }
  }

  function handleReset() {
    setActiveWorkflow(null);
    setSelectedWorkflow("auto");
    setInputText("");
    setReplyText("");
    setFields({});
    setSummary("");
    setNextQuestion("");
    setCurrentAskingField("");
    setValidationFeedback("");
    setIsComplete(false);
    setNoticeExplanation(null);
    setCrossCheck(null);
    setGeneratedLetter(null);
    setCheckedDocs({});
    setSignatureUrl(null);
    setEditMode(false);
    setShowManualForm(false);
    setAudioData(null);
    setImageData(null);
    setErrorMsg("");
  }

  const activeDef = activeWorkflow ? WORKFLOWS[activeWorkflow] : null;
  const filledCount = activeDef
    ? activeDef.fields.filter((f) => Boolean(fields[f.key]?.trim())).length
    : 0;
  const totalCount = activeDef ? activeDef.fields.length : 0;

  // Dynamic Readiness % combining backend score + interactive checked docs
  const totalChecklist = generatedLetter?.checklist?.length || 0;
  const tickedChecklist = Object.values(checkedDocs).filter(Boolean).length;
  const checklistBonus =
    totalChecklist > 0 ? Math.round((tickedChecklist / totalChecklist) * 15) : 0;
  const liveReadinessScore = Math.min(
    100,
    (generatedLetter?.readiness?.score || 75) + checklistBonus
  );

  const matchingOffices = SRI_LANKA_OFFICES.filter(
    (o) => o.district === selectedDistrict
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="no-print border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-3 text-left"
          >
            <GramaLogo size={40} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg leading-tight text-slate-900">
                  Grama-Bridge
                </span>
                <span className="hidden sm:inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Trilingual AI
                </span>
              </div>
              <p className="text-xs text-slate-500 line-clamp-1">
                {copy.subtitle}
              </p>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => {
                setShowOfficeFinder((v) => !v);
                setShowDrafts(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold min-h-[38px] ${
                showOfficeFinder
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden sm:inline">Office Finder</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowDrafts((v) => !v);
                setShowOfficeFinder(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold min-h-[38px] ${
                showDrafts
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <History className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden sm:inline">Drafts</span>
              {drafts.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-700 text-white text-[10px]">
                  {drafts.length}
                </span>
              )}
            </button>

            {/* Language Switcher */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs sm:text-sm font-medium">
              {(
                [
                  ["en", "EN"],
                  ["si", "සිංහල"],
                  ["ta", "தமிழ்"],
                ] as const
              ).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-2.5 sm:px-3 py-1 rounded-lg transition min-h-[32px] ${
                    lang === code
                      ? "bg-white text-emerald-800 shadow-sm font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Office Finder Drawer */}
        {showOfficeFinder && (
          <div className="max-w-5xl mx-auto px-4 pb-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-700" />
                  Sri Lanka Public Office & Divisional Secretariat Finder
                </div>
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d} District
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matchingOffices.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-xl bg-white border border-slate-200 p-3 flex items-start justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{o.name}</div>
                      <div className="text-slate-600 mt-0.5">{o.address}</div>
                      <div className="text-emerald-700 font-medium mt-1">
                        {o.hours}
                      </div>
                    </div>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        o.mapsQuery
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white font-semibold shrink-0 hover:bg-slate-800"
                    >
                      Maps <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Saved Drafts Drawer */}
        {showDrafts && (
          <div className="max-w-5xl mx-auto px-4 pb-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">
                  Recent Browser Drafts (Saved Locally Only)
                </span>
                {drafts.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAllDrafts}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear All My Data
                  </button>
                )}
              </div>
              {drafts.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No saved drafts yet. Generated letters are saved here
                  automatically for quick reuse.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {drafts.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setActiveWorkflow(d.workflowId);
                        setLang(d.lang);
                        setFields(d.fields);
                        setGeneratedLetter(d.letter);
                        setShowDrafts(false);
                      }}
                      className="text-left rounded-xl bg-white border border-slate-200 p-3 hover:border-emerald-500 transition text-xs"
                    >
                      <div className="font-bold text-slate-900 truncate">
                        {d.letter.letterSubject}
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {d.letter.senderName} ({d.letter.senderNicMasked}) ·{" "}
                        {d.savedAt}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 sm:py-7 space-y-5 sm:space-y-6">
        {/* Hero + Stepper */}
        <section className="no-print rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 text-white p-5 sm:p-7 shadow-md space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xl sm:text-2xl font-bold leading-snug">
                {copy.tagline}
              </p>
              <p className="text-xs sm:text-sm text-emerald-100 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                {copy.privacyBadge}
              </p>
            </div>

            {activeWorkflow && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-emerald-900 font-bold text-sm hover:bg-emerald-50 shadow-sm min-h-[44px]"
              >
                <RotateCcw className="w-4 h-4" />
                {copy.resetBtn}
              </button>
            )}
          </div>

          {/* 3-Step Visual Progress Bar */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/15 text-xs sm:text-sm">
            {[
              { num: 1, label: "1. What you need" },
              { num: 2, label: "2. Quick check" },
              { num: 3, label: "3. Your letter" },
            ].map((s) => (
              <div
                key={s.num}
                className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2.5 rounded-xl transition ${
                  currentStep === s.num
                    ? "bg-white text-emerald-900 font-bold shadow-sm"
                    : currentStep > s.num
                    ? "bg-emerald-900/40 text-emerald-100 font-medium"
                    : "bg-white/10 text-emerald-100/75"
                }`}
              >
                {currentStep > s.num ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : null}
                <span className="truncate">{s.label}</span>
              </div>
            ))}
          </div>
        </section>

        {errorMsg && (
          <div className="no-print rounded-xl border border-red-200 bg-red-50 text-red-800 px-4 py-3 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {/* STEP 1: INTAKE */}
        {!activeWorkflow && (
          <section className="no-print space-y-5">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              {copy.step1}
            </h2>

            {/* 5 Service Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(Object.keys(WORKFLOWS) as WorkflowId[]).map((id) => {
                const wf = WORKFLOWS[id];
                const isSelected = selectedWorkflow === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      setSelectedWorkflow(isSelected ? "auto" : id)
                    }
                    className={`text-left p-4 rounded-2xl border-2 transition min-h-[92px] ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-50/80 shadow-sm"
                        : "border-slate-200 bg-white hover:border-emerald-300"
                    }`}
                  >
                    <div className="font-bold text-slate-900 text-sm">
                      {wf.title[lang]}
                    </div>
                    <div className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {wf.shortDesc[lang]}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Voice / Photo / Text Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`inline-flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl font-semibold text-sm transition min-h-[52px] ${
                    isRecording
                      ? "bg-red-600 text-white animate-pulse"
                      : "bg-emerald-700 text-white hover:bg-emerald-800"
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="w-5 h-5" />
                      {copy.stopRecording}
                    </>
                  ) : (
                    <>
                      <Mic className="w-5 h-5" />
                      {copy.recordVoice}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl font-semibold text-sm border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100 min-h-[52px]"
                >
                  <Camera className="w-5 h-5 text-emerald-700" />
                  {copy.uploadPhoto}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </div>

              {(audioData || imageData) && (
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                  {audioData && (
                    <span className="inline-flex items-center gap-1.5 text-emerald-800 font-semibold">
                      <CheckCircle2 className="w-4 h-4" /> Voice clip attached
                    </span>
                  )}
                  {imageData && (
                    <span className="inline-flex items-center gap-1.5 text-emerald-800 font-semibold">
                      <CheckCircle2 className="w-4 h-4" /> Notice/form photo
                      attached
                    </span>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    Or type in Sinhala, Tamil, Singlish, Tanglish, or English:
                  </span>
                  <button
                    type="button"
                    onClick={() => setInputText(SAMPLE_PROMPTS[lang])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Try sample
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={copy.typePlaceholder}
                  className="w-full rounded-xl border border-slate-300 p-3.5 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => runIntake(inputText, false)}
                className="w-full inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-emerald-700 text-white text-base font-bold hover:bg-emerald-800 disabled:opacity-60 min-h-[56px] shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {copy.analyzing}
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    {copy.analyzeBtn}
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* STEP 2: GUIDED CHECK & DOC CROSS-CHECK */}
        {activeWorkflow && !generatedLetter && (
          <section className="no-print space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                {activeDef?.title[lang]}
              </h2>
              {totalCount > 0 && (
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  {filledCount} of {totalCount} details ready
                </span>
              )}
            </div>

            {summary && (
              <div className="rounded-xl bg-white border border-slate-200 p-4 text-sm text-slate-700 shadow-sm">
                <span className="font-semibold text-slate-900">Understood: </span>
                {summary}
              </div>
            )}

            {activeWorkflow === "notice_explainer" && noticeExplanation && (
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-bold text-slate-500 uppercase">
                      Plain-Language Summary
                    </h3>
                    <p className="mt-1 text-slate-900 text-base">
                      {noticeExplanation.plainSummary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleSpeak(noticeExplanation.plainSummary || "")
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 shrink-0 min-h-[40px]"
                  >
                    <Volume2 className="w-4 h-4" />
                    Listen
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-semibold text-slate-700 text-xs uppercase">
                      Action Required
                    </div>
                    <div className="mt-1 text-slate-900">
                      {noticeExplanation.actionRequired || "—"}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-semibold text-slate-700 text-xs uppercase">
                      Deadline
                    </div>
                    <div className="mt-1 text-slate-900">
                      {noticeExplanation.deadline || "—"}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-semibold text-slate-700 text-xs uppercase">
                      Office to Visit
                    </div>
                    <div className="mt-1 text-slate-900">
                      {noticeExplanation.officeToVisit || "—"}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeWorkflow !== "notice_explainer" && nextQuestion && !showManualForm && (
              <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50/70 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                    {copy.nextQuestion}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSpeak(nextQuestion)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white text-xs font-semibold text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Listen
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowManualForm(true)}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
                    >
                      Fill form instead
                    </button>
                  </div>
                </div>
                <p className="text-base font-semibold text-slate-900">
                  {nextQuestion}
                </p>
                {validationFeedback && (
                  <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    {validationFeedback}
                  </p>
                )}
                {(currentAskingField === "gnDivision" ||
                  currentAskingField === "targetOffice") &&
                  fields.address && (
                    <div>
                      <button
                        type="button"
                        disabled={lookingUpOffice}
                        onClick={async () => {
                          setLookingUpOffice(true);
                          try {
                            await runIntake(
                              `I don't know my division/secretariat, please check Google for my address: ${fields.address}`,
                              true
                            );
                          } finally {
                            setLookingUpOffice(false);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
                      >
                        {lookingUpOffice ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5" />
                        )}
                        Don&apos;t know? Auto-find from my address (Google Search)
                      </button>
                    </div>
                  )}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && replyText.trim()) {
                        runIntake(replyText, true);
                      }
                    }}
                    placeholder="Type your answer..."
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900"
                  />
                  <button
                    type="button"
                    disabled={loading || !replyText.trim()}
                    onClick={() => runIntake(replyText, true)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-800 disabled:opacity-60 min-h-[48px]"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    {copy.sendReply}
                  </button>
                </div>

                {activeDef && filledCount > 0 && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    {activeDef.fields
                      .filter((f) => Boolean(fields[f.key]?.trim()))
                      .map((f) => (
                        <span
                          key={f.key}
                          className="inline-flex items-center gap-1 text-xs bg-white border border-emerald-200 text-slate-700 px-2.5 py-1 rounded-full"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <strong>{f.label[lang]}:</strong> {fields[f.key]}
                        </span>
                      ))}
                  </div>
                )}
              </div>
            )}

            {activeWorkflow !== "notice_explainer" &&
              activeDef &&
              (showManualForm || !nextQuestion) && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-5">
                {nextQuestion && showManualForm && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowManualForm(false)}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      ← Back to guided Q&A
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeDef.fields.map((f) => {
                    const isEmpty = f.required && !fields[f.key]?.trim();
                    return (
                      <div key={f.key}>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          {f.label[lang]}
                        </label>
                        <input
                          type="text"
                          value={fields[f.key] || ""}
                          onChange={(e) =>
                            setFields((prev) => ({
                              ...prev,
                              [f.key]: e.target.value,
                            }))
                          }
                          placeholder={f.placeholder}
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 min-h-[44px] ${
                            isEmpty
                              ? "border-amber-300 bg-amber-50/30"
                              : "border-slate-300 bg-white"
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Supporting Document Vision Cross-Checker */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <FileCheck2 className="w-4 h-4 text-emerald-700" />
                        AI Supporting Document Cross-Check (Optional)
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Upload a photo of your Utility Bill, NIC, or Deed — Gemini
                        Vision verifies your name & address match before your visit.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={crossChecking}
                      onClick={() => docCheckInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-100 shrink-0 min-h-[42px]"
                    >
                      {crossChecking ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Camera className="w-4 h-4 text-emerald-700" />
                      )}
                      {crossChecking ? "Verifying..." : "Verify Supporting Doc"}
                    </button>
                    <input
                      ref={docCheckInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleDocCrossCheck}
                    />
                  </div>

                  {crossCheck && (
                    <div
                      className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                        crossCheck.status === "matched"
                          ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                          : "bg-amber-50 border-amber-200 text-amber-900"
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5">
                        {crossCheck.status === "matched" ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                        )}
                        {crossCheck.extractedDocType} · {crossCheck.confidence}%
                        Match — {crossCheck.summaryNote}
                      </div>
                      <ul className="list-disc list-inside space-y-0.5">
                        {crossCheck.findings.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {isComplete
                      ? "All required details look good!"
                      : "Answer above or fill any highlighted boxes directly."}
                  </span>
                  <button
                    type="button"
                    disabled={generatingLetter}
                    onClick={() => handleGenerateLetter()}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-800 disabled:opacity-60 min-h-[52px]"
                  >
                    {generatingLetter ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <FileText className="w-5 h-5" />
                    )}
                    {copy.generateLetter}
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* STEP 3: DUAL OUTPUT + INLINE EDIT + SIGNATURE + INTERACTIVE CHECKLIST + WHATSAPP */}
        {generatedLetter && (
          <section className="space-y-5">
            <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setOutputTab("citizen")}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold ${
                    outputTab === "citizen"
                      ? "bg-emerald-700 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  {copy.citizenView}
                </button>
                <button
                  type="button"
                  onClick={() => setOutputTab("officer")}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold ${
                    outputTab === "officer"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  {copy.officerView}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditMode((v) => !v)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold min-h-[44px] ${
                    editMode
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Edit3 className="w-4 h-4" />
                  {editMode ? "Done Editing" : "Edit Text"}
                </button>

                <button
                  type="button"
                  onClick={handleCopyLetter}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 min-h-[44px]"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-700" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleSpeak(
                      `${generatedLetter.letterSubject}. ${generatedLetter.bodyParagraphs.join(" ")}`
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs sm:text-sm font-semibold hover:bg-emerald-100 min-h-[44px]"
                >
                  <Volume2 className="w-4 h-4" />
                  {speaking ? "Speaking" : "Listen"}
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 min-h-[44px]"
                >
                  <Printer className="w-4 h-4" />
                  {copy.printBtn}
                </button>
              </div>
            </div>

            {outputTab === "citizen" ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Printable A4 Letter (Inline Editable) */}
                <div className="lg:col-span-2 print-only-letter rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5 text-slate-900 leading-relaxed">
                  <div className="flex items-center justify-between no-print border-b border-slate-100 pb-3 text-xs">
                    <span className="text-slate-500">
                      Switch letter language:
                    </span>
                    <div className="flex gap-1.5">
                      {(
                        [
                          ["en", "English"],
                          ["si", "සිංහල"],
                          ["ta", "தமிழ்"],
                        ] as const
                      ).map(([code, label]) => (
                        <button
                          key={code}
                          type="button"
                          disabled={generatingLetter}
                          onClick={() => handleGenerateLetter(code)}
                          className={`px-2.5 py-1 rounded-lg border font-semibold ${
                            lang === code
                              ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                              : "border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="text-sm space-y-0.5">
                    <div className="font-semibold">{generatedLetter.senderName}</div>
                    <div>{generatedLetter.senderAddress}</div>
                    <div>NIC: {generatedLetter.senderNic}</div>
                    <div className="pt-2">{generatedLetter.date}</div>
                  </div>

                  <div className="text-sm space-y-0.5 pt-2">
                    {generatedLetter.recipientLines?.map((line, idx) => (
                      <div key={idx}>{line}</div>
                    ))}
                  </div>

                  <div className="text-sm pt-2">{generatedLetter.salutation}</div>

                  {editMode ? (
                    <input
                      type="text"
                      value={generatedLetter.letterSubject}
                      onChange={(e) =>
                        setGeneratedLetter((p) =>
                          p ? { ...p, letterSubject: e.target.value } : p
                        )
                      }
                      className="w-full font-bold text-sm border border-emerald-400 rounded-lg px-2.5 py-1.5 bg-emerald-50/30"
                    />
                  ) : (
                    <div className="font-bold underline text-sm">
                      {generatedLetter.letterSubject}
                    </div>
                  )}

                  <div className="space-y-3 text-sm">
                    {generatedLetter.bodyParagraphs?.map((para, idx) =>
                      editMode ? (
                        <textarea
                          key={idx}
                          rows={3}
                          value={para}
                          onChange={(e) => {
                            const val = e.target.value;
                            setGeneratedLetter((p) => {
                              if (!p) return p;
                              const next = [...p.bodyParagraphs];
                              next[idx] = val;
                              return { ...p, bodyParagraphs: next };
                            });
                          }}
                          className="w-full border border-emerald-400 rounded-lg p-2.5 text-sm bg-emerald-50/30"
                        />
                      ) : (
                        <p key={idx}>{para}</p>
                      )
                    )}
                  </div>

                  <div className="pt-6 text-sm space-y-4">
                    <div>{generatedLetter.closing}</div>
                    <div>
                      {signatureUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={signatureUrl}
                          alt="Citizen Signature"
                          className="h-14 object-contain mb-1"
                        />
                      ) : (
                        <div className="pt-4">_________________________</div>
                      )}
                      <div className="font-medium">{generatedLetter.senderName}</div>
                    </div>
                  </div>
                </div>

                {/* Interactive Right Sidebar */}
                <aside className="no-print space-y-4">
                  {/* Signature Pad */}
                  <SignaturePad onChange={setSignatureUrl} />

                  {/* Interactive Pre-Visit Checklist */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-900">
                        {copy.checklistTitle}
                      </h3>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {tickedChecklist}/{totalChecklist}
                      </span>
                    </div>
                    <ul className="space-y-2.5 text-sm text-slate-700">
                      {generatedLetter.checklist?.map((item, idx) => (
                        <li key={idx}>
                          <label className="flex items-start gap-2.5 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={Boolean(checkedDocs[idx])}
                              onChange={(e) =>
                                setCheckedDocs((p) => ({
                                  ...p,
                                  [idx]: e.target.checked,
                                }))
                              }
                              className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                            />
                            <span
                              className={
                                checkedDocs[idx]
                                  ? "line-through text-slate-400"
                                  : ""
                              }
                            >
                              {item}
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={handleWhatsAppShare}
                      className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Send Checklist to WhatsApp
                    </button>
                  </div>

                  {/* Before You Visit + Live Readiness Meter */}
                  {generatedLetter.civicGuidance && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 space-y-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-emerald-950 text-sm">
                          Before You Visit
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full font-bold bg-emerald-700 text-white">
                          {liveReadinessScore}% Ready
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-emerald-200 overflow-hidden">
                        <div
                          className="h-full bg-emerald-700 transition-all duration-300"
                          style={{ width: `${liveReadinessScore}%` }}
                        />
                      </div>
                      <div className="space-y-1.5 text-slate-700">
                        <div>
                          <strong>Office:</strong>{" "}
                          {generatedLetter.civicGuidance.officeToVisit}
                        </div>
                        <div>
                          <strong>Public Hours:</strong>{" "}
                          {generatedLetter.civicGuidance.publicDaysTip}
                        </div>
                        <div>
                          <strong>Turnaround:</strong>{" "}
                          {generatedLetter.civicGuidance.estimatedTurnaround}
                        </div>
                        <div>
                          <strong>Official Fee:</strong>{" "}
                          {generatedLetter.civicGuidance.officialFee}
                        </div>
                        <div>
                          <strong>Helpline:</strong>{" "}
                          {generatedLetter.civicGuidance.helpline}
                        </div>
                      </div>
                    </div>
                  )}
                </aside>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="text-xs font-bold uppercase text-slate-500">
                      Officer Quick-Review Card
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {generatedLetter.officerSummary?.requestType}
                    </h3>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                    {generatedLetter.officerSummary?.readinessNote}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div className="p-3 rounded-xl bg-slate-50">
                    <div className="text-xs text-slate-500">Applicant</div>
                    <div className="font-semibold">{generatedLetter.senderName}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <div className="text-xs text-slate-500">NIC (Masked View)</div>
                    <div className="font-mono font-semibold">
                      {generatedLetter.senderNicMasked}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <div className="text-xs text-slate-500">Division / Area</div>
                    <div className="font-semibold">
                      {generatedLetter.gnDivision || fields.targetOffice || "—"}
                    </div>
                  </div>
                </div>

                <ul className="list-disc list-inside text-sm text-slate-700 space-y-1.5">
                  {generatedLetter.officerSummary?.keyDetails?.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Footer with Developer Notice & Terms */}
      <footer className="no-print border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-5xl mx-auto px-4 py-4 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>{copy.disclaimer}</span>
          <div className="flex flex-wrap items-center gap-3 font-medium shrink-0">
            <span className="text-slate-800 font-semibold">
              Developed by Digital Demon Team
            </span>
            <Link href="/terms" className="text-emerald-700 hover:underline">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
