"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  RefreshCw, 
  Trash2, 
  AlertCircle, 
  CheckCircle2, 
  Stethoscope, 
  X,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation";
import { AssistantDiagnosisContext, AssistantHistoryTurn } from "@/types/assistant";
import Link from "next/link";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  sources?: string[];
  disclaimer?: string;
  isGrounded?: boolean;
}

export default function AssistantPage() {
  const { t, locale } = useTranslation();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<string>("");
  const [diagnosisContext, setDiagnosisContext] = useState<AssistantDiagnosisContext | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Load diagnosis context from session storage or URL params if available
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("fasal_current_diagnosis");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.crop && parsed.condition) {
          setDiagnosisContext({
            cropName: parsed.crop.name,
            scientificName: parsed.crop.scientificName,
            diseaseName: parsed.condition.diseaseName,
            pathogenType: parsed.condition.pathogenType,
            severity: parsed.condition.severity,
            confidence: parsed.condition.confidence,
            symptoms: parsed.symptoms,
            organicTreatments: parsed.treatments?.organic?.map((t: any) => ({
              title: t.title,
              dosage: t.dosage,
            })),
            chemicalTreatments: parsed.treatments?.chemical?.map((t: any) => ({
              title: t.title,
              dosage: t.dosage,
              waitingPeriodDays: t.waitingPeriodDays,
            })),
            immediateActions: parsed.immediateActions,
            sprayAdvisoryRecommendation: parsed.sprayAdvisory?.recommendation,
          });
        }
      }
    } catch {
      // Ignore sessionStorage parsing errors
    }
  }, []);

  // Initialize welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeText = {
        bn: diagnosisContext
          ? `নমস্কার! আমি আপনার ফসলের ডিজিটাল সহকারী 'কৃষি সাথী'। সম্প্রতি নির্ণয় করা **${diagnosisContext.cropName} ফসলের ${diagnosisContext.diseaseName}** সম্পর্কে যে কোনো প্রশ্ন (ডোজের পরিমাণ, স্প্রে করার সময় বা আগাম প্রতিরোধ) করতে পারেন।`
          : "নমস্কার! আমি ফসল ডাক্তারের 'কৃষি সাথী'। আপনার যে কোনো ফসল রোগ, সারের হিসাব বা বিধানচন্দ্র কৃষি বিশ্ববিদ্যালয় (BCKV) নির্দেশিকা সম্পর্কে বাংলায় প্রশ্ন করতে পারেন।",
        hi: diagnosisContext
          ? `नमस्ते! मैं आपका डिजिटल सहायक 'कृषि साथी' हूँ। हाल ही में जांचे गए **${diagnosisContext.cropName} के ${diagnosisContext.diseaseName}** के बारे में कोई भी प्रश्न (दवा की मात्रा, छिड़काव समय) पूछ सकते हैं।`
          : "नमस्ते! मैं फसल डॉक्टर का 'कृषि साथी' हूँ। अपनी फसल के रोग, खाद की मात्रा और मंडी भाव के बारे में प्रश्न पूछें।",
        en: diagnosisContext
          ? `Hello! I am your AI companion 'Krishi Sathi'. Feel free to ask any follow-up questions regarding the recent diagnosis of **${diagnosisContext.diseaseName}** in **${diagnosisContext.cropName}** (dosage mixing, weather advisories, or pre-harvest intervals).`
          : "Hello! I am 'Krishi Sathi' from Fasal Doctor. Ask me anything about crop diseases, pest controls, or certified ICAR/BCKV agronomy recommendations.",
      }[locale] || "Hello! I am Krishi Sathi. How can I assist you with your farming today?";

      const defaultSources = locale === "bn"
        ? ["বিধানচন্দ্র কৃষি বিশ্ববিদ্যালয় (BCKV)", "ICAR-CIBRC কৃষি নির্দেশিকা"]
        : locale === "hi"
        ? ["विधान चंद्र कृषि विश्वविद्यालय (BCKV)", "ICAR-CIBRC दिशानिर्देश"]
        : ["Bidhan Chandra Krishi Viswavidyalaya (BCKV)", "ICAR-CIBRC Agronomic Labels"];

      setMessages([
        {
          id: "welcome-" + Date.now(),
          sender: "bot",
          text: welcomeText,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          sources: defaultSources,
        },
      ]);
    }
  }, [diagnosisContext, locale]);

  // Context-aware quick prompt suggestions
  const quickQuestions = diagnosisContext
    ? [
        locale === "en"
          ? `How much medicine to mix in a 16-liter sprayer for ${diagnosisContext.cropName}?`
          : locale === "hi"
          ? `16 लीटर के स्प्रेयर में कितनी दवा घोलकर छिड़कें?`
          : `১৬ লিটারের সাধারণ স্প্রেয়ারে কতটুকু ওষুধ গুলে স্প্রে করব?`,
        locale === "en"
          ? "Is it safe to spray in today's weather condition?"
          : locale === "hi"
          ? "क्या आज के मौसम में दवा छिड़कना सुरक्षित है?"
          : "আজকের আবহাওয়ায় কি জমিতে ওষুধ স্প্রে করা নিরাপদ?",
        locale === "en"
          ? "What is the pre-harvest interval (waiting period)?"
          : locale === "hi"
          ? "दवा छिड़कने के कितने दिन बाद फसल काटी जा सकती है?"
          : "ওষুধ স্প্রে করার কতদিন পর ফসল তোলা নিরাপদ?",
        locale === "en"
          ? "How can I prevent this disease from spreading to adjacent fields?"
          : locale === "hi"
          ? "पास के स्वस्थ खेत में रोग फैलने से कैसे रोकें?"
          : "অন্য জমিতে এই রোগ ছড়ানো কীভাবে আটকাবো?",
      ]
    : [
        locale === "en"
          ? "How to prevent potato Late Blight in foggy weather?"
          : locale === "hi"
          ? "कोहरे के मौसम में आलू का पिछेता झुलसा कैसे रोकें?"
          : "আলুর নাবি ধসা রোগ কীভাবে আটকাবো?",
        locale === "en"
          ? "What is the best bio-fungicide for paddy sheath blight?"
          : locale === "hi"
          ? "धान के शीथ ब्लाइट के लिए कौन सा जैविक कवकनाशी उत्तम है?"
          : "ধানের খোল পচা বা ব্লাইট রোগে কোন জৈব ওষুধ দেব?",
        locale === "en"
          ? "What are the precautions when spraying chemical pesticides?"
          : locale === "hi"
          ? "कीटनाशक छिड़कते समय क्या सावधानियां रखनी चाहिए?"
          : "কীটনাশক স্প্রে করার সময় কী কী সুরক্ষা নেওয়া আবশ্যক?",
        locale === "en"
          ? "How much urea should I reduce during fungal disease outbreak?"
          : locale === "hi"
          ? "कवक रोग के समय यूरिया खाद कितनी कम करनी चाहिए?"
          : "ছত্রাক রোগের প্রাদুর্ভাবে ইউরিয়া সার কতটা কমানো উচিত?",
      ];

  const handleSend = async (queryText?: string) => {
    const textToSend = (queryText || inputText).trim();
    if (!textToSend || isTyping) return;

    setErrorMessage(null);

    const userMessageId = "u-" + Date.now();
    const userMsg: ChatMessage = {
      id: userMessageId,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    // Construct history turns for multi-turn conversational context
    const historyPayload: AssistantHistoryTurn[] = messages
      .filter((m) => m.id !== "welcome")
      .map((m) => ({
        role: m.sender === "user" ? ("user" as const) : ("assistant" as const),
        content: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: textToSend,
          conversationId,
          language: locale,
          diagnosisContext: diagnosisContext || undefined,
          history: historyPayload,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to receive response from assistant");
      }

      if (data.conversationId) {
        setConversationId(data.conversationId);
      }

      const botMsg: ChatMessage = {
        id: "b-" + Date.now(),
        sender: "bot",
        text: data.message,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        sources: data.sources,
        disclaimer: data.disclaimer,
        isGrounded: data.isGroundedWithDiagnosis,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error("Assistant chat error:", err);
      setErrorMessage(err.message || "Temporary connection issue");

      const errorMsgText = locale === "bn"
        ? `দুঃখিত, সংযোগে সাময়িক সমস্যা হয়েছে। (${err.message || "Network Error"})\n\nজরুরি প্রয়োজনে আপনার স্থানীয় কৃষি বিজ্ঞান কেন্দ্র (KVK) অথবা কিষাণ কল সেন্টার (1800-180-1551) নম্বরে যোগাযোগ করুন।`
        : locale === "hi"
        ? `क्षमा करें, नेटवर्क में अस्थायी समस्या आई है। (${err.message || "Network Error"})\n\nआपातकालीन सहायता के लिए किसान कॉल सेंटर (1800-180-1551) पर संपर्क करें।`
        : `Sorry, a temporary network connection error occurred. (${err.message || "Network Error"})\n\nFor urgent assistance, contact Kisan Call Center (1800-180-1551).`;

      const errorMsg: ChatMessage = {
        id: "err-" + Date.now(),
        sender: "bot",
        text: errorMsgText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearChat = () => {
    setConversationId("");
    setMessages([]);
    setErrorMessage(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agro-100 text-agro-800 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-agro-700" />
          <span>{t("appName")}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {t("assistantTitle")}
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 max-w-xl mx-auto">
          {t("assistantSubtitle")}
        </p>
      </div>

      {/* Active Diagnosis Context Banner */}
      {diagnosisContext && (
        <div className="bg-agro-50/90 border border-agro-200 rounded-2xl p-3.5 sm:p-4 flex items-start justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-agro-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-agro-800 bg-agro-200/60 px-2 py-0.5 rounded-md">
                  {t("assistantActiveContext")}
                </span>
                <span className="text-xs font-bold text-gray-900">
                  {diagnosisContext.cropName} — {diagnosisContext.diseaseName}
                </span>
              </div>
              <p className="text-xs text-gray-600">
                {t("assistantContextDesc")}
              </p>
            </div>
          </div>

          <button
            onClick={() => setDiagnosisContext(null)}
            className="p-1 text-gray-400 hover:text-gray-700 hover:bg-agro-100/50 rounded-lg transition-colors"
            title={locale === "bn" ? "প্রসঙ্গ মুছে ফেলুন" : locale === "hi" ? "संदर्भ हटाएं" : "Clear context"}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Error Alert */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-3 flex items-center gap-2.5 text-red-700 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="flex-1">{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="text-red-500 hover:text-red-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Quick Prompts */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-gray-700">
            {locale === "bn" ? "প্রস্তাবিত প্রশ্নাবলী:" : locale === "hi" ? "सुझाए गए प्रश्न:" : "Suggested Questions:"}
          </p>
          {messages.length > 1 && (
            <button
              onClick={handleClearChat}
              className="text-[11px] text-gray-500 hover:text-red-600 flex items-center gap-1 font-medium transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t("assistantClearChat")}</span>
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              disabled={isTyping}
              className="px-3 py-1.5 rounded-full bg-white border border-gray-200 hover:border-agro-500 hover:bg-agro-50/60 text-xs text-gray-700 transition-all font-medium text-left disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[540px]">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-earth-50/25">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 sm:gap-3 ${
                msg.sender === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-2xl flex items-center justify-center shrink-0 text-sm font-bold shadow-xs ${
                  msg.sender === "user"
                    ? "bg-agro-600 text-white"
                    : "bg-white text-agro-800 border border-gray-200"
                }`}
              >
                {msg.sender === "user" ? <User className="w-4 h-4 sm:w-5 sm:h-5" /> : <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-agro-700" />}
              </div>

              <div
                className={`max-w-[85%] sm:max-w-[78%] p-3.5 sm:p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs ${
                  msg.sender === "user"
                    ? "bg-agro-600 text-white rounded-tr-none"
                    : "bg-white text-gray-800 border border-gray-200/80 rounded-tl-none space-y-2.5"
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>

                {/* Sources & Grounding Citation */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center gap-1 text-[10px] text-gray-500">
                    <span className="font-semibold text-gray-700">
                      {locale === "bn" ? "🏛️ সূত্র:" : locale === "hi" ? "🏛️ संदर्भ:" : "🏛️ Sources:"}
                    </span>
                    {msg.sources.join(" • ")}
                  </div>
                )}

                {/* Statutory Disclaimer on Bot replies */}
                {msg.disclaimer && (
                  <div className="text-[10px] text-gray-400 italic">
                    {msg.disclaimer}
                  </div>
                )}

                <span
                  className={`block text-[10px] pt-1 ${
                    msg.sender === "user" ? "text-agro-200 text-right" : "text-gray-400"
                  }`}
                >
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-gray-500 italic p-3 bg-white/70 border border-gray-200/60 rounded-2xl max-w-[240px]">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-agro-600" />
              <span>
                {locale === "bn" ? "কৃষি সাথী উত্তর লিখছে..." : locale === "hi" ? "कृषि साथी उत्तर लिख रहा है..." : "Krishi Sathi is analyzing..."}
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Advisory Safety Disclaimer */}
        <div className="px-4 py-2 bg-amber-50 border-t border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
          <span>
            {locale === "bn"
              ? "এআই পরামর্শ কেবল সহায়ক তথ্য; এটি ব্লক কৃষি আধিকারিক (ADA), KVK বা BCKV বিশেষজ্ঞের বিকল্প নয়। সর্বদা কীটনাশকের লেবেল ও স্থানীয় নিয়ম মেনে চলুন।"
              : locale === "hi"
              ? "एआई सलाह केवल सहायक जानकारी है; यह स्थानीय कृषि अधिकारी (ADA), KVK या BCKV विशेषज्ञ का विकल्प नहीं है। हमेशा कीटनाशक लेबल और स्थानीय नियमों का पालन करें।"
              : "AI output is advisory only and not a substitute for your local agriculture officer (ADA), KVK, or BCKV expert. Always follow the pesticide label and local regulations."}
          </span>
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-white border-t border-gray-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isTyping}
              placeholder={
                diagnosisContext
                  ? (locale === "bn"
                      ? `${diagnosisContext.cropName} রোগ সম্পর্কে প্রশ্ন লিখুন...`
                      : locale === "hi"
                      ? `${diagnosisContext.cropName} के रोग संबंधी प्रश्न पूछें...`
                      : `Ask a question about ${diagnosisContext.cropName}...`)
                  : t("assistantPlaceholder")
              }
              className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-agro-500 transition-colors disabled:opacity-50"
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!inputText.trim() || isTyping}
              className="rounded-2xl shrink-0 px-4 h-11"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline ml-1">{t("assistantSend")}</span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
