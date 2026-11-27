import React, { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";
import {
  Send, Bot, User, Upload, Plus, MessageSquare, StickyNote,
  Menu, X, Sparkles, Moon, Sun, Mic, Book, MicOff,
  Calendar, Calculator, BarChart3, FileText, File, Brain,
  ChevronLeft, ChevronRight, Delete, StickyNote as NoteIcon,
  Check, Trash2
} from "lucide-react";
import projectlogo from "../assets/Logo2.png";
import api from "../api";
import { useNavigate } from "react-router-dom";
import api, { API_BASE_URL } from "../api";

const API_BASE = `${API_BASE_URL}/genai`;

// ─────────────────────────────────────────────
// Mini Calculator
// ─────────────────────────────────────────────
function MiniCalculator({ isDarkMode }) {
  const [display, setDisplay] = useState("0");
  const [expr, setExpr] = useState("");

  const handle = (val) => {
    if (val === "C") { setDisplay("0"); setExpr(""); return; }
    if (val === "⌫") {
      setDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : "0");
      setExpr(prev => prev.slice(0, -1));
      return;
    }
    if (val === "=") {
      try {
        const result = Function('"use strict"; return (' + expr + ')')();
        const formatted = parseFloat(result.toFixed(10)).toString();
        setDisplay(formatted);
        setExpr(formatted);
      } catch { setDisplay("Error"); setExpr(""); }
      return;
    }
    const newExpr = expr === "Error" ? val : expr + val;
    setExpr(newExpr);
    setDisplay(newExpr || "0");
  };

  const btnClass = (v) => {
    const isOp = ["÷","×","-","+","="].includes(v);
    const isClear = v === "C";
    const base = `text-sm font-semibold rounded-lg py-2 transition-all duration-150 active:scale-95 `;
    if (v === "=") return base + "bg-gradient-to-r from-cyan-500 to-blue-500 text-white col-span-1";
    if (isClear) return base + (isDarkMode ? "bg-red-900/60 text-red-300 hover:bg-red-800/60" : "bg-red-100 text-red-600 hover:bg-red-200");
    if (isOp) return base + (isDarkMode ? "bg-blue-900/50 text-cyan-300 hover:bg-blue-800/50" : "bg-blue-100 text-blue-600 hover:bg-blue-200");
    return base + (isDarkMode ? "bg-slate-700/60 text-slate-200 hover:bg-slate-600/60" : "bg-slate-100 text-slate-700 hover:bg-slate-200");
  };

  const buttons = ["C","⌫","÷","×","7","8","9","-","4","5","6","+","1","2","3","=","0","."];

  return (
    <div className="space-y-2">
      <div className={`rounded-xl px-4 py-3 text-right font-mono text-lg font-bold truncate ${
        isDarkMode ? "bg-slate-800/70 text-slate-100" : "bg-slate-100 text-slate-800"
      }`}>
        {display}
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {buttons.map((b, i) => (
          <button
            key={i}
            onClick={() => handle(b === "÷" ? "/" : b === "×" ? "*" : b)}
            className={btnClass(b) + (b === "0" ? " col-span-2" : "")}
          >
            {b}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Mini Calendar
// ─────────────────────────────────────────────
function MiniCalendar({ isDarkMode }) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(today.getDate());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthName = viewDate.toLocaleString("default", { month: "long" });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prev = () => setViewDate(new Date(year, month - 1, 1));
  const next = () => setViewDate(new Date(year, month + 1, 1));

  const isToday = (d) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <button onClick={prev} className={`p-1 rounded-lg transition ${isDarkMode ? "hover:bg-slate-700" : "hover:bg-slate-200"}`}>
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-bold">{monthName} {year}</span>
        <button onClick={next} className={`p-1 rounded-lg transition ${isDarkMode ? "hover:bg-slate-700" : "hover:bg-slate-200"}`}>
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {["S","M","T","W","T","F","S"].map((d, i) => (
          <div key={i} className={`text-[10px] font-bold pb-1 ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>{d}</div>
        ))}
        {cells.map((d, i) => (
          <button
            key={i}
            onClick={() => d && setSelected(d)}
            disabled={!d}
            className={`text-xs rounded-lg py-1 transition-all duration-150 ${
              !d ? "invisible" :
              isToday(d)
                ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold"
                : selected === d
                ? isDarkMode ? "bg-slate-600 text-white" : "bg-slate-200 text-slate-800"
                : isDarkMode ? "hover:bg-slate-700 text-slate-300" : "hover:bg-slate-100 text-slate-600"
            }`}
          >
            {d}
          </button>
        ))}
      </div>
      {selected && (
        <p className={`text-center text-xs pt-1 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
          {new Date(year, month, selected).toDateString()}
        </p>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Mini Notes
// ─────────────────────────────────────────────
function MiniNotes({ isDarkMode }) {
  const [notes, setNotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem("quickNotes") || "[]"); } catch { return []; }
  });
  const [input, setInput] = useState("");

  const save = () => {
    if (!input.trim()) return;
    const updated = [{ id: Date.now(), text: input.trim() }, ...notes];
    setNotes(updated);
    localStorage.setItem("quickNotes", JSON.stringify(updated));
    setInput("");
  };

  const remove = (id) => {
    const updated = notes.filter(n => n.id !== id);
    setNotes(updated);
    localStorage.setItem("quickNotes", JSON.stringify(updated));
  };

  return (
    <div className="space-y-2 flex flex-col">
      <div className="flex gap-1.5">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && save()}
          placeholder="Quick note..."
          className={`flex-1 text-xs px-3 py-2 rounded-lg border focus:outline-none transition ${
            isDarkMode
              ? "bg-slate-800/60 border-slate-700 text-slate-200 placeholder-slate-500 focus:border-cyan-500"
              : "bg-white border-slate-300 text-slate-800 placeholder-slate-400 focus:border-blue-400"
          }`}
        />
        <button
          onClick={save}
          className="p-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
        >
          <Check size={14} />
        </button>
      </div>
      <div className="space-y-1.5 max-h-36 overflow-y-auto">
        {notes.length === 0 && (
          <p className={`text-xs text-center py-3 ${isDarkMode ? "text-slate-600" : "text-slate-400"}`}>No notes yet</p>
        )}
        {notes.map(n => (
          <div key={n.id} className={`flex items-start gap-2 p-2 rounded-lg text-xs ${
            isDarkMode ? "bg-slate-800/50 text-slate-300" : "bg-slate-50 text-slate-700"
          }`}>
            <span className="flex-1 leading-relaxed">{n.text}</span>
            <button onClick={() => remove(n.id)} className={`mt-0.5 flex-shrink-0 ${isDarkMode ? "text-slate-600 hover:text-red-400" : "text-slate-300 hover:text-red-500"}`}>
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main Home Component
// ─────────────────────────────────────────────
function Home() {
  const navigate = useNavigate();
  const [lastAIResponse, setLastAIResponse] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [user, setUser] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false);
  const [activeTool, setActiveTool] = useState("calculator");
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(localStorage.getItem("theme") === "dark");
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const rotatingWords = user
    ? [`Hello ${user.full_name}!`, "Welcome to Infinity"]
    : ["Hello!", "Welcome to Infinity"];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWordIndex((prev) => (prev + 1) % rotatingWords.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [rotatingWords.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/auth/me");
        setUser(res.data);
        if (res.data.avatar_url) {
          const avatarLink = `${API_BASE_URL}${res.data.avatar_url}`;
          setAvatarUrl(avatarLink);
          localStorage.setItem("avatar", avatarLink);
        }
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    const fetchSessions = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/sessions/${user.id}`);
        const data = await res.json();
        setSessions(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching chat sessions:", err);
      }
    };
    fetchSessions();
  }, [user]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !user?.id) { alert("Missing file or user ID"); return; }
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("user_id", user.id);
    try {
      const response = await fetch(`${API_BASE_URL}/upload`, { method: "POST", body: formData });
      if (!response.ok) throw new Error("Upload failed");
      const data = await response.json();
      const fileMsg = {
        type: "system",
        content: `📄 Document "${file.name}" uploaded successfully! You can now ask questions about it.`,
        file: { name: file.name, size: file.size, type: file.type }
      };
      setMessages((prev) => [...prev, fileMsg]);
      setUploadedFiles((prev) => [...prev, file.name]);
      alert("✅ File uploaded successfully!");
    } catch (error) {
      console.error("Upload failed:", error);
      setMessages((prev) => [...prev, { type: "system", content: "❌ Failed to upload document. Please try again." }]);
      alert("❌ Upload failed!");
    } finally {
      setUploading(false);
      e.target.value = null;
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }
  };

  const loadSessionMessages = async (sessionId) => {
    try {
      let activeSession = sessionId;
      if (!activeSession) {
        const res = await fetch(`${API_BASE_URL}/new_session`, { method: "POST" });
        const session = await res.json();
        activeSession = session.id;
        setCurrentSessionId(activeSession);
      }
      const res = await fetch(`${API_BASE_URL}/messages/${activeSession}`);
      const data = await res.json();
      const formatted = data.map((m) => ({ type: m.sender === "user" ? "user" : "assistant", content: m.message }));
      setMessages(formatted);
    } catch (err) {
      console.error("Error loading session messages:", err);
    }
  };

  const handleNewChat = async () => {
    const uid = user?.user_id || user?.id;
    if (!uid) { console.warn("User ID missing"); return; }
    try {
      const formData = new FormData();
      formData.append("user_id", uid);
      const res = await fetch(`${API_BASE_URL}/new_session`, { method: "POST", body: formData });
      const data = await res.json();
      if (!data.session_id) { console.error("No session ID returned:", data); return; }
      setCurrentSessionId(data.session_id);
      localStorage.setItem("session_id", data.session_id);
      setMessages([]);
      setUploadedFiles([]);
      setSessions((prev) => [{ id: data.session_id, title: data.title || "New Chat", date: "Just now" }, ...prev]);
    } catch (err) {
      console.error("Error creating new chat:", err);
    }
  };

  useEffect(() => {
    const savedSession = localStorage.getItem("session_id");
    if (savedSession) setCurrentSessionId(parseInt(savedSession));
  }, []);

  const handleSendMessage = async () => {
    const trimmedInput = inputValue.trim();
    if (!trimmedInput) return;
    if (!currentSessionId) {
      await handleNewChat();
      setTimeout(() => sendMessageWithSession(trimmedInput), 500);
      return;
    }
    sendMessageWithSession(trimmedInput);
  };

  const sendMessageWithSession = async (messageText) => {
    window.speechSynthesis.cancel();
    const userMsg = { type: "user", content: messageText };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    try {
      const payload = { session_id: currentSessionId, user_id: user.id, prompt: messageText };
      const res = await fetch(`${API_BASE_URL}/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      const botReply = data.answer || data.response || data.message || data.output || "⚠️ No response received.";
      const aiMsg = { type: "assistant", content: botReply };
      setMessages((prev) => [...prev, aiMsg]);
      setLastAIResponse(botReply);

if (voiceEnabled) {
    speakText(botReply);
}
      setSessions((prevSessions) => {
        const updated = [...prevSessions];
        const idx = updated.findIndex((s) => s.id === currentSessionId);
        if (idx >= 0) {
          updated[idx] = { ...updated[idx], title: messageText.length > 40 ? messageText.slice(0, 40) + "..." : messageText };
        } else {
          updated.unshift({ id: data.session_id || currentSessionId, title: messageText.length > 40 ? messageText.slice(0, 40) + "..." : messageText, created_at: new Date().toISOString() });
        }
        return updated;
      });
    } catch (err) {
      console.error("Error sending message:", err);
      setMessages((prev) => [...prev, { type: "assistant", content: "❌ Error connecting to AI backend. Please check your connection and try again." }]);
    }
  };

  const createNoteFromAI = async (noteContent) => {
    if (!user?.id) return;
    try {
      const payload = { user_id: user.id, content: noteContent };
      const res = await fetch(`${API_BASE_URL}/notes/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create note");
      const data = await res.json();
      console.log("Note created:", data);
      alert("✅ Note created successfully!");
    } catch (err) {
      console.error(err);
      alert("❌ Could not create note");
    }
  };

 useEffect(() => {
  if (!("webkitSpeechRecognition" in window)) {
    console.log("Speech Recognition not supported");
    return;
  }

  const recognition = new window.webkitSpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-IN";

  recognition.onstart = () => {
    console.log("🎤 Started");
    setIsListening(true);
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;

    console.log("Transcript:", transcript);

    setInputValue(transcript);
  };

  recognition.onerror = (event) => {
    console.log("Speech Error:", event.error);
    setIsListening(false);
  };

  recognition.onend = () => {
    console.log("🛑 Ended");
    setIsListening(false);
  };

  recognitionRef.current = recognition;
}, []);

const handleMicClick = () => {
  if (!recognitionRef.current) return;

   window.speechSynthesis.cancel();

  if (isListening) {
    recognitionRef.current.stop();
  } else {
    recognitionRef.current.start();
  }
};

  const speakText = (text) => {
  if (!window.speechSynthesis) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.rate = 1;
  utterance.pitch = 1;
  utterance.volume = 1;

  const voices = window.speechSynthesis.getVoices();

 const david = voices.find(
  v => v.name === "Microsoft David - English (United States)"
);

if (david) {
  utterance.voice = david;
}
  window.speechSynthesis.speak(utterance);
};

  // Right sidebar tools config
  const tools = [
    { id: "calculator", label: "Calculator", Icon: Calculator },
    { id: "calendar", label: "Calendar", Icon: Calendar },
    { id: "notes", label: "Notes", Icon: StickyNote },
  ];

  return (
    <div
      className={`flex h-screen relative overflow-hidden transition-colors duration-500 ${
        isDarkMode
          ? "bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-slate-100"
          : "bg-gradient-to-br from-slate-100 via-blue-50 to-slate-200 text-slate-900"
      }`}
    >
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ x: [0, 100, 0], y: [0, -50, 0], scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className={`absolute top-20 left-10 w-96 h-96 rounded-full blur-3xl ${isDarkMode ? "bg-cyan-500" : "bg-cyan-400"}`}
        />
        <motion.div
          animate={{ x: [0, -80, 0], y: [0, 60, 0], scale: [1, 1.3, 1], opacity: [0.15, 0.3, 0.15] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className={`absolute bottom-20 right-10 w-[500px] h-[500px] rounded-full blur-3xl ${isDarkMode ? "bg-purple-500" : "bg-purple-400"}`}
        />
        <motion.div
          animate={{ x: [0, 50, 0], y: [0, 80, 0], scale: [1, 1.4, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className={`absolute top-1/2 left-1/3 w-80 h-80 rounded-full blur-3xl ${isDarkMode ? "bg-pink-500" : "bg-pink-400"}`}
        />
      </div>

      {/* Grid pattern overlay */}
      <div className={`absolute inset-0 ${
        isDarkMode
          ? "bg-[linear-gradient(to_right,#1e3a8a15_1px,transparent_1px),linear-gradient(to_bottom,#1e3a8a15_1px,transparent_1px)]"
          : "bg-[linear-gradient(to_right,#3b82f615_1px,transparent_1px),linear-gradient(to_bottom,#3b82f615_1px,transparent_1px)]"
      } bg-[size:4rem_4rem] pointer-events-none`} />

      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideInReveal { 0% { opacity: 0; clip-path: inset(0 100% 0 0); } 100% { opacity: 1; clip-path: inset(0 0 0 0); } }
        @keyframes logoRotate { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .logo-hover { transition: transform 0.3s ease; }
        .logo-hover:hover { animation: logoRotate 0.8s ease-in-out; }
        .word-slide-in { animation: slideInReveal 1s ease-out; display: inline-block; }
        .fade-up { animation: fadeInUp 1s ease-out; }
      `}</style>

      {/* ── Left Sidebar ── */}
      <div
        className={`${sidebarOpen ? "w-64" : "w-0"} transition-all duration-300 flex flex-col overflow-hidden relative z-10 ${
          isDarkMode
            ? "bg-slate-900/70 backdrop-blur-xl border-r border-slate-700/50"
            : "bg-white/80 backdrop-blur-xl border-r border-slate-300/50"
        }`}
      >
        <div className={`p-4 border-b ${isDarkMode ? "border-slate-700/50" : "border-slate-300/50"}`}>
          <button
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
          >
            <Plus size={20} />
            New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className={`text-xs font-bold px-3 py-2 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            Recent Conversations
          </div>
          {Array.isArray(sessions) && sessions.map((conv) => (
            <button
              key={conv.id}
              onClick={() => loadSessionMessages(conv.id)}
              className={`w-full flex items-start gap-3 px-3 py-2 rounded-xl transition-all duration-200 ${
                currentSessionId === conv.id
                  ? isDarkMode ? "bg-slate-800/70 border-slate-600" : "bg-slate-200/70 border-slate-400"
                  : ""
              } ${
                isDarkMode
                  ? "hover:bg-slate-800/50 hover:border-slate-700 border border-transparent"
                  : "hover:bg-slate-100/50 hover:border-slate-300 border border-transparent"
              } text-left group`}
            >
              <MessageSquare size={18} className={`mt-1 transition-colors ${isDarkMode ? "text-slate-400 group-hover:text-cyan-400" : "text-slate-500 group-hover:text-blue-500"}`} />
              <div className="flex-1 min-w-0">
                <div className={`text-sm font-semibold truncate ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>{conv.title}</div>
                <div className={`text-xs truncate ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>{conv.snippet}</div>
                <div className={`text-[10px] mt-1 ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>{conv.date}</div>
              </div>
            </button>
          ))}
        </div>

        <div className={`p-3 space-y-2 border-t ${isDarkMode ? "border-slate-700/50" : "border-slate-300/50"}`}>
          {[
            { Icon: Brain, label: "Quiz", path: "/quiz" },
            { Icon: BarChart3, label: "Analytics", path: "/analytics" },
            { Icon: FileText, label: "Library", path: "/library" },
            { Icon: Book, label: "Dictionary", path: "/dictionary" },
          ].map(({ Icon, label, path }, i) => (
            <button
              key={i}
              onClick={() => path && navigate(path)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 ${
                isDarkMode
                  ? "hover:bg-slate-800/50 hover:border-slate-700 border border-transparent"
                  : "hover:bg-slate-100/50 hover:border-slate-300 border border-transparent"
              }`}
            >
              <Icon size={20} className={isDarkMode ? "text-slate-400" : "text-slate-600"} />
              <span className="text-sm font-medium">{label}</span>
            </button>
          ))}

          <div className={`pt-3 border-t ${isDarkMode ? "border-slate-700/50" : "border-slate-300/50"}`}>
            <button
              onClick={() => navigate("/profile")}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-300 ${
                isDarkMode
                  ? "hover:bg-slate-800/50 border border-slate-700/50 hover:border-slate-600"
                  : "hover:bg-slate-100/50 border border-slate-300/50 hover:border-slate-400"
              }`}
            >
              <img
                src={avatarUrl ? avatarUrl : `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.full_name || "User")}&background=random`}
                alt="User Avatar"
                className="w-10 h-10 rounded-full object-cover border-2 border-cyan-400/50"
              />
              <span className="text-sm font-semibold">{user?.full_name || "User"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Main Section ── */}
      <div className="flex-1 flex flex-col relative z-10 min-w-0">
        {/* Header */}
        <div className={`flex items-center justify-between gap-4 px-6 py-4 backdrop-blur-xl ${
          isDarkMode ? "bg-slate-900/70 border-b border-slate-700/50" : "bg-white/80 border-b border-slate-300/50"
        }`}>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`p-2 rounded-xl transition-all duration-300 ${
                isDarkMode
                  ? "hover:bg-slate-800/50 border border-slate-700/50 hover:border-slate-600"
                  : "hover:bg-slate-100/50 border border-slate-300/50 hover:border-slate-400"
              }`}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <img src={projectlogo} alt="Logo" className="w-12 h-12 object-contain" />
          </div>

          {uploadedFiles.length > 0 && (
            <div className="flex items-center gap-2">
              <File size={18} className={isDarkMode ? "text-cyan-400" : "text-blue-500"} />
              <span className="text-sm font-medium">
                {uploadedFiles.length} document{uploadedFiles.length > 1 ? "s" : ""} loaded
              </span>
            </div>
          )}

          {/* Right sidebar toggle in header */}
          <button
            onClick={() => setRightSidebarOpen(!rightSidebarOpen)}
            className={`p-2 rounded-xl transition-all duration-300 ${
              isDarkMode
                ? "hover:bg-slate-800/50 border border-slate-700/50 hover:border-slate-600"
                : "hover:bg-slate-0/0 border border-slate-300/50 hover:border-slate-400"
            }`}
            title="Quick Tools"
          >
            QuickTools
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-6 fade-up">
              <div className="relative">
                <img src={projectlogo} alt="Logo" className="w-28 h-28 logo-hover cursor-pointer" />
              </div>
              <h2 className="text-4xl font-bold">
                <span
                  key={currentWordIndex}
                  className={`pb-2 bg-clip-text text-transparent word-slide-in ${
                    isDarkMode
                      ? "bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400"
                      : "bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600"
                  }`}
                >
                  {rotatingWords[currentWordIndex]}
                </span>
              </h2>
              <p className={`text-lg max-w-xl ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                Start chatting or upload your documents to get AI-powered insights instantly.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-3xl mt-8">
                {[
                  { Icon: Upload, title: "Upload Documents", desc: "Supports PDF, DOCX, and TXT files." },
                  { Icon: Sparkles, title: "Get Summaries", desc: "AI-powered document analysis." },
                  { Icon: Brain, title: "Play Quizzes", desc: "Quick, fun, and brain-tickling quizzes just for you!." }
                ].map(({ Icon, title, desc }, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.05 }}
                    className={`p-6 rounded-2xl backdrop-blur-xl border transition-all duration-300 ${
                      isDarkMode
                        ? "bg-slate-900/70 border-slate-700/50 hover:border-slate-600"
                        : "bg-white/80 border-slate-300/50 hover:border-slate-400 shadow-lg"
                    }`}
                  >
                    <Icon className={isDarkMode ? "text-cyan-400 mb-4" : "text-blue-500 mb-4"} size={32} />
                    <h3 className={`font-bold mb-2 text-lg ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>{title}</h3>
                    <p className={`text-sm ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>{desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-6 fade-up">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-5 py-4 shadow-lg backdrop-blur-xl ${
                      msg.type === "user"
                        ? "bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 text-white border border-cyan-400/30"
                        : msg.type === "system"
                        ? isDarkMode
                          ? "bg-yellow-900/30 text-yellow-200 border border-yellow-700/50"
                          : "bg-yellow-50 text-yellow-800 border border-yellow-300/50"
                        : isDarkMode
                        ? "bg-slate-900/70 text-slate-100 border border-slate-700/50"
                        : "bg-white/80 text-slate-800 border border-slate-300/50"
                    }`}
                  >
                    {msg.type === "user" ? (
                      <div className="flex items-start gap-3">
                        <span className="flex-1">{msg.content}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-start gap-3">
                          <img src={projectlogo} className={`mt-1 flex-shrink-0 w-5 ${
                            msg.type === "system"
                              ? isDarkMode ? "text-yellow-400" : "text-yellow-600"
                              : isDarkMode ? "text-cyan-400" : "text-blue-500"
                          }`} />
                          <div className="flex-1">
                            <span>{msg.content}</span>
                            {msg.file && (
                              <div className={`mt-3 p-3 rounded-lg flex items-center gap-2 ${isDarkMode ? "bg-slate-800/50" : "bg-slate-100/50"}`}>
                                <File size={16} />
                                <span className="text-sm font-medium">{msg.file.name}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className={`p-6 backdrop-blur-xl ${
          isDarkMode ? "bg-slate-900/70 border-t border-slate-700/50" : "bg-white/80 border-t border-slate-300/50"
        }`}>
          <div className="max-w-3xl mx-auto flex gap-3 items-end">
            <label className="cursor-pointer">
              <input type="file" className="hidden" accept=".pdf,.docx,.txt" onChange={handleFileUpload} disabled={uploading} />
              <div className={`p-3 rounded-xl transition-all duration-300 hover:scale-110 ${uploading ? "opacity-50 cursor-not-allowed" : ""} ${
                isDarkMode ? "bg-slate-800/50 border border-slate-700 hover:border-slate-600" : "bg-slate-50 border border-slate-300 hover:border-slate-400"
              }`}>
                <Upload size={24} className={isDarkMode ? "text-cyan-400" : "text-blue-500"} />
              </div>
            </label>

            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask a question..."
              className={`flex-1 px-5 py-3 rounded-xl border focus:outline-none focus:ring-2 transition-all duration-300 ${
                isDarkMode
                  ? "bg-slate-800/50 border-slate-700 text-slate-100 placeholder-slate-500 focus:ring-cyan-400/50 focus:border-cyan-400"
                  : "bg-white/50 border-slate-300 text-slate-900 placeholder-slate-500 focus:ring-blue-500/50 focus:border-blue-500"
              }`}
            />

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleMicClick}
              className={`p-3 rounded-xl transition-all duration-300 shadow-lg ${
                isListening ? "bg-red-500 border border-red-400" : "bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 border border-cyan-400/30"
              }`}
            >
              {isListening ? <MicOff size={22} className="text-white" /> : <Mic size={22} className="text-white" />}
            </motion.button>
            
        

            <motion.button
              whileHover={{ scale: 1.1, boxShadow: "0 20px 40px rgba(6, 182, 212, 0.3)" }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSendMessage}
              disabled={!inputValue.trim()}
              className={`p-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 border border-cyan-400/30 shadow-lg transition-all duration-300 ${!inputValue.trim() ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <Send size={24} className="text-white" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* ── Right Sidebar ── */}
      <div
        className={`${rightSidebarOpen ? "w-85" : "w-0"} transition-all duration-300 flex flex-col overflow-hidden relative z-10 ${
          isDarkMode
            ? "bg-slate-900/70 backdrop-blur-xl border-l border-slate-700/50"
            : "bg-white/80 backdrop-blur-xl border-l border-slate-300/50"
        }`}
      >
        {/* Tool Tabs */}
        <div className={`flex border-b ${isDarkMode ? "border-slate-700/50" : "border-slate-300/50"}`}>
          {tools.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTool(id)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-semibold transition-all duration-200 ${
                activeTool === id
                  ? isDarkMode
                    ? "bg-slate-800/80 text-cyan-400 border-b-2 border-cyan-400"
                    : "bg-slate-100/80 text-blue-500 border-b-2 border-blue-500"
                  : isDarkMode
                  ? "text-slate-500 hover:text-slate-300 hover:bg-slate-800/40"
                  : "text-slate-400 hover:text-slate-600 hover:bg-slate-100/40"
              }`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tool Content */}
        <div className="flex-1 overflow-y-auto p-4">
          <motion.div
            key={activeTool}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {activeTool === "calculator" && <MiniCalculator isDarkMode={isDarkMode} />}
            {activeTool === "calendar" && <MiniCalendar isDarkMode={isDarkMode} />}
            {activeTool === "notes" && <MiniNotes isDarkMode={isDarkMode} />}
          </motion.div>
        </div>

        {/* Footer hint */}
        <div className={`px-4 py-3 border-t text-center ${isDarkMode ? "border-slate-700/50" : "border-slate-300/50"}`}>
          <span className={`text-[10px] ${isDarkMode ? "text-slate-600" : "text-slate-400"}`}>Quick Tools Panel</span>
        </div>
      </div>
    </div>
  );
}

export default Home;