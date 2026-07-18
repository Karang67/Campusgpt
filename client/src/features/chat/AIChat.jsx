import React, { useState, useEffect, useRef, useCallback } from "react";
import { MessageSquare, Send, Bot, User, Volume2, Sparkles, Mic, Plus, Trash2, X, ChevronRight, FileText, Loader2 } from "lucide-react";
import { useAuthStore } from "../../store/authStore.js";
import { chatApi } from "../../services/api.js";
import api from "../../lib/axios.js";
import toast from "react-hot-toast";

// ─── Markdown-like renderer (simple, no extra deps) ──────────────────────────
function MessageContent({ content }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, i) => {
        if (line.startsWith("### ")) return <h3 key={i} className="font-bold text-base mt-2">{line.slice(4)}</h3>;
        if (line.startsWith("## ")) return <h2 key={i} className="font-bold text-lg mt-3">{line.slice(3)}</h2>;
        if (line.startsWith("# ")) return <h1 key={i} className="font-bold text-xl mt-3">{line.slice(2)}</h1>;
        if (line.startsWith("- ") || line.startsWith("* ")) return <div key={i} className="flex gap-2"><span className="text-indigo-400 shrink-0 mt-0.5">•</span><span>{line.slice(2)}</span></div>;
        if (/^\d+\.\s/.test(line)) return <div key={i} className="flex gap-2"><span className="text-indigo-400 shrink-0 font-semibold">{line.match(/^\d+/)[0]}.</span><span>{line.replace(/^\d+\.\s/, "")}</span></div>;
        if (line.startsWith("**") && line.endsWith("**")) return <p key={i} className="font-bold">{line.slice(2, -2)}</p>;
        if (line.trim() === "") return <div key={i} className="h-1" />;
        // Bold inline
        const boldParts = line.split(/\*\*(.*?)\*\*/g);
        return (
          <p key={i}>
            {boldParts.map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}
          </p>
        );
      })}
    </div>
  );
}

export default function AIChat() {
  const { user } = useAuthStore();
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [playingMsgIndex, setPlayingMsgIndex] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const currentAudioRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        await uploadVoice(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      toast.success("Voice recording started...");
    } catch (err) {
      console.error(err);
      toast.error("Failed to access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const uploadVoice = async (blob) => {
    setIsTranscribing(true);
    const formData = new FormData();
    formData.append("audio", blob, "audio.webm");

    try {
      const token = localStorage.getItem("token");
      const res = await api.post("/chat/voice", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      const text = res.data.data?.transcript || "";
      if (text.trim()) {
        setInput((prev) => (prev ? `${prev} ${text}` : text));
        toast.success("Speech transcribed successfully!");
      } else {
        toast.error("No speech detected.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to transcribe speech");
    } finally {
      setIsTranscribing(false);
    }
  };

  const playTTS = async (text, index) => {
    if (playingMsgIndex === index) {
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }
      setPlayingMsgIndex(null);
      return;
    }

    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
    }

    setPlayingMsgIndex(index);
    try {
      const res = await api.post("/ai/tts", { text }, { responseType: "blob" });
      const blob = new Blob([res.data], { type: "audio/mpeg" });
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      currentAudioRef.current = audio;

      audio.onended = () => {
        setPlayingMsgIndex(null);
        currentAudioRef.current = null;
      };

      await audio.play();
    } catch (err) {
      console.error(err);
      toast.error("Failed to play audio text-to-speech");
      setPlayingMsgIndex(null);
    }
  };

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  // Load sessions
  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadSessions = async () => {
    try {
      const res = await chatApi.getSessions();
      setSessions(res.data.data.sessions);
    } catch {
      toast.error("Failed to load chat sessions");
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const startNewSession = async () => {
    try {
      const res = await chatApi.createSession({ title: "New Chat" });
      const session = res.data.data.session;
      setSessions((prev) => [session, ...prev]);
      setCurrentSession(session);
      setMessages([
        {
          role: "assistant",
          content: "Hello! I'm CampusGPT, your AI assistant powered by your university's documents. Ask me anything about syllabi, exam schedules, attendance policies, or any academic topic! 🎓",
        },
      ]);
    } catch {
      toast.error("Failed to create session");
    }
  };

  const loadSession = async (session) => {
    setCurrentSession(session);
    try {
      const res = await chatApi.getSession(session._id);
      const msgs = res.data.data.session.messages || [];
      if (msgs.length === 0) {
        setMessages([{
          role: "assistant",
          content: "Hello! I'm CampusGPT — ask me anything about your university! 🎓",
        }]);
      } else {
        setMessages(msgs);
      }
    } catch {
      toast.error("Failed to load session");
    }
  };

  const deleteSession = async (e, sessionId) => {
    e.stopPropagation();
    try {
      await chatApi.deleteSession(sessionId);
      setSessions((prev) => prev.filter((s) => s._id !== sessionId));
      if (currentSession?._id === sessionId) {
        setCurrentSession(null);
        setMessages([]);
      }
    } catch {
      toast.error("Failed to delete session");
    }
  };

  // ─── Send message with SSE streaming ─────────────────────────────────────────
  const handleSend = useCallback(async (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || isStreaming || !currentSession) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setIsStreaming(true);

    // Add placeholder for streaming
    setMessages((prev) => [...prev, { role: "assistant", content: "", isStreaming: true, citations: [] }]);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1"}/chat/sessions/${currentSession._id}/message`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ content: text }),
          signal: abortRef.current?.signal,
        }
      );

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";
      let citations = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter((l) => l.startsWith("data: "));

        for (const line of lines) {
          try {
            const parsed = JSON.parse(line.slice(6));
            if (parsed.type === "citations") {
              citations = parsed.citations || [];
              setMessages((prev) => {
                const copy = [...prev];
                copy[copy.length - 1] = { ...copy[copy.length - 1], citations };
                return copy;
              });
            } else if (parsed.type === "chunk") {
              fullContent += parsed.content;
              setMessages((prev) => {
                const copy = [...prev];
                copy[copy.length - 1] = { ...copy[copy.length - 1], content: fullContent, isStreaming: true };
                return copy;
              });
            } else if (parsed.type === "done") {
              setMessages((prev) => {
                const copy = [...prev];
                copy[copy.length - 1] = { role: "assistant", content: fullContent, citations, isStreaming: false };
                return copy;
              });
              // Update session title if first message
              if (sessions.find((s) => s._id === currentSession._id)?.title === "New Chat") {
                const newTitle = text.slice(0, 55) + (text.length > 55 ? "..." : "");
                setSessions((prev) => prev.map((s) => s._id === currentSession._id ? { ...s, title: newTitle } : s));
              }
            } else if (parsed.type === "error") {
              throw new Error(parsed.message);
            }
          } catch (parseErr) {
            // ignore parse errors for partial chunks
          }
        }
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        toast.error("AI service error: " + err.message);
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = {
            role: "assistant",
            content: "Sorry, I encountered an error. Please check your API key and try again.",
            isStreaming: false,
            error: true,
          };
          return copy;
        });
      }
    } finally {
      setIsStreaming(false);
    }
  }, [input, isStreaming, currentSession, sessions]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestedQuestions = [
    "What is the minimum attendance required for exams?",
    "When is the next semester exam schedule?",
    "What are the grading criteria for lab courses?",
    "Explain the syllabus for Data Structures",
  ];

  return (
    <div className="h-[calc(100vh-7rem)] flex rounded-2xl overflow-hidden border border-white/5 bg-[#0a0a14]">

      {/* ─── Session Sidebar ─────────────────────────────────────── */}
      <div className="w-64 border-r border-white/5 hidden lg:flex flex-col">
        <div className="p-4 border-b border-white/5">
          <button
            onClick={startNewSession}
            className="w-full py-2.5 bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-400 border border-indigo-500/20 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition"
          >
            <Plus className="h-4 w-4" /> New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {isLoadingSessions ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 text-indigo-400 animate-spin" />
            </div>
          ) : sessions.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-6">No conversations yet</p>
          ) : (
            sessions.map((session) => (
              <div
                key={session._id}
                onClick={() => loadSession(session)}
                className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition text-sm ${
                  currentSession?._id === session._id
                    ? "bg-indigo-600/10 text-indigo-400 border border-indigo-500/20"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-60" />
                  <span className="truncate text-xs">{session.title}</span>
                </div>
                <button
                  onClick={(e) => deleteSession(e, session._id)}
                  className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-red-400 transition shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* User info */}
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="h-6 w-6 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-[10px]">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <span className="truncate">{user?.name}</span>
          </div>
        </div>
      </div>

      {/* ─── Main Chat Area ──────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {!currentSession ? (
          // Welcome screen
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="h-16 w-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6">
              <Sparkles className="h-8 w-8 text-indigo-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Ask CampusGPT anything</h2>
            <p className="text-gray-400 text-sm mb-8 max-w-md">
              I'm powered by your university's documents. Ask about syllabi, exam dates, attendance rules, or any academic topic.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl w-full mb-8">
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  onClick={async () => {
                    await startNewSession();
                  }}
                  className="text-left px-4 py-3 bg-white/3 hover:bg-white/6 border border-white/8 rounded-xl text-sm text-gray-300 transition"
                >
                  {q}
                </button>
              ))}
            </div>
            <button
              onClick={startNewSession}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl font-semibold text-sm transition shadow-lg shadow-indigo-600/20"
            >
              Start New Conversation
            </button>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div className="h-14 border-b border-white/5 px-5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-indigo-400" />
                <span className="text-sm font-semibold truncate max-w-[200px]">
                  {currentSession.title || "AI Chat"}
                </span>
                {isStreaming && (
                  <span className="flex items-center gap-1.5 text-xs text-indigo-400">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Thinking...
                  </span>
                )}
              </div>
              <button
                onClick={() => { setCurrentSession(null); setMessages([]); }}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-3 max-w-3xl ${msg.role === "user" ? "ml-auto flex-row-reverse" : ""}`}>
                  <div className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 border ${
                    msg.role === "user"
                      ? "bg-indigo-600/15 border-indigo-500/20 text-indigo-400"
                      : msg.error
                      ? "bg-red-500/10 border-red-500/20 text-red-400"
                      : "bg-white/5 border-white/10 text-gray-300"
                  }`}>
                    {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div className="space-y-2 min-w-0">
                    <div className={`p-4 rounded-2xl border ${
                      msg.role === "user"
                        ? "bg-indigo-600/10 border-indigo-500/20 text-indigo-100 rounded-tr-none"
                        : msg.error
                        ? "bg-red-500/10 border-red-500/20 text-red-300 rounded-tl-none"
                        : "bg-white/[0.04] border-white/5 text-gray-200 rounded-tl-none"
                    }`}>
                      {msg.role === "user" ? (
                        <p className="text-sm">{msg.content}</p>
                      ) : msg.content ? (
                        <MessageContent content={msg.content} />
                      ) : (
                        // Streaming dots
                        <div className="flex items-center gap-1.5 py-1">
                          <span className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                          <span className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                          <span className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
                      )}
                    </div>

                     {/* Action toolbar (TTS + Citations) */}
                     <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                       {msg.role === "assistant" && msg.content && (
                         <button
                           type="button"
                           onClick={() => playTTS(msg.content, idx)}
                           className={`text-[10px] px-2 py-1 bg-white/5 border border-white/10 rounded-md flex items-center gap-1.5 transition ${
                             playingMsgIndex === idx
                               ? "text-indigo-400 border-indigo-500/20 bg-indigo-500/5"
                               : "text-gray-400 hover:text-white"
                           }`}
                         >
                           {playingMsgIndex === idx ? (
                             <>
                               <span className="flex gap-0.5 items-center h-3">
                                 <span className="h-2 w-0.5 bg-indigo-400 animate-pulse" />
                                 <span className="h-3 w-0.5 bg-indigo-400 animate-pulse [animation-delay:0.2s]" />
                                 <span className="h-1.5 w-0.5 bg-indigo-400 animate-pulse [animation-delay:0.4s]" />
                               </span>
                               Playing...
                             </>
                           ) : (
                             <>
                               <Volume2 className="h-3 w-3" />
                               Listen
                             </>
                           )}
                         </button>
                       )}
                       {msg.citations?.length > 0 && (
                         <>
                           <span className="text-[10px] text-gray-500 font-medium ml-1">Sources:</span>
                           {msg.citations.map((c, cIdx) => (
                             <span key={cIdx} className="text-[10px] px-2 py-1 bg-white/5 border border-white/10 text-gray-400 rounded-md flex items-center gap-1">
                               <FileText className="h-3 w-3 text-indigo-400" />
                               {c.documentTitle || c.documentName}
                               {c.relevanceScore && <span className="text-gray-600">· {c.relevanceScore}%</span>}
                             </span>
                           ))}
                         </>
                       )}
                     </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-white/5 bg-[#0b0b16]">
              <form onSubmit={handleSend} className="flex gap-3 items-end">
                <div className="flex-1 relative flex items-center">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    className="w-full bg-[#07070f] border border-white/10 rounded-xl pl-4 pr-12 py-3.5 text-sm focus:outline-none focus:border-indigo-500 placeholder-gray-500 transition resize-none text-white"
                    placeholder={isRecording ? "Listening... click mic to stop speak." : "Ask CampusGPT anything... (Enter to send)"}
                    disabled={isRecording}
                    style={{ maxHeight: "120px", overflowY: "auto" }}
                  />
                  <button
                    type="button"
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={isTranscribing}
                    className={`absolute right-3 p-2 rounded-lg transition ${
                      isRecording
                        ? "bg-red-500 text-white animate-pulse"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {isTranscribing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mic className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={isStreaming || !input.trim() || isRecording}
                  className="p-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition shadow-lg shadow-indigo-600/20"
                >
                  {isStreaming ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <Send className="h-4.5 w-4.5" />}
                </button>
              </form>
              <p className="text-[10px] text-gray-600 mt-2 text-center">
                CampusGPT can make mistakes. Verify important information with official sources.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
