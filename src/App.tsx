import React, { useState, useEffect, useRef } from "react";
import { Header } from "./components/Header";
import { DesktopSidebar } from "./components/DesktopSidebar";
import { OnboardingModal } from "./components/OnboardingModal";
import { ChatMessageItem } from "./components/ChatMessage";
import { VoiceControls } from "./components/VoiceControls";
import { HintModal } from "./components/HintModal";
import { StatsModal } from "./components/StatsModal";
import { SettingsModal } from "./components/SettingsModal";
import { TopicBanner } from "./components/TopicBanner";
import {
  PracticeMode,
  DifficultyLevel,
  ChatMessage,
  UserStats,
  TopicScenario,
  HintOption,
  VoiceSettings,
  TurnFeedback,
} from "./types";
import {
  loadUserStats,
  saveUserStats,
  recordCompletedTurn,
  loadSettings,
  saveSettings,
} from "./utils/storage";
import {
  ListeningSession,
  startListening,
  isSpeechRecognitionSupported,
  speakText,
  stopSpeaking,
  playSuccessChime,
  playMicStartBeep,
  playLevelUpFanfare,
} from "./utils/audio";
import { postJson } from "./utils/api";
import { AlertCircle, Sparkles } from "lucide-react";

const DEFAULT_TOPICS: Record<PracticeMode, TopicScenario> = {
  daily: {
    topicTitle: "Morning Coffee & Daily Routine",
    topicTitleVi: "Cà phê sáng & Thói quen hàng ngày",
    scenarioVi: "Bạn và người bạn ngoại quốc đang ngồi trò chuyện tại một quán cà phê ấm cúng vào buổi sáng.",
    starterQuestion: "Good morning! It's so nice to see you today. What do you usually like to do first thing in the morning?",
    starterQuestionVi: "Chào buổi sáng! Thật vui được gặp bạn hôm nay. Bạn thường thích làm gì đầu tiên vào buổi sáng?",
  },
  interview: {
    topicTitle: "Self-Introduction & Strengths",
    topicTitleVi: "Giới thiệu bản thân & Điểm mạnh",
    scenarioVi: "Bạn đang tham gia buổi phỏng vấn xin việc cho một vị trí công việc quốc tế tiềm năng.",
    starterQuestion: "Welcome to our interview! Could you please introduce yourself and tell me a bit about your key strengths?",
    starterQuestionVi: "Chào mừng bạn đến với buổi phỏng vấn! Bạn có thể vui lòng giới thiệu bản thân và chia sẻ về các điểm mạnh chính của mình không?",
  },
  toeic: {
    topicTitle: "Describing a Workspace Picture",
    topicTitleVi: "Miêu tả hình ảnh nơi làm việc",
    scenarioVi: "Thực hành phần TOEIC Speaking: Miêu tả bức tranh các đồng nghiệp đang thảo luận quanh bàn làm việc.",
    starterQuestion: "In this speaking task, imagine you are looking at a busy office meeting room. What do you see happening in the scene?",
    starterQuestionVi: "Trong bài nói này, hãy tưởng tượng bạn đang nhìn vào phòng họp công ty bận rộn. Bạn thấy những gì đang diễn ra?",
  },
  debate: {
    topicTitle: "Remote Work vs Office Work",
    topicTitleVi: "Làm việc từ xa hay Làm việc tại văn phòng",
    scenarioVi: "Tranh luận về xu hướng làm việc từ xa (Work from Home) so với làm việc trực tiếp tại công ty.",
    starterQuestion: "Do you think working from home makes people more productive than working in a traditional office? Why or why not?",
    starterQuestionVi: "Bạn có nghĩ làm việc từ xa giúp mọi người làm việc hiệu quả hơn ở văn phòng truyền thống không? Tại sao?",
  },
};

// What /api/chat answers: the AI's reply plus its feedback on what the learner said
interface ChatResponse extends Partial<TurnFeedback> {
  reply: string;
  replyTranslation: string;
}

// How much of the conversation the AI gets to see. Keeps long sessions fast.
const MAX_HISTORY = 20;

export default function App() {
  const [mode, setMode] = useState<PracticeMode>("daily");
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("medium");
  const [topic, setTopic] = useState<TopicScenario | null>(DEFAULT_TOPICS.daily);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userStats, setUserStats] = useState<UserStats>(loadUserStats);
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(loadSettings);

  // "finishing": the learner tapped stop and the browser is settling on the last words
  const [micState, setMicState] = useState<"off" | "listening" | "finishing">("off");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPlayingAudioId, setIsPlayingAudioId] = useState<string | null>(null);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modals
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHintOpen, setIsHintOpen] = useState(false);
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [hints, setHints] = useState<HintOption[]>([]);
  const [isTopicLoading, setIsTopicLoading] = useState(false);

  const listeningRef = useRef<ListeningSession | null>(null);
  const chatRequestRef = useRef<AbortController | null>(null);
  const topicRequestRef = useRef<AbortController | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const isMicSupported = isSpeechRecognitionSupported();

  // Scroll to bottom when messages change
  const scrollToBottom = () => {
    setTimeout(() => {
      chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, liveTranscript, isProcessing]);

  // Initial starter message when starting or changing mode
  const initTopicConversation = (newTopic: TopicScenario) => {
    // Whatever is still running belongs to the previous conversation
    listeningRef.current?.cancel();
    chatRequestRef.current?.abort();
    topicRequestRef.current?.abort();
    setMicState("off");
    setIsProcessing(false);
    setIsTopicLoading(false);
    setErrorMessage(null);

    setTopic(newTopic);
    const initialMsg: ChatMessage = {
      id: `ai-start-${Date.now()}`,
      role: "assistant",
      text: newTopic.starterQuestion,
      translation: newTopic.starterQuestionVi,
      timestamp: Date.now(),
    };
    setMessages([initialMsg]);

    if (voiceSettings.autoPlayVoice) {
      setTimeout(() => {
        handlePlayVoice(initialMsg.text, initialMsg.id);
      }, 500);
    }
  };

  useEffect(() => {
    const defaultTopic = DEFAULT_TOPICS[mode];
    initTopicConversation(defaultTopic);
  }, []);

  // Update Settings
  const handleUpdateSettings = (newSettings: VoiceSettings) => {
    setVoiceSettings(newSettings);
    saveSettings(newSettings);
  };

  // Play AI Voice using Web Speech Synthesis
  const handlePlayVoice = (text: string, id: string) => {
    setIsPlayingAudioId(id);
    speakText(text, {
      rate: voiceSettings.speechRate,
      onStart: () => setIsPlayingAudioId(id),
      onEnd: () => setIsPlayingAudioId(null),
      onError: () => setIsPlayingAudioId(null),
    });
  };

  // Handle Speech Recognition
  const handleStartListening = () => {
    setErrorMessage(null);
    stopSpeaking();
    setIsPlayingAudioId(null);
    setLiveTranscript("");

    if (!isMicSupported) {
      setErrorMessage("Trình duyệt không hỗ trợ nhận diện giọng nói tự động. Bạn hãy sử dụng tính năng 'Gõ phím' ở góc dưới.");
      return;
    }

    try {
      playMicStartBeep();

      listeningRef.current = startListening({
        onTranscript: setLiveTranscript,
        onError: setErrorMessage,
        onEnd: (transcript) => {
          setMicState("off");
          sendSpeechRef.current(transcript);
        },
      });
      setMicState("listening");
    } catch (e: any) {
      console.error("Error starting speech recognition:", e);
      setErrorMessage("Không thể khởi động micro. Vui lòng kiểm tra quyền truy cập micro trong trình duyệt.");
      setMicState("off");
    }
  };

  // The speech is sent from onEnd above, once the browser has settled on the final wording
  const handleStopListening = () => {
    setMicState("finishing");
    listeningRef.current?.stop();
  };

  // Process User's Spoken Input / Typed Text
  const handleSendUserSpeech = async (spokenText: string) => {
    if (!spokenText.trim() || isProcessing) return;

    // Typed text can be sent while the mic is still open; close it so that it does not hear the AI's voice
    listeningRef.current?.cancel();
    setMicState("off");
    setLiveTranscript("");
    setIsProcessing(true);
    setErrorMessage(null);

    // Optimistically append user message
    const tempUserMsgId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: tempUserMsgId,
      role: "user",
      text: spokenText,
      timestamp: Date.now(),
    };

    // A failed turn never reached the AI. Drop it, so that retrying does not repeat it.
    const history = messages.filter((m) => !m.failed);
    setMessages([...history, userMsg]);

    const request = new AbortController();
    chatRequestRef.current = request;

    try {
      const data = await postJson<ChatResponse>(
        "/api/chat",
        {
          messages: history.slice(-MAX_HISTORY).map((m) => ({ role: m.role, text: m.text })),
          userTranscript: spokenText,
          mode,
          difficulty,
          topic: topic ? topic.topicTitle : "General Chat",
        },
        request.signal
      );

      // Attach feedback to user message
      const updatedUserMsg: ChatMessage = {
        ...userMsg,
        feedback: {
          userCorrection: data.userCorrection || spokenText,
          wordMistakes: data.wordMistakes || [],
          coaching: data.coaching || {
            grammarTip: "Diễn đạt tốt!",
            pronunciationTip: "",
            betterPhrasing: "",
          },
          scoring: data.scoring || {
            accuracyScore: 85,
            fluencyScore: 85,
            overallScore: 85,
            praise: "Tuyệt vời!",
          },
        },
      };

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        text: data.reply,
        translation: data.replyTranslation,
        timestamp: Date.now(),
      };

      setMessages((prev) =>
        prev.map((m) => (m.id === tempUserMsgId ? updatedUserMsg : m)).concat(aiMsg)
      );

      // Record Gamification XP & Streak
      const wordsCount = spokenText.trim().split(/\s+/).length;
      const { updatedStats, leveledUp } = recordCompletedTurn(
        userStats,
        data.scoring?.accuracyScore ?? 85,
        data.scoring?.fluencyScore ?? 85,
        wordsCount
      );
      setUserStats(updatedStats);

      // Play Sound Effect
      if (leveledUp) {
        playLevelUpFanfare();
      } else {
        playSuccessChime();
      }

      // Auto-read AI reply if enabled
      if (voiceSettings.autoPlayVoice && data.reply) {
        handlePlayVoice(data.reply, aiMsg.id);
      }
    } catch (err: any) {
      if (request.signal.aborted) return; // the learner has moved on to another conversation
      console.error("Chat error:", err);
      setErrorMessage(err.message);
      setMessages((prev) => prev.map((m) => (m.id === tempUserMsgId ? { ...m, failed: true } : m)));
    } finally {
      if (chatRequestRef.current === request) setIsProcessing(false);
    }
  };

  // Listening outlives the render it started in, so its onEnd goes through a ref to the current handler
  const sendSpeechRef = useRef(handleSendUserSpeech);
  sendSpeechRef.current = handleSendUserSpeech;

  // Request Topic Generator
  const handleRequestNewTopic = async () => {
    topicRequestRef.current?.abort();
    const request = new AbortController();
    topicRequestRef.current = request;

    setIsTopicLoading(true);
    setErrorMessage(null);
    stopSpeaking();
    setIsPlayingAudioId(null);

    try {
      const newTopic = await postJson<TopicScenario>("/api/topic", { mode, difficulty }, request.signal);
      initTopicConversation(newTopic);
    } catch (e: any) {
      if (request.signal.aborted) return; // another topic or mode was picked meanwhile
      console.warn("Topic load error:", e);
      setErrorMessage("Chưa tạo được chủ đề mới. Bạn cứ tiếp tục cuộc trò chuyện này và thử đổi đề lại sau nhé.");
      setIsTopicLoading(false);
    }
  };

  // Request Hints
  const handleRequestHint = async () => {
    setIsHintOpen(true);
    setIsHintLoading(true);
    setHints([]);

    const lastAIMessage =
      messages
        .filter((m) => m.role === "assistant")
        .slice(-1)[0]?.text || topic?.starterQuestion || "Hello!";

    try {
      const data = await postJson<{ hints?: HintOption[] }>("/api/hint", {
        lastAIMessage,
        mode,
        difficulty,
        topic: topic?.topicTitle || "General",
      });
      setHints(data.hints || []);
    } catch (e: any) {
      console.warn("Hint error:", e);
      setHints([
        {
          english: "I think this is a very interesting topic because...",
          vietnamese: "Tôi nghĩ đây là một chủ đề rất thú vị bởi vì...",
          keyVocabulary: "interesting / because",
        },
        {
          english: "In my personal experience, I usually prefer to...",
          vietnamese: "Theo kinh nghiệm cá nhân của tôi, tôi thường thích...",
          keyVocabulary: "personal experience / prefer",
        },
        {
          english: "That's a great question! Let me share my perspective...",
          vietnamese: "Đó là một câu hỏi rất hay! Hãy để tôi chia sẻ góc nhìn của mình...",
          keyVocabulary: "perspective",
        },
      ]);
    } finally {
      setIsHintLoading(false);
    }
  };

  // Select Hint to Speak/Send
  const handleSelectHint = (hintEnglishText: string) => {
    setIsHintOpen(false);
    handleSendUserSpeech(hintEnglishText);
  };

  // Replay Last AI Message
  const handleReplayLastAI = () => {
    const lastAIMsg = [...messages].reverse().find((m) => m.role === "assistant");
    if (lastAIMsg) {
      handlePlayVoice(lastAIMsg.text, lastAIMsg.id);
    }
  };

  // Reset Conversation
  const handleResetConversation = () => {
    stopSpeaking();
    setIsPlayingAudioId(null);
    const defaultTopic = DEFAULT_TOPICS[mode];
    initTopicConversation(defaultTopic);
  };

  // Quick handler for desktop mode change
  const handleSelectModeDirectly = (newMode: PracticeMode) => {
    if (newMode === mode) return;
    setMode(newMode);
    const defaultTopic = DEFAULT_TOPICS[newMode];
    initTopicConversation(defaultTopic);
  };

  const handleSelectDifficultyDirectly = (newDiff: DifficultyLevel) => {
    setDifficulty(newDiff);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex justify-center text-slate-100 selection:bg-cyan-500 selection:text-white">
      {/* Responsive Container: Fluid on Mobile, Balanced Multi-Column Workspace on PC */}
      <div className="w-full max-w-7xl h-screen flex flex-row overflow-hidden shadow-2xl bg-slate-900 border-x border-slate-800">
        {/* PC Left Sidebar */}
        <DesktopSidebar
          mode={mode}
          difficulty={difficulty}
          topic={topic}
          stats={userStats}
          voiceSettings={voiceSettings}
          onSelectMode={handleSelectModeDirectly}
          onSelectDifficulty={handleSelectDifficultyDirectly}
          onRefreshTopic={handleRequestNewTopic}
          onOpenStats={() => setIsStatsOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onUpdateVoiceSettings={handleUpdateSettings}
          isTopicLoading={isTopicLoading}
        />

        {/* Main Conversation & Voice Coaching Area */}
        <div className="flex-1 flex flex-col h-full relative overflow-hidden bg-slate-950/40 min-w-0">
          {/* Top Header (Visible on Mobile & Tablet, compact status on PC) */}
          <Header
            mode={mode}
            difficulty={difficulty}
            stats={userStats}
            onOpenModeSelector={() => setIsOnboardingOpen(true)}
            onOpenStats={() => setIsStatsOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />

          {/* Topic Context Scenario Banner (Shown on mobile, or as quick banner) */}
          <div className="px-3 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full lg:hidden">
            <TopicBanner
              topic={topic}
              mode={mode}
              difficulty={difficulty}
              onRefreshTopic={handleRequestNewTopic}
              isLoading={isTopicLoading}
            />
          </div>

          {/* Error Alert Banner */}
          {errorMessage && (
            <div className="mx-3 sm:mx-6 lg:mx-8 max-w-4xl my-2 p-3 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-start justify-between gap-2 animate-fade-in shadow-lg shadow-rose-950/40">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
              <button
                onClick={() => setErrorMessage(null)}
                className="text-rose-400 hover:text-white font-bold text-sm px-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Scrollable Conversation Stream */}
          <main className="flex-1 overflow-y-auto px-3 sm:px-6 lg:px-8 py-3 space-y-3 max-w-4xl mx-auto w-full">
            {messages.map((msg) => (
              <ChatMessageItem
                key={msg.id}
                message={msg}
                isPlayingAudio={isPlayingAudioId === msg.id}
                onPlayVoice={handlePlayVoice}
                onRetry={handleSendUserSpeech}
                speechRate={voiceSettings.speechRate}
              />
            ))}

            {/* AI Thinking Animation Placeholder */}
            {isProcessing && (
              <div className="flex items-center gap-2 text-xs text-cyan-300 bg-cyan-950/40 border border-cyan-500/30 px-4 py-2.5 rounded-2xl w-fit animate-pulse my-2">
                <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
                <span>SpeakE đang lắng nghe và phân tích ngữ pháp, phát âm...</span>
              </div>
            )}

            <div ref={chatBottomRef} className="h-4" />
          </main>

          {/* Fixed Bottom Voice & Action Controls */}
          <VoiceControls
            isListening={micState === "listening"}
            isProcessing={isProcessing || micState === "finishing"}
            isPlayingAudio={isPlayingAudioId !== null}
            liveTranscript={liveTranscript}
            onStartListening={handleStartListening}
            onStopListening={handleStopListening}
            onRequestHint={handleRequestHint}
            onRequestNewTopic={handleRequestNewTopic}
            onReplayLastAI={handleReplayLastAI}
            onSendTypedText={handleSendUserSpeech}
            isMicSupported={isMicSupported}
          />
        </div>
      </div>

      {/* Onboarding / Mode Selection Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        currentMode={mode}
        currentDifficulty={difficulty}
        onSelect={(newMode, newDiff) => {
          setMode(newMode);
          setDifficulty(newDiff);
          setIsOnboardingOpen(false);
          const defaultTopic = DEFAULT_TOPICS[newMode];
          initTopicConversation(defaultTopic);
        }}
        onClose={() => setIsOnboardingOpen(false)}
      />

      {/* Gamification Stats Modal */}
      <StatsModal
        isOpen={isStatsOpen}
        stats={userStats}
        onClose={() => setIsStatsOpen(false)}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        settings={voiceSettings}
        onUpdateSettings={handleUpdateSettings}
        onResetConversation={handleResetConversation}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Speaking Hints Modal */}
      <HintModal
        isOpen={isHintOpen}
        isLoading={isHintLoading}
        hints={hints}
        onClose={() => setIsHintOpen(false)}
        onSelectHint={handleSelectHint}
        speechRate={voiceSettings.speechRate}
      />
    </div>
  );
}
