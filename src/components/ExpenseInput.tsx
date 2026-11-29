import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Calendar,
  Mic,
  MicOff,
  RotateCcw,
  Lightbulb,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { getTodayDateString } from '../utils/formatters';

interface ExpenseInputProps {
  onExtract: (text: string, date: string) => Promise<boolean>;
  isLoading: boolean;
  statusMessage?: { type: 'success' | 'error'; message: string } | null;
  theme?: 'dark' | 'light';
}

const PRESET_EXAMPLES = [
  'Tadi beli kopi 25rb, bensin 50rb, dan makan siang 30rb',
  'Beli martabak 40k, token listrik 100rb, sama parkir 3rb',
  'Belanja mingguan di supermarket 250rb, obat batuk 35.000, paket data 60rb',
  'Nonton bioskop 50rb, popcorn 35k, dan grab pulang 20rb',
];

export const ExpenseInput: React.FC<ExpenseInputProps> = ({
  onExtract,
  isLoading,
  statusMessage,
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';
  const [text, setText] = useState('');
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<any>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'id-ID';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setText((prev) => (prev ? `${prev}, ${transcript}` : transcript));
        setIsRecording(false);
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleSpeechRecognition = () => {
    if (!recognitionRef.current) return;
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Speech recognition error:', err);
      }
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!text.trim() || isLoading) return;

    const success = await onExtract(text, selectedDate);
    if (success) {
      setText('');
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleApplyPreset = (preset: string) => {
    setText(preset);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  return (
    <div
      className={`border rounded-2xl p-5 sm:p-7 transition-all duration-300 ${
        isDark
          ? 'bg-[#111E1A] border-[#1E352D] text-[#F8FAFC] fintech-card-dark'
          : 'bg-white border-[#E2E8F0] text-[#0F172A] fintech-card-light'
      }`}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Header Title & Date Picker */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0 border transition-colors duration-300 ${
                isDark
                  ? 'bg-[#10B981]/15 text-[#34D399] border-[#1E352D]'
                  : 'bg-blue-50 text-[#2563EB] border-blue-200'
              }`}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2
                className={`text-base sm:text-lg font-bold tracking-tight ${
                  isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'
                }`}
              >
                Input Kalimat Pengeluaran
              </h2>
              <p
                className={`text-xs sm:text-sm font-medium ${
                  isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'
                }`}
              >
                Ketik pengeluaran santai sehari-hari, AI otomatis mengekstrak &amp; mencatatnya
              </p>
            </div>
          </div>

          {/* Date Selector */}
          <div
            className={`flex items-center gap-2 self-start sm:self-auto rounded-xl px-3 py-2 border transition-colors duration-300 ${
              isDark
                ? 'bg-[#091310] border-[#1E352D] text-[#F8FAFC]'
                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]'
            }`}
          >
            <Calendar className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
            <label
              htmlFor="expense-date-input"
              className={`text-xs font-semibold ${
                isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'
              }`}
            >
              Tanggal:
            </label>
            <input
              id="expense-date-input"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              onClick={(e) => {
                try {
                  (e.currentTarget as any).showPicker?.();
                } catch {}
              }}
              style={{ colorScheme: isDark ? 'dark' : 'light' }}
              className={`bg-transparent text-xs sm:text-sm font-semibold focus:outline-none cursor-pointer border-none ${
                isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'
              }`}
            />
          </div>
        </div>

        {/* Text Area with Clear Text Contrast */}
        <div className="relative group">
          <textarea
            ref={textareaRef}
            id="expense-textarea-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={3}
            placeholder='Contoh: "Tadi beli kopi 25rb, bensin 50rb, dan makan siang 30rb"'
            className={`w-full min-h-[112px] border rounded-xl px-4 py-3.5 text-sm sm:text-base leading-relaxed transition-all duration-200 resize-none font-normal focus:outline-none ${
              isDark
                ? 'bg-[#091310] border-[#1E352D] text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/25'
                : 'bg-white border-[#E2E8F0] text-[#0F172A] placeholder-[#64748B]/70 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20'
            }`}
          />

          {/* Voice Input Button */}
          {speechSupported && (
            <button
              type="button"
              id="btn-voice-dictation"
              onClick={toggleSpeechRecognition}
              className={`absolute right-3 bottom-3 p-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                isRecording
                  ? 'bg-rose-500 text-white animate-pulse'
                  : isDark
                  ? 'bg-[#111E1A] hover:bg-[#1E352D] text-[#F8FAFC] border border-[#1E352D]'
                  : 'bg-[#F8FAFC] hover:bg-slate-100 text-[#0F172A] border border-[#E2E8F0]'
              }`}
              title={isRecording ? 'Berhenti mendengarkan' : 'Dikte suara (bahasa Indonesia)'}
            >
              {isRecording ? (
                <MicOff className="w-4 h-4 text-white" />
              ) : (
                <Mic className={`w-4 h-4 ${isDark ? 'text-[#34D399]' : 'text-[#2563EB]'}`} />
              )}
            </button>
          )}
        </div>

        {/* Preset Examples */}
        <div className="space-y-2">
          <div
            className={`flex items-center gap-1.5 text-xs font-semibold ${
              isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            <span>Coba contoh kalimat santai (klik untuk memasukkan):</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESET_EXAMPLES.map((example, idx) => (
              <button
                key={idx}
                type="button"
                id={`btn-preset-example-${idx}`}
                onClick={() => handleApplyPreset(example)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all duration-200 text-left cursor-pointer font-medium ${
                  isDark
                    ? 'bg-[#091310]/70 hover:bg-[#1E352D]/70 text-[#F8FAFC] border-[#1E352D] hover:border-[#10B981]/50'
                    : 'bg-[#F8FAFC] hover:bg-blue-50 text-[#0F172A] border-[#E2E8F0] hover:border-[#2563EB]/40'
                }`}
              >
                &ldquo;{example}&rdquo;
              </button>
            ))}
          </div>
        </div>

        {/* Status Message Feedback */}
        {statusMessage && (
          <div
            className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 transition-all ${
              statusMessage.type === 'success'
                ? isDark
                  ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-300'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : isDark
                ? 'bg-rose-950/40 border-rose-700/60 text-rose-300'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
            )}
            <div className="flex-1 font-medium">{statusMessage.message}</div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-1 flex-wrap gap-3">
          <div className={`flex items-center gap-2 text-xs ${isDark ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
            <span className="hidden sm:inline">Tip: Tekan</span>
            <kbd
              className={`hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-mono border ${
                isDark
                  ? 'bg-[#091310] border-[#1E352D] text-[#F8FAFC]'
                  : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A] font-semibold'
              }`}
            >
              Ctrl + Enter
            </kbd>
            <span className="hidden sm:inline">untuk langsung simpan</span>
          </div>

          <div className="flex items-center gap-2.5 ml-auto w-full sm:w-auto">
            {text.trim().length > 0 && (
              <button
                type="button"
                id="btn-clear-textarea"
                onClick={() => setText('')}
                className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  isDark
                    ? 'border-[#1E352D] text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E352D]/60'
                    : 'border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <RotateCcw className="w-4 h-4 inline mr-1.5" />
                Reset
              </button>
            )}

            <button
              type="submit"
              id="btn-submit-expense"
              disabled={isLoading || !text.trim()}
              className={`min-h-[42px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2 rounded-lg font-bold text-sm transition-all duration-200 shadow-sm active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                isDark
                  ? 'bg-[#10B981] hover:bg-[#059669] text-[#041F15] shadow-emerald-500/20'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-blue-600/20'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Mengekstrak AI...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Ekstrak &amp; Simpan</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
