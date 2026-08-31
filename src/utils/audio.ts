// Web Speech API (SpeechSynthesis & SpeechRecognition) + Web Audio Effects

export interface SpeechRecognitionResultWrapper {
  transcript: string;
  isFinal: boolean;
}

// Check Speech Recognition capability
export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition
  );
}

// Create Speech Recognition instance with robust mobile error suppression
export function createSpeechRecognizer(
  onResult: (transcript: string, isFinal: boolean) => void,
  onError: (error: string) => void,
  onEnd: () => void
) {
  if (!isSpeechRecognitionSupported()) {
    onError("Trình duyệt không hỗ trợ Web Speech Recognition. Bạn có thể sử dụng chế độ nhập văn bản.");
    return null;
  }

  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  // Detect iOS/Safari mobile which struggles with continuous mode
  const isIOS =
    typeof navigator !== "undefined" &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

  // On iOS, continuous recognition often fires 'aborted' prematurely. Set continuous false for iOS, true for desktop/Android
  recognition.continuous = !isIOS;
  recognition.interimResults = true;
  recognition.lang = "en-US";
  recognition.maxAlternatives = 1;

  let hasSpoken = false;

  recognition.onresult = (event: any) => {
    let interimTranscript = "";
    let finalTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      const item = event.results[i];
      if (item.isFinal) {
        finalTranscript += item[0].transcript;
      } else {
        interimTranscript += item[0].transcript;
      }
    }

    const currentText = (finalTranscript || interimTranscript).trim();
    const isFinal = Boolean(finalTranscript && !interimTranscript);
    if (currentText) {
      hasSpoken = true;
      onResult(currentText, isFinal);
    }
  };

  recognition.onerror = (event: any) => {
    const errType = event.error;
    console.log("Speech recognition event (handled):", errType);

    // Suppress benign / expected lifecycle events on mobile & desktop
    if (errType === "aborted" || errType === "no-speech") {
      // 'aborted' happens normally when user taps stop or switches mic context
      // 'no-speech' is normal silence
      return;
    }

    if (errType === "not-allowed" || errType === "permission-denied") {
      onError("Quyền truy cập Microphone bị từ chối. Vui lòng cấp quyền micro trong cài đặt trình duyệt để nói.");
    } else if (errType === "audio-capture") {
      onError("Không tìm thấy micro hoặc micro đang bị ứng dụng khác sử dụng.");
    } else if (errType === "network") {
      onError("Lỗi kết nối mạng khi nhận diện giọng nói. Bạn có thể thử lại hoặc dùng chế độ gõ phím.");
    } else {
      // Only report genuine fatal errors
      console.warn("Unhandled recognition error:", errType);
    }
  };

  recognition.onend = () => {
    onEnd();
  };

  return recognition;
}

// Web Speech Synthesis (TTS)
let currentUtterance: SpeechSynthesisUtterance | null = null;

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    currentUtterance = null;
  }
}

export function speakText(
  text: string,
  options?: {
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    console.warn("SpeechSynthesis is not supported in this browser.");
    options?.onError?.();
    return;
  }

  stopSpeaking();

  const cleanText = text
    .replace(/[*#_~`]/g, "") // remove markdown
    .trim();

  if (!cleanText) return;

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.rate = options?.rate || 1.0;
  utterance.pitch = options?.pitch || 1.0;
  utterance.lang = "en-US";

  // Pick natural English voices if available
  const voices = window.speechSynthesis.getVoices();
  const enVoices = voices.filter((v) => v.lang.startsWith("en"));
  const preferredVoice =
    enVoices.find((v) => v.name.includes("Natural") || v.name.includes("Google") || v.name.includes("Samantha") || v.name.includes("Daniel")) ||
    enVoices[0] ||
    null;

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.onstart = () => {
    options?.onStart?.();
  };

  utterance.onend = () => {
    currentUtterance = null;
    options?.onEnd?.();
  };

  utterance.onerror = (e) => {
    console.warn("SpeechSynthesis error:", e);
    currentUtterance = null;
    options?.onError?.();
  };

  currentUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}

// Web Audio API pure synthesized sound effects (No external asset loading)
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (!audioCtx && typeof window !== "undefined") {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        audioCtx = new AudioCtxClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

// Play a pleasant turn completed chime
export function playSuccessChime() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = "sine";
  osc2.type = "sine";

  // Ascending musical chord (C5 -> E5 -> G5)
  osc1.frequency.setValueAtTime(523.25, now); // C5
  osc1.frequency.exponentialRampToValueAtTime(659.25, now + 0.1); // E5
  osc1.frequency.exponentialRampToValueAtTime(783.99, now + 0.2); // G5

  osc2.frequency.setValueAtTime(261.63, now); // C4 foundation

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.35);
  osc2.stop(now + 0.35);
}

// Play a microphone start beep
export function playMicStartBeep() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.1);
}

// Play celebration level-up chime
export function playLevelUpFanfare() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  notes.forEach((freq, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + index * 0.09;

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.1, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.25);
  });
}
