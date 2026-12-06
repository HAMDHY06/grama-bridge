"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  FileText,
  KeyRound,
  Loader2,
  Mic,
  Printer,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  UserCheck,
  Volume2,
} from "lucide-react";
import { GramaLogo } from "@/components/GramaLogo";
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
  const [isComplete, setIsComplete] = useState(false);
  const [noticeExplanation, setNoticeExplanation] =
    useState<NoticeExplanation | null>(null);

  const [crossCheck, setCrossCheck] = useState<CrossCheckResult | null>(null);
  const [crossChecking, setCrossChecking] = useState(false);

  const [generatedLetter, setGeneratedLetter] =
    useState<GeneratedLetter | null>(null);
  const [outputTab, setOutputTab] = useState<"citizen" | "officer">("citizen");
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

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
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [apiKeyOverride, setApiKeyOverride] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const docCheckInputRef = useRef<HTMLInputElement | null>(null);

  const copy = UI_COPY[lang];
  const currentStep = generatedLetter ? 3 : activeWorkflow ? 2 : 1;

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
          apiKeyOverride: apiKeyOverride || undefined,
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
        body: JSON.stringify({
          text: textToRead,
          apiKeyOverride: apiKeyOverride || undefined,
        }),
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
          apiKeyOverride: apiKeyOverride || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Intake failed.");

      setActiveWorkflow(data.workflowId);
      setFields(data.fields || {});
      setSummary(data.transcriptionOrSummary || "");
      setNextQuestion(data.nextQuestion || "");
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

  async function handleGenerateLetter() {
    if (!activeWorkflow || activeWorkflow === "notice_explainer") return;
    setGeneratingLetter(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/generate-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workflowId: activeWorkflow,
          lang,
          fields,
          hasCrossCheckMatch: crossCheck?.status === "matched",
          apiKeyOverride: apiKeyOverride || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate letter.");
      setGeneratedLetter(data);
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
    setIsComplete(false);
    setNoticeExplanation(null);
    setCrossCheck(null);
    setGeneratedLetter(null);
    setAudioData(null);
    setImageData(null);
    setErrorMsg("");
  }

  const activeDef = activeWorkflow ? WORKFLOWS[activeWorkflow] : null;
  const filledCount = activeDef
    ? activeDef.fields.filter((f) => Boolean(fields[f.key]?.trim())).length
    : 0;
  const totalCount = activeDef ? activeDef.fields.length : 0;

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

          <div className="flex items-center gap-2 ml-auto">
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
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg transition min-h-[36px] ${
                    lang === code
                      ? "bg-white text-emerald-800 shadow-sm font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowKeyBox((v) => !v)}
              title="API Key Settings"
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <KeyRound className="w-4 h-4" />
            </button>
          </div>
        </div>

        {showKeyBox && (
          <div className="max-w-5xl mx-auto px-4 pb-3">
            <div className="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm">
              <span className="text-slate-600 font-medium">
                Gemini API Key (optional):
              </span>
              <input
                type="password"
                value={apiKeyOverride}
                onChange={(e) => setApiKeyOverride(e.target.value)}
                placeholder="AIza... or AQ..."
                className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900"
              />
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 sm:py-7 space-y-5 sm:space-y-6">
        {/* Hero + Stepper */}
        <section className="no-print rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 text-white p-5 sm:p-6 shadow-md space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-lg sm:text-2xl font-bold leading-snug">
                {copy.tagline}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 bg-white/15 px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {copy.privacyBadge}
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/15 px-2.5 py-1 rounded-full">
                  <FileCheck2 className="w-3.5 h-3.5" />
                  AI Doc Cross-Check & Voice Readback
                </span>
              </div>
            </div>

            {activeWorkflow && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-emerald-900 font-semibold text-sm hover:bg-emerald-50 shadow-sm min-h-[44px]"
              >
                <RotateCcw className="w-4 h-4" />
                {copy.resetBtn}
              </button>
            )}
          </div>

          {/* 3-Step Visual Progress Bar */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/15 text-xs sm:text-sm">
            {[
              { num: 1, label: "1. Request" },
              { num: 2, label: "2. Quick Check" },
              { num: 3, label: "3. Ready Letter" },
            ].map((s) => (
              <div
                key={s.num}
                className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-xl transition ${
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

            {/* 4 Service Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    className={`text-left p-4 rounded-2xl border-2 transition min-h-[84px] ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-50/80 shadow-sm"
                        : "border-slate-200 bg-white hover:border-emerald-300"
                    }`}
                  >
                    <div className="font-bold text-slate-900 text-sm sm:text-base">
                      {wf.title[lang]}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-600 mt-1">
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
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 disabled:opacity-60 min-h-[52px]"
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

            {activeWorkflow !== "notice_explainer" && nextQuestion && (
              <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50/70 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                    {copy.nextQuestion}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSpeak(nextQuestion)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white text-xs font-semibold text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Listen
                  </button>
                </div>
                <p className="text-base font-semibold text-slate-900">
                  {nextQuestion}
                </p>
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
              </div>
            )}

            {activeWorkflow !== "notice_explainer" && activeDef && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-5">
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
                    onClick={handleGenerateLetter}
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

        {/* STEP 3: DUAL OUTPUT + TTS + COPY + PRINT */}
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

              <div className="grid grid-cols-3 sm:flex items-center gap-2">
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
                <div className="lg:col-span-2 print-only-letter rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5 text-slate-900 leading-relaxed">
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

                  <div className="font-bold underline text-sm">
                    {generatedLetter.letterSubject}
                  </div>

                  <div className="space-y-3 text-sm">
                    {generatedLetter.bodyParagraphs?.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>

                  <div className="pt-6 text-sm space-y-6">
                    <div>{generatedLetter.closing}</div>
                    <div>
                      <div>_________________________</div>
                      <div className="font-medium">{generatedLetter.senderName}</div>
                    </div>
                  </div>
                </div>

                <aside className="no-print space-y-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                    <h3 className="font-bold text-slate-900">
                      {copy.checklistTitle}
                    </h3>
                    <ul className="space-y-2.5 text-sm text-slate-700">
                      {generatedLetter.checklist?.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {generatedLetter.civicGuidance && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 space-y-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-emerald-950 text-sm">
                          Before You Visit
                        </span>
                        {generatedLetter.readiness && (
                          <span className="px-2.5 py-0.5 rounded-full font-bold bg-emerald-700 text-white">
                            {generatedLetter.readiness.score}% ·{" "}
                            {generatedLetter.readiness.label}
                          </span>
                        )}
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
                    <div className="font-semibold">{generatedLetter.gnDivision}</div>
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
