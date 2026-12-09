import React, { useEffect, useMemo, useRef, useState } from "react";
import backgroundImage from "./assets/imagem de bg.jpeg";
import { listRecords, removeRecord, saveRecord } from "./storage.js";

const pageItems = [
  { id: "dashboard", label: "Início", icon: "home" },
  { id: "subjects", label: "Matérias", icon: "book" },
  { id: "materials", label: "Materiais", icon: "folder" },
  { id: "notes", label: "Anotações", icon: "note" },
  { id: "board", label: "Rascunhos", icon: "pencil" },
  { id: "calendar", label: "Agenda", icon: "calendar" },
  { id: "focus", label: "Foco", icon: "timer" },
  { id: "settings", label: "Configurações", icon: "settings" },
];
const initialStats = { id: "profile", xp: 0, sessions: 0, minutes: 0 };
const initialPreferences = {
  id: "preferences",
  theme: "dark",
  backgroundMode: "default",
  backgroundBlob: null,
  backgroundType: "image",
  backgroundName: "",
  backgroundFit: "cover",
};

const THEMES = [
  { id: "dark", label: "Escuro", sample: "theme-sample-dark", swatches: ["#151515", "#222222", "#f2f2f2"] },
  { id: "light", label: "Claro", sample: "theme-sample-light", swatches: ["#d3d3d3", "#f5f5f5", "#222222"] },
  { id: "ocean", label: "Oceano", sample: "theme-sample-ocean", swatches: ["#0b1e2e", "#155e75", "#5ec8e6"] },
  { id: "forest", label: "Floresta", sample: "theme-sample-forest", swatches: ["#0e1f16", "#1d4d33", "#7ed491"] },
  { id: "sunset", label: "Pôr do sol", sample: "theme-sample-sunset", swatches: ["#241610", "#7a3b1e", "#ff9a5c"] },
  { id: "lavender", label: "Lavanda", sample: "theme-sample-lavender", swatches: ["#1d1630", "#4c3a86", "#b79cff"] },
];
const THEME_IDS = THEMES.map((theme) => theme.id);

const BACKGROUND_FITS = [
  { id: "cover", label: "Cobrir", description: "Preenche a tela sem distorcer" },
  { id: "contain", label: "Ajustar", description: "Mostra a imagem inteira, sem cortar" },
  { id: "blur", label: "Preencher com desfoque", description: "Fundo desfocado + imagem inteira por cima" },
];
const BACKGROUND_FIT_IDS = BACKGROUND_FITS.map((fit) => fit.id);

function sortNotes(list) {
  return [...list].sort((a, b) => (Number(b.pinned) - Number(a.pinned)) || b.updatedAt.localeCompare(a.updatedAt));
}

const iconPaths = {
  home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 5.5v16M8 7h8M8 11h7" /></>,
  folder: <><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H10l2 2h7.5A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" /><path d="M3 9h18" /></>,
  note: <><path d="M6 3h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" /><path d="M14 3v5h5M9 12h6M9 16h4" /></>,
  pin: <><path d="M9 4h6l1 7 3 3v2H5v-2l3-3 1-7Z" /><path d="M12 16v5" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  pencil: <><path d="m14 5 5 5M4 20l4.3-.9L19 8.4a2.1 2.1 0 0 0-3-3L5.3 16.1 4 20Z" /></>,
  timer: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 1.5M9 2h6M12 2v3M18.5 6.5 20 5" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  upload: <><path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4" /></>,
  file: <><path d="M6 3h8l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M8 13h8M8 17h8" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  chevronLeft: <path d="m15 18-6-6 6-6" />,
  chevronRight: <path d="m9 18 6-6-6-6" />,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3" /></>,
  trophy: <><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4" /></>,
  play: <path d="m8 5 12 7-12 7z" />,
  pause: <><path d="M8 5h3v14H8zM15 5h3v14h-3z" /></>,
  rotate: <><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" /><path d="M3 3v5h5" /></>,
  check: <path d="m5 12 4 4L19 6" />,
};

function Icon({ name, size = 20 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[name]}
    </svg>
  );
}

function todayString() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDate(dateString, options = { day: "numeric", month: "long", year: "numeric" }) {
  if (!dateString) return "";
  return new Date(`${dateString}T12:00:00`).toLocaleDateString("pt-BR", options);
}

function formatDateTime(isoString) {
  if (!isoString) return "";
  return new Date(isoString).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

function App() {
  const [page, setPage] = useState("dashboard");
  const [subjects, setSubjects] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [events, setEvents] = useState([]);
  const [notes, setNotes] = useState([]);
  const [noteSearch, setNoteSearch] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteSubject, setNoteSubject] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [confirmDeleteNoteId, setConfirmDeleteNoteId] = useState(null);
  const [stats, setStats] = useState(initialStats);
  const [preferences, setPreferences] = useState(initialPreferences);
  const [customBackgroundUrl, setCustomBackgroundUrl] = useState("");
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [newSubjectName, setNewSubjectName] = useState("");
  const [pdfTitle, setPdfTitle] = useState("");
  const [pdfDescription, setPdfDescription] = useState("");
  const [pdfSubject, setPdfSubject] = useState("");
  const [pdfDate, setPdfDate] = useState(todayString());
  const [pdfFile, setPdfFile] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftSubject, setDraftSubject] = useState("");
  const [draftDate, setDraftDate] = useState(todayString());
  const [draftNotes, setDraftNotes] = useState("");
  const [selectedDraftId, setSelectedDraftId] = useState(null);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState(todayString());
  const [eventTime, setEventTime] = useState("09:00");
  const [eventDescription, setEventDescription] = useState("");
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const lastPoint = useRef(null);
  const fileInputRef = useRef(null);
  const backgroundInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      listRecords("materials"),
      listRecords("drafts"),
      listRecords("events"),
      listRecords("notes"),
      listRecords("stats"),
      listRecords("subjects"),
      listRecords("settings"),
    ]).then(([savedMaterials, savedDrafts, savedEvents, savedNotes, savedStats, savedSubjects, savedSettings]) => {
      if (!active) return;
      setMaterials(savedMaterials.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      setDrafts(savedDrafts.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      setEvents(savedEvents.sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)));
      setNotes(sortNotes(savedNotes));
      setSubjects(savedSubjects.sort((a, b) => a.name.localeCompare(b.name, "pt-BR")));
      if (savedStats[0]) setStats(savedStats[0]);
      if (savedSettings[0]) {
        const saved = savedSettings[0];
        setPreferences({
          ...initialPreferences,
          ...saved,
          theme: THEME_IDS.includes(saved.theme) ? saved.theme : "dark",
          backgroundMode: ["default", "none", "custom"].includes(saved.backgroundMode) ? saved.backgroundMode : "default",
          backgroundType: saved.backgroundType === "video" ? "video" : "image",
          backgroundFit: BACKGROUND_FIT_IDS.includes(saved.backgroundFit) ? saved.backgroundFit : "cover",
        });
      }
      setPreferencesLoaded(true);
    }).catch((storageError) => {
      if (active) {
        setError(`Falha ao carregar o banco local: ${storageError.message}`);
        setPreferencesLoaded(true);
      }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!(preferences.backgroundBlob instanceof Blob)) {
      setCustomBackgroundUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(preferences.backgroundBlob);
    setCustomBackgroundUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [preferences.backgroundBlob]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const intervalId = window.setInterval(() => {
      setSecondsLeft((remaining) => {
        if (remaining <= 1) {
          window.clearInterval(intervalId);
          setTimerRunning(false);
          const updated = { ...stats, xp: stats.xp + 25, sessions: stats.sessions + 1, minutes: stats.minutes + timerMinutes };
          setStats(updated);
          saveRecord("stats", updated).catch((storageError) => setError(`Falha ao salvar seu progresso: ${storageError.message}`));
          return 0;
        }
        return remaining - 1;
      });
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [timerRunning, stats, timerMinutes]);

  useEffect(() => {
    if (page !== "board" || !canvasRef.current || !selectedDraftId) return;
    const draft = drafts.find((item) => item.id === selectedDraftId);
    if (!draft?.image) return;
    const image = new Image();
    image.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const context = canvas.getContext("2d");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
    };
    image.src = draft.image;
  }, [page, selectedDraftId, drafts]);

  const filteredMaterials = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("pt-BR");
    return materials.filter((material) => `${material.title} ${material.description} ${material.subject}`.toLocaleLowerCase("pt-BR").includes(term));
  }, [materials, search]);

  const filteredNotes = useMemo(() => {
    const term = noteSearch.trim().toLocaleLowerCase("pt-BR");
    if (!term) return notes;
    return notes.filter((note) => `${note.title} ${note.body} ${note.subject}`.toLocaleLowerCase("pt-BR").includes(term));
  }, [notes, noteSearch]);

  const xpLevel = Math.floor(stats.xp / 100) + 1;
  const levelProgress = stats.xp % 100;
  const todayEvents = events.filter((event) => event.date === todayString());

  function report(errorMessage) {
    setError(errorMessage);
    window.setTimeout(() => setError(""), 6000);
  }

  async function addSubject(event) {
    event.preventDefault();
    const name = newSubjectName.trim();
    if (!name) return;
    if (subjects.some((subject) => subject.name.toLocaleLowerCase("pt-BR") === name.toLocaleLowerCase("pt-BR"))) {
      report("Essa matéria já está na sua lista.");
      return;
    }

    const subject = { id: crypto.randomUUID(), name, createdAt: new Date().toISOString() };
    try {
      await saveRecord("subjects", subject);
      setSubjects((current) => [...current, subject].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")));
      setPdfSubject(name);
      setDraftSubject(name);
      setNewSubjectName("");
    } catch (storageError) {
      report(`Não foi possível salvar a matéria: ${storageError.message}`);
    }
  }

  async function deleteSubject(subject) {
    try {
      await removeRecord("subjects", subject.id);
      setSubjects((current) => current.filter((item) => item.id !== subject.id));
      if (pdfSubject === subject.name) setPdfSubject("");
      if (draftSubject === subject.name) setDraftSubject("");
    } catch (storageError) {
      report(`Não foi possível remover a matéria: ${storageError.message}`);
    }
  }

  async function addPdf(event) {
    event.preventDefault();
    if (!pdfFile || (pdfFile.type !== "application/pdf" && !pdfFile.name.toLowerCase().endsWith(".pdf"))) {
      report("Selecione um arquivo PDF válido para continuar.");
      return;
    }
    const material = {
      id: crypto.randomUUID(),
      title: pdfTitle.trim(),
      description: pdfDescription.trim(),
      subject: pdfSubject,
      date: pdfDate,
      fileName: pdfFile.name,
      file: pdfFile,
      createdAt: new Date().toISOString(),
    };
    try {
      await saveRecord("materials", material);
      setMaterials((current) => [material, ...current]);
      setPdfTitle("");
      setPdfDescription("");
      setPdfDate(todayString());
      setPdfFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      report("PDF salvo neste dispositivo.");
    } catch (storageError) {
      report(`Não foi possível salvar o PDF localmente: ${storageError.message}`);
    }
  }

  async function openPdf(material) {
    try {
      const records = await listRecords("materials");
      const record = records.find((item) => item.id === material.id);
      if (!record?.file) throw new Error("O arquivo não foi encontrado no banco local.");
      const url = URL.createObjectURL(record.file);
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (storageError) {
      report(`Não foi possível abrir o PDF: ${storageError.message}`);
    }
  }

  async function deleteMaterial(id) {
    try {
      await removeRecord("materials", id);
      setMaterials((current) => current.filter((item) => item.id !== id));
    } catch (storageError) {
      report(`Não foi possível remover o PDF: ${storageError.message}`);
    }
  }

  function canvasPoint(event) {
    const canvas = canvasRef.current;
    const bounds = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * (canvas.width / bounds.width),
      y: (event.clientY - bounds.top) * (canvas.height / bounds.height),
    };
  }

  function startDrawing(event) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(event.pointerId);
    isDrawing.current = true;
    lastPoint.current = canvasPoint(event);
  }

  function draw(event) {
    if (!isDrawing.current || !canvasRef.current) return;
    const context = canvasRef.current.getContext("2d");
    const point = canvasPoint(event);
    context.beginPath();
    context.moveTo(lastPoint.current.x, lastPoint.current.y);
    context.lineTo(point.x, point.y);
    context.strokeStyle = "#191919";
    context.lineWidth = 3;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.stroke();
    lastPoint.current = point;
  }

  function stopDrawing() {
    isDrawing.current = false;
    lastPoint.current = null;
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }

  async function saveDraft(event) {
    event.preventDefault();
    if (!draftTitle.trim() || !canvasRef.current) return;
    const existing = drafts.find((draft) => draft.id === selectedDraftId);
    const draft = {
      id: selectedDraftId ?? crypto.randomUUID(),
      title: draftTitle.trim(),
      subject: draftSubject,
      date: draftDate,
      notes: draftNotes.trim(),
      image: canvasRef.current.toDataURL("image/png"),
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    try {
      await saveRecord("drafts", draft);
      setDrafts((current) => [draft, ...current.filter((item) => item.id !== draft.id)]);
      setSelectedDraftId(draft.id);
      report("Rascunho salvo com a data no seu dispositivo.");
    } catch (storageError) {
      report(`Não foi possível salvar o rascunho: ${storageError.message}`);
    }
  }

  function newDraft() {
    setSelectedDraftId(null);
    setDraftTitle("");
    setDraftSubject("");
    setDraftDate(todayString());
    setDraftNotes("");
    clearCanvas();
  }

  async function deleteDraft(id) {
    try {
      await removeRecord("drafts", id);
      setDrafts((current) => current.filter((draft) => draft.id !== id));
      if (selectedDraftId === id) newDraft();
    } catch (storageError) {
      report(`Não foi possível remover o rascunho: ${storageError.message}`);
    }
  }

  async function addEvent(event) {
    event.preventDefault();
    const appointment = {
      id: crypto.randomUUID(),
      title: eventTitle.trim(),
      date: eventDate,
      time: eventTime,
      description: eventDescription.trim(),
    };
    if (!appointment.title) return;
    try {
      await saveRecord("events", appointment);
      setEvents((current) => [...current, appointment].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)));
      setEventTitle("");
      setEventDescription("");
      setShowEventForm(false);
    } catch (storageError) {
      report(`Não foi possível salvar o compromisso: ${storageError.message}`);
    }
  }

  async function deleteEvent(id) {
    try {
      await removeRecord("events", id);
      setEvents((current) => current.filter((event) => event.id !== id));
    } catch (storageError) {
      report(`Não foi possível remover o compromisso: ${storageError.message}`);
    }
  }

  function resetNoteForm() {
    setEditingNoteId(null);
    setNoteTitle("");
    setNoteSubject("");
    setNoteBody("");
  }

  async function saveNote(event) {
    event.preventDefault();
    const title = noteTitle.trim();
    if (!title) {
      report("Dê um título para a anotação.");
      return;
    }
    const now = new Date().toISOString();
    const existing = notes.find((note) => note.id === editingNoteId);
    const note = {
      id: editingNoteId ?? crypto.randomUUID(),
      title,
      subject: noteSubject,
      body: noteBody.trim(),
      pinned: existing?.pinned ?? false,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    try {
      await saveRecord("notes", note);
      setNotes((current) => sortNotes([note, ...current.filter((item) => item.id !== note.id)]));
      resetNoteForm();
      report("Anotação salva.");
    } catch (storageError) {
      report(`Não foi possível salvar a anotação: ${storageError.message}`);
    }
  }

  function editNote(note) {
    setEditingNoteId(note.id);
    setNoteTitle(note.title);
    setNoteSubject(note.subject ?? "");
    setNoteBody(note.body ?? "");
  }

  async function togglePinNote(note) {
    const updated = { ...note, pinned: !note.pinned };
    try {
      await saveRecord("notes", updated);
      setNotes((current) => sortNotes(current.map((item) => (item.id === note.id ? updated : item))));
    } catch (storageError) {
      report(`Não foi possível fixar a anotação: ${storageError.message}`);
    }
  }

  async function deleteNote(note) {
    if (confirmDeleteNoteId !== note.id) {
      setConfirmDeleteNoteId(note.id);
      window.setTimeout(() => setConfirmDeleteNoteId((current) => (current === note.id ? null : current)), 4000);
      return;
    }
    setConfirmDeleteNoteId(null);
    try {
      await removeRecord("notes", note.id);
      setNotes((current) => current.filter((item) => item.id !== note.id));
      if (editingNoteId === note.id) resetNoteForm();
    } catch (storageError) {
      report(`Não foi possível remover a anotação: ${storageError.message}`);
    }
  }

  function startNewTimer() {
    setTimerRunning(false);
    setSecondsLeft(timerMinutes * 60);
  }

  async function savePreferences(changes) {
    const updated = { ...preferences, ...changes, id: "preferences" };
    try {
      await saveRecord("settings", updated);
      setPreferences(updated);
      report("Configurações salvas neste dispositivo.");
    } catch (storageError) {
      report(`Não foi possível salvar as configurações: ${storageError.message}`);
    }
  }

  function chooseBackground(mode) {
    if (mode === "custom" && !preferences.backgroundBlob) {
      backgroundInputRef.current?.click();
      return;
    }
    savePreferences({ backgroundMode: mode });
  }

  async function uploadBackground(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const extension = file.name.match(/\.[^.]+$/)?.[0].toLowerCase();
    const imageExtensions = [".avif", ".gif", ".jpeg", ".jpg", ".png", ".webp"];
    const videoExtensions = [".m4v", ".mov", ".mp4", ".ogv", ".webm"];
    const isImage = file.type.startsWith("image/") || imageExtensions.includes(extension);
    const isVideo = file.type.startsWith("video/") || videoExtensions.includes(extension);
    if (!isImage && !isVideo) {
      report("Selecione uma imagem, GIF ou vídeo compatível.");
      return;
    }
    const maxSize = (isVideo ? 75 : 25) * 1024 * 1024;
    if (file.size > maxSize) {
      report(`O arquivo precisa ter no máximo ${isVideo ? 75 : 25} MB.`);
      return;
    }
    await savePreferences({
      backgroundMode: "custom",
      backgroundBlob: file,
      backgroundType: isVideo ? "video" : "image",
      backgroundName: file.name,
    });
  }

  const titleForPage = pageItems.find((item) => item.id === page)?.label ?? "Início";
  const hasVideoBackground = preferences.backgroundMode === "custom"
    && preferences.backgroundType === "video"
    && Boolean(customBackgroundUrl);
  const backgroundValue = preferences.backgroundMode === "none"
    ? "none"
    : preferences.backgroundMode === "custom"
      ? (customBackgroundUrl && preferences.backgroundType !== "video" ? `url("${customBackgroundUrl}")` : "none")
      : `url("${backgroundImage}")`;

  return (
    <div className={`app-shell theme-${preferences.theme} ${hasVideoBackground ? "has-video-background" : ""}`} data-theme={preferences.theme} data-background-fit={preferences.backgroundFit} style={{ "--background-image": backgroundValue }}>
      {hasVideoBackground && (
        <video
          aria-hidden="true"
          autoPlay
          className="background-video"
          loop
          muted
          onError={() => report("Este vídeo não pode ser reproduzido neste navegador. Tente um arquivo MP4 ou WebM.")}
          playsInline
          src={customBackgroundUrl}
          tabIndex={-1}
        />
      )}
      <aside className="sidebar" aria-label="Navegação principal">
        <button className="brand-mark" aria-label="Ir para início" onClick={() => setPage("dashboard")} title="Organiza">
          <span>o.</span>
        </button>
        <nav className="icon-nav">
          {pageItems.map((item) => (
            <button
              aria-label={item.label}
              aria-current={page === item.id ? "page" : undefined}
              className={`nav-icon ${page === item.id ? "active" : ""}`}
              key={item.id}
              onClick={() => setPage(item.id)}
              title={item.label}
              type="button"
            >
              <Icon name={item.icon} size={20} />
              {item.id === "materials" && materials.length > 0 && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <span className="level-mini" title={`${stats.xp} pontos de experiência`}>{xpLevel}</span>
          <span className="avatar-mini" title="Seu espaço">JD</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar glass-panel">
          <div className="topbar-title"><span className="status-dot" /> Meu espaço <span className="slash">/</span> {titleForPage}</div>
          <label className="search-box">
            <Icon name="search" size={16} />
            <input aria-label="Buscar materiais" onChange={(event) => setSearch(event.target.value)} placeholder="Buscar materiais..." value={search} />
          </label>
        </header>

        <div className="page-content page-enter" key={page}>
          {page === "dashboard" && (
            <>
              <section className="welcome-row">
                <div>
                  <p className="eyebrow">{new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }).toUpperCase()}</p>
                  <h1>Seu espaço de estudos<span className="title-dot">.</span></h1>
                  <p className="welcome-copy">Organize suas ideias. Um dia de cada vez.</p>
                </div>
                <button className="light-button" onClick={() => setPage("materials")} type="button"><Icon name="upload" size={17} /> Adicionar PDF</button>
              </section>
              <section className="stats-grid">
                <article className="glass-panel stat-card stagger-item" style={{ animationDelay: "0ms" }}><span className="stat-label">MATERIAIS</span><strong>{materials.length}</strong><span className="stat-caption">PDFs na sua biblioteca</span></article>
                <article className="glass-panel stat-card stagger-item" style={{ animationDelay: "70ms" }}><span className="stat-label">TEMPO DE FOCO</span><strong>{stats.minutes}<small> min</small></strong><span className="stat-caption">{stats.sessions} sessões concluídas</span></article>
                <article className="glass-panel stat-card stagger-item" style={{ animationDelay: "140ms" }}><span className="stat-label">SEU NÍVEL</span><strong>{xpLevel}<small> nível</small></strong><div className="xp-track"><span style={{ width: `${levelProgress}%` }} /></div><span className="stat-caption">{levelProgress}/100 XP para o próximo</span></article>
              </section>
              <ResizablePanels className="dashboard-grid" defaultSize={58} min={36} max={75}>
                <article className="glass-panel dashboard-card">
                  <div className="section-heading"><div><p className="eyebrow">BIBLIOTECA</p><h2>Materiais recentes</h2></div><button className="quiet-button" onClick={() => setPage("materials")} type="button">Ver todos <Icon name="arrow" size={15} /></button></div>
                  {materials.length ? <div className="compact-list">{materials.slice(0, 4).map((material) => <button className="compact-row" key={material.id} onClick={() => openPdf(material)} type="button"><span className="file-mark"><Icon name="file" size={17} /></span><span className="compact-copy"><strong>{material.title}</strong><small>{material.subject} · {formatDate(material.date, { day: "numeric", month: "short" })}</small></span><Icon name="arrow" size={15} /></button>)}</div> : <EmptyState icon="folder" title="Sua biblioteca está vazia" body="Adicione o primeiro PDF para organizar seus estudos." action="Adicionar PDF" onClick={() => setPage("materials")} />}
                </article>
                <article className="glass-panel dashboard-card">
                  <div className="section-heading"><div><p className="eyebrow">HOJE</p><h2>Agenda</h2></div><button className="quiet-button" onClick={() => setPage("calendar")} type="button">Calendário <Icon name="arrow" size={15} /></button></div>
                  {todayEvents.length ? <div className="compact-list">{todayEvents.map((event) => <div className="agenda-row" key={event.id}><time>{event.time}</time><span className="agenda-mark" /><span><strong>{event.title}</strong><small>{event.description || "Compromisso de estudo"}</small></span></div>)}</div> : <EmptyState icon="calendar" title="Dia livre por enquanto" body="Planeje sua próxima sessão de estudo." action="Abrir agenda" onClick={() => setPage("calendar")} />}
                </article>
              </ResizablePanels>
              <section className="glass-panel subjects-preview">
                <div className="section-heading">
                  <div><p className="eyebrow">ORGANIZAÇÃO</p><h2>Matérias</h2></div>
                  <button className="quiet-button" onClick={() => setPage("subjects")} type="button">Gerenciar <Icon name="arrow" size={15} /></button>
                </div>
                {subjects.length ? (
                  <div className="subject-chip-list">
                    {subjects.map((subject) => <span className="subject-chip" key={subject.id}><Icon name="book" size={15} />{subject.name}</span>)}
                  </div>
                ) : (
                  <EmptyState icon="book" title="Adicione suas matérias" body="Sua lista começa vazia. Crie as matérias que você estuda para organizar seus PDFs e rascunhos." action="Adicionar matéria" onClick={() => setPage("subjects")} />
                )}
              </section>
              <section className="glass-panel quick-focus">
                <span className="focus-symbol"><Icon name="timer" size={21} /></span>
                <div><p className="eyebrow">SEU PRÓXIMO PASSO</p><h2>Hora de focar?</h2><p>Uma sessão concluída rende 25 pontos de experiência.</p></div>
                <button className="light-button" onClick={() => setPage("focus")} type="button"><Icon name="play" size={15} /> Começar sessão</button>
              </section>
            </>
          )}

          {page === "subjects" && (
            <section className="page-section">
              <PageHeading eyebrow="SUA ORGANIZAÇÃO" title="Matérias" subtitle="Comece com uma lista vazia e adicione só as matérias que você estuda." />
              <ResizablePanels className="subjects-layout" defaultSize={36} min={25} max={55}>
                <form className="glass-panel subject-form" onSubmit={addSubject}>
                  <span className="upload-icon"><Icon name="book" size={20} /></span>
                  <p className="eyebrow">NOVA MATÉRIA</p>
                  <h2>O que você está estudando?</h2>
                  <label className="form-field"><span>Nome da matéria</span><input autoComplete="off" onChange={(event) => setNewSubjectName(event.target.value)} placeholder="Ex.: Química orgânica" required value={newSubjectName} /></label>
                  <button className="light-button full-button" type="submit"><Icon name="plus" size={17} /> Adicionar matéria</button>
                </form>
                <section className="subjects-list-panel">
                  <div className="library-heading"><div><h2>Minhas matérias</h2><p>{subjects.length} {subjects.length === 1 ? "matéria" : "matérias"} cadastradas</p></div></div>
                  {subjects.length ? (
                    <div className="subject-list">
                      {subjects.map((subject) => {
                        const materialCount = materials.filter((material) => material.subject === subject.name).length;
                        const draftCount = drafts.filter((draft) => draft.subject === subject.name).length;
                        return (
                          <article className="glass-panel subject-item" key={subject.id}>
                            <span className="subject-item-icon"><Icon name="book" size={19} /></span>
                            <div className="subject-item-copy"><strong>{subject.name}</strong><span>{materialCount} PDFs · {draftCount} rascunhos</span></div>
                            <button aria-label={`Remover matéria ${subject.name}`} className="icon-button" onClick={() => deleteSubject(subject)} title="Remover matéria" type="button"><Icon name="trash" size={16} /></button>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="glass-panel subjects-empty">
                      <EmptyState icon="book" title="Sua lista está limpa" body="As matérias que você adicionar vão aparecer aqui." />
                    </div>
                  )}
                  <p className="subjects-note">Remover uma matéria não apaga os PDFs nem os rascunhos já salvos.</p>
                </section>
              </ResizablePanels>
            </section>
          )}

          {page === "materials" && (
            <section className="page-section">
              <PageHeading eyebrow="SUA BIBLIOTECA" title="Materiais" subtitle="Guarde PDFs com nome, matéria, descrição e data." />
              <ResizablePanels className="materials-layout" defaultSize={38} min={28} max={57}>
                <form className="glass-panel upload-card" onSubmit={addPdf}>
                  <div className="section-heading"><div><p className="eyebrow">ADICIONAR À BIBLIOTECA</p><h2>Novo PDF</h2></div><span className="upload-icon"><Icon name="upload" size={20} /></span></div>
                  <label className="form-field"><span>Arquivo PDF</span><input accept="application/pdf,.pdf" onChange={(event) => setPdfFile(event.target.files?.[0] ?? null)} ref={fileInputRef} required type="file" /><small>{pdfFile?.name ?? "Somente arquivos PDF ficam salvos neste dispositivo."}</small></label>
                  <label className="form-field"><span>Nome do material</span><input onChange={(event) => setPdfTitle(event.target.value)} placeholder="Ex.: Aula 03 — Citologia" required value={pdfTitle} /></label>
                  <label className="form-field"><span>Descrição</span><textarea onChange={(event) => setPdfDescription(event.target.value)} placeholder="Anotações rápidas sobre o conteúdo..." rows="3" value={pdfDescription} /></label>
                  <div className="form-row">
                    <label className="form-field"><span>Matéria</span><select onChange={(event) => setPdfSubject(event.target.value)} value={pdfSubject}><option value="">Sem matéria</option>{subjects.map((subject) => <option key={subject.id} value={subject.name}>{subject.name}</option>)}</select></label>
                    <label className="form-field"><span>Data</span><input onChange={(event) => setPdfDate(event.target.value)} required type="date" value={pdfDate} /></label>
                  </div>
                  <button className="light-button full-button" type="submit"><Icon name="plus" size={17} /> Salvar material</button>
                </form>
                <div className="library-column">
                  <div className="library-heading"><div><h2>Minha biblioteca</h2><p>{filteredMaterials.length} {filteredMaterials.length === 1 ? "arquivo" : "arquivos"} salvos localmente</p></div><label className="compact-search"><Icon name="search" size={15} /><input aria-label="Filtrar biblioteca" onChange={(event) => setSearch(event.target.value)} placeholder="Filtrar..." value={search} /></label></div>
                  <div className="library-list">
                    {filteredMaterials.length ? filteredMaterials.map((material) => (
                      <article className="glass-panel library-item" key={material.id}>
                        <button className="file-mark large" onClick={() => openPdf(material)} title="Abrir PDF" type="button"><Icon name="file" size={20} /></button>
                        <button className="library-copy" onClick={() => openPdf(material)} type="button"><strong>{material.title}</strong><span>{material.subject || "Sem matéria"} <i>·</i> {formatDate(material.date, { day: "numeric", month: "short", year: "numeric" })}</span>{material.description && <small>{material.description}</small>}</button>
                        <button aria-label={`Remover ${material.title}`} className="icon-button" onClick={() => deleteMaterial(material.id)} title="Remover" type="button"><Icon name="trash" size={16} /></button>
                      </article>
                    )) : <EmptyState icon="file" title={search ? "Nenhum PDF encontrado" : "Nenhum material salvo"} body={search ? "Tente buscar usando outro termo." : "Envie seu primeiro arquivo PDF ao lado."} />}
                  </div>
                </div>
              </ResizablePanels>
            </section>
          )}

          {page === "notes" && (
            <section className="page-section">
              <PageHeading eyebrow="SUAS ANOTAÇÕES" title="Anotações" subtitle="Escreva resumos, lembretes e ideias, e fixe as mais importantes." />
              <ResizablePanels className="notes-layout" defaultSize={38} min={28} max={57}>
                <form className="glass-panel note-form" onSubmit={saveNote}>
                  <div className="section-heading"><div><p className="eyebrow">{editingNoteId ? "EDITANDO ANOTAÇÃO" : "NOVA ANOTAÇÃO"}</p><h2>{editingNoteId ? "Editar anotação" : "Escrever anotação"}</h2></div><span className="upload-icon"><Icon name="note" size={20} /></span></div>
                  <label className="form-field"><span>Título</span><input onChange={(event) => setNoteTitle(event.target.value)} placeholder="Ex.: Resumo da aula de biologia" required value={noteTitle} /></label>
                  <label className="form-field"><span>Matéria</span><select onChange={(event) => setNoteSubject(event.target.value)} value={noteSubject}><option value="">Sem matéria</option>{subjects.map((subject) => <option key={subject.id} value={subject.name}>{subject.name}</option>)}</select></label>
                  <label className="form-field"><span>Conteúdo</span><textarea onChange={(event) => setNoteBody(event.target.value)} placeholder="Escreva sua anotação aqui..." rows="7" value={noteBody} /></label>
                  <button className="light-button full-button" type="submit"><Icon name="check" size={16} /> {editingNoteId ? "Salvar alterações" : "Salvar anotação"}</button>
                  {editingNoteId && <button className="quiet-button note-cancel-button" onClick={resetNoteForm} type="button">Cancelar edição</button>}
                </form>
                <div className="library-column">
                  <div className="library-heading"><div><h2>Minhas anotações</h2><p>{notes.length} {notes.length === 1 ? "anotação" : "anotações"} salvas · {notes.filter((note) => note.pinned).length} fixadas</p></div><label className="compact-search"><Icon name="search" size={15} /><input aria-label="Buscar anotações" onChange={(event) => setNoteSearch(event.target.value)} placeholder="Buscar..." value={noteSearch} /></label></div>
                  <div className="notes-list">
                    {filteredNotes.length ? filteredNotes.map((note, index) => (
                      <article className="glass-panel note-card stagger-item" key={note.id} style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}>
                        <div className="note-card-head">
                          <div className="note-card-title"><strong>{note.title}</strong>{note.subject && <span className="note-subject">{note.subject}</span>}</div>
                          {note.pinned && <span className="pinned-badge"><Icon name="pin" size={12} /> Fixada</span>}
                        </div>
                        <p className="note-body">{note.body || "Sem conteúdo."}</p>
                        <div className="note-card-footer">
                          <small>Atualizada em {formatDateTime(note.updatedAt)}</small>
                          <span className="note-actions">
                            <button aria-label={note.pinned ? `Desafixar ${note.title}` : `Fixar ${note.title}`} aria-pressed={note.pinned} className={`icon-button ${note.pinned ? "note-pinned" : ""}`} onClick={() => togglePinNote(note)} title={note.pinned ? "Desafixar" : "Fixar"} type="button"><Icon name="pin" size={15} /></button>
                            <button aria-label={`Editar ${note.title}`} className="icon-button" onClick={() => editNote(note)} title="Editar" type="button"><Icon name="pencil" size={15} /></button>
                            <button aria-label={`Remover ${note.title}`} className={`icon-button note-delete-button ${confirmDeleteNoteId === note.id ? "confirming" : ""}`} onClick={() => deleteNote(note)} title={confirmDeleteNoteId === note.id ? "Clique de novo para confirmar" : "Remover"} type="button">{confirmDeleteNoteId === note.id ? "Excluir?" : <Icon name="trash" size={15} />}</button>
                          </span>
                        </div>
                      </article>
                    )) : <EmptyState icon="note" title={noteSearch ? "Nenhuma anotação encontrada" : "Nenhuma anotação ainda"} body={noteSearch ? "Tente buscar por outro termo." : "Escreva sua primeira anotação ao lado."} />}
                  </div>
                </div>
              </ResizablePanels>
            </section>
          )}

          {page === "board" && (
            <section className="page-section">
              <PageHeading eyebrow="ANOTAÇÕES DE AULA" title="Rascunhos" subtitle="Desenhe, faça cálculos e salve suas anotações com a data." />
              <ResizablePanels className="board-layout" defaultSize={74} min={52} max={86}>
                <form className="glass-panel board-card" onSubmit={saveDraft}>
                  <div className="board-toolbar">
                    <label className="form-field"><span>Nome do rascunho</span><input onChange={(event) => setDraftTitle(event.target.value)} placeholder="Ex.: Cálculos da aula" required value={draftTitle} /></label>
                    <label className="form-field"><span>Matéria</span><select onChange={(event) => setDraftSubject(event.target.value)} value={draftSubject}><option value="">Sem matéria</option>{subjects.map((subject) => <option key={subject.id} value={subject.name}>{subject.name}</option>)}</select></label>
                    <label className="form-field"><span>Data da aula</span><input onChange={(event) => setDraftDate(event.target.value)} required type="date" value={draftDate} /></label>
                    <button aria-label="Limpar quadro" className="icon-button clear-button" onClick={clearCanvas} title="Limpar quadro" type="button"><Icon name="rotate" size={17} /></button>
                  </div>
                  <div className="canvas-wrap">
                    <canvas
                      aria-label="Quadro de desenho para anotações"
                      height="650"
                      onPointerCancel={stopDrawing}
                      onPointerDown={startDrawing}
                      onPointerMove={draw}
                      onPointerUp={stopDrawing}
                      ref={canvasRef}
                      width="1200"
                    />
                    {!selectedDraftId && <CanvasInitializer canvasRef={canvasRef} />}
                  </div>
                  <label className="form-field notes-field"><span>Anotações em texto <small>(opcional)</small></span><textarea onChange={(event) => setDraftNotes(event.target.value)} placeholder="Escreva observações para acompanhar o desenho..." rows="2" value={draftNotes} /></label>
                  <div className="board-footer"><span>Use o mouse, touch ou caneta para desenhar.</span><button className="light-button" type="submit"><Icon name="check" size={16} /> Salvar rascunho</button></div>
                </form>
                <aside className="glass-panel saved-drafts">
                  <div className="section-heading"><div><p className="eyebrow">ARQUIVO DE AULAS</p><h2>Salvos</h2></div><span className="count-pill">{drafts.length}</span></div>
                  {drafts.length ? <div className="draft-list">{drafts.map((draft) => <article className={`draft-item ${selectedDraftId === draft.id ? "selected" : ""}`} key={draft.id}><button className="draft-open" onClick={() => { setSelectedDraftId(draft.id); setDraftTitle(draft.title); setDraftSubject(draft.subject ?? ""); setDraftDate(draft.date); setDraftNotes(draft.notes); }} type="button"><img alt="" src={draft.image} /><span><strong>{draft.title}</strong><small>{draft.subject || "Sem matéria"} · {formatDate(draft.date, { day: "numeric", month: "short" })}</small></span></button><button aria-label={`Remover ${draft.title}`} className="icon-button" onClick={() => deleteDraft(draft.id)} title="Remover" type="button"><Icon name="trash" size={15} /></button></article>)}</div> : <EmptyState icon="pencil" title="Seus rascunhos aparecem aqui" body="Salve suas anotações ao terminar a aula." />}
                  <button className="new-draft-button" onClick={newDraft} type="button"><Icon name="plus" size={16} /> Novo rascunho</button>
                </aside>
              </ResizablePanels>
            </section>
          )}

          {page === "calendar" && (
            <section className="page-section">
              <PageHeading eyebrow="PLANEJAMENTO" title="Agenda" subtitle="Organize aulas, provas e seus horários de estudo." />
              <ResizablePanels className="calendar-layout" defaultSize={62} min={40} max={78}>
                <section className="glass-panel calendar-card">
                  <div className="calendar-toolbar"><div><p className="eyebrow">CALENDÁRIO</p><h2>{calendarMonth.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</h2></div><div className="calendar-controls"><button aria-label="Mês anterior" className="icon-button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))} type="button"><Icon name="chevronLeft" size={17} /></button><button aria-label="Próximo mês" className="icon-button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))} type="button"><Icon name="chevronRight" size={17} /></button></div></div>
                  <CalendarGrid month={calendarMonth} events={events} />
                </section>
                <aside className="glass-panel agenda-card">
                  <div className="section-heading"><div><p className="eyebrow">SEUS COMPROMISSOS</p><h2>Próximos</h2></div><button aria-label="Adicionar compromisso" className="icon-button" onClick={() => setShowEventForm((show) => !show)} type="button"><Icon name={showEventForm ? "close" : "plus"} size={17} /></button></div>
                  {showEventForm && <form className="event-form" onSubmit={addEvent}><label className="form-field"><span>Nome</span><input onChange={(event) => setEventTitle(event.target.value)} placeholder="Ex.: Revisão de física" required value={eventTitle} /></label><div className="form-row"><label className="form-field"><span>Data</span><input onChange={(event) => setEventDate(event.target.value)} required type="date" value={eventDate} /></label><label className="form-field"><span>Hora</span><input onChange={(event) => setEventTime(event.target.value)} required type="time" value={eventTime} /></label></div><label className="form-field"><span>Descrição</span><input onChange={(event) => setEventDescription(event.target.value)} placeholder="Opcional" value={eventDescription} /></label><button className="light-button full-button" type="submit">Salvar compromisso</button></form>}
                  <div className="upcoming-list">{events.filter((event) => event.date >= todayString()).slice(0, 8).map((event) => <article className="upcoming-item" key={event.id}><div className="upcoming-date"><strong>{new Date(`${event.date}T12:00:00`).getDate()}</strong><span>{formatDate(event.date, { month: "short" })}</span></div><div className="upcoming-copy"><strong>{event.title}</strong><span>{event.time}{event.description ? ` · ${event.description}` : ""}</span></div><button aria-label={`Remover ${event.title}`} className="icon-button" onClick={() => deleteEvent(event.id)} type="button"><Icon name="trash" size={15} /></button></article>)}</div>
                  {!events.some((event) => event.date >= todayString()) && !showEventForm && <EmptyState icon="calendar" title="Agenda livre" body="Adicione uma aula, prova ou sessão de estudo." />}
                </aside>
              </ResizablePanels>
            </section>
          )}

          {page === "focus" && (
            <section className="page-section focus-page">
              <PageHeading eyebrow="MODO CONCENTRAÇÃO" title="Foco" subtitle="Faça uma pausa nas distrações e avance no seu ritmo." />
              <ResizablePanels className="focus-layout" defaultSize={62} min={42} max={78}>
                <section className={`glass-panel timer-card ${timerRunning ? "timer-running" : ""}`}>
                  <p className="eyebrow">SESSÃO DE ESTUDO</p>
                  <div aria-live="polite" className="timer-display">{String(Math.floor(secondsLeft / 60)).padStart(2, "0")}<span>:</span>{String(secondsLeft % 60).padStart(2, "0")}</div>
                  <p className="timer-caption">{timerRunning ? "Você está indo muito bem. Continue!" : secondsLeft === 0 ? "Sessão concluída. Bom trabalho!" : "Um pouco de foco já faz diferença."}</p>
                  <div className="timer-presets">{[25, 50].map((minutes) => <button className={timerMinutes === minutes ? "selected" : ""} key={minutes} onClick={() => { setTimerMinutes(minutes); setTimerRunning(false); setSecondsLeft(minutes * 60); }} type="button">{minutes} min</button>)}</div>
                  <div className="timer-actions"><button className="light-button timer-main-button" onClick={() => { if (secondsLeft === 0) setSecondsLeft(timerMinutes * 60); setTimerRunning((running) => !running); }} type="button"><Icon name={timerRunning ? "pause" : "play"} size={17} /> {timerRunning ? "Pausar" : "Começar foco"}</button><button aria-label="Reiniciar temporizador" className="icon-button" onClick={startNewTimer} title="Reiniciar" type="button"><Icon name="rotate" size={17} /></button></div>
                </section>
                <aside className="focus-side">
                  <section className="glass-panel xp-card"><span className="trophy-icon"><Icon name="trophy" size={21} /></span><p className="eyebrow">SUA JORNADA</p><strong>Nível {xpLevel}</strong><span className="xp-total">{stats.xp} XP acumulados</span><div className="xp-track"><span style={{ width: `${levelProgress}%` }} /></div><small>{100 - levelProgress} XP para o próximo nível</small></section>
                  <section className="glass-panel streak-card"><p className="eyebrow">CONQUISTAS</p><h2>Pequenos passos,<br />grandes resultados.</h2><div className="achievement-row"><span className="achievement-check"><Icon name={stats.sessions > 0 ? "check" : "clock"} size={15} /></span><span><strong>Primeira sessão</strong><small>{stats.sessions > 0 ? "Conquista desbloqueada" : "Complete uma sessão de foco"}</small></span></div><div className="achievement-row"><span className="achievement-check"><Icon name={stats.minutes >= 120 ? "check" : "clock"} size={15} /></span><span><strong>2 horas de foco</strong><small>{stats.minutes >= 120 ? "Conquista desbloqueada" : `${Math.max(0, 120 - stats.minutes)} min restantes`}</small></span></div></section>
                </aside>
              </ResizablePanels>
            </section>
          )}

          {page === "settings" && (
            <section className="page-section settings-page">
              <PageHeading eyebrow="PREFERÊNCIAS" title="Configurações" subtitle="Personalize a aparência do seu espaço de estudos." />
              <div className="settings-grid">
                <section className="glass-panel settings-card">
                  <p className="eyebrow">APARÊNCIA</p>
                  <h2>Tema</h2>
                  <p className="settings-description">Escolha como a plataforma aparece neste dispositivo.</p>
                  <div className="theme-choices">
                    {THEMES.map((theme) => (
                      <button
                        aria-pressed={preferences.theme === theme.id}
                        className={`theme-choice ${preferences.theme === theme.id ? "selected" : ""}`}
                        disabled={!preferencesLoaded}
                        key={theme.id}
                        onClick={() => savePreferences({ theme: theme.id })}
                        type="button"
                      >
                        <span className={`theme-sample ${theme.sample}`}><i /><i /><i /></span>
                        <span className="theme-swatches">{theme.swatches.map((color) => <i key={color} style={{ background: color }} />)}</span>
                        <strong>{theme.label}</strong>
                        <span className="choice-indicator">{preferences.theme === theme.id ? <Icon name="check" size={13} /> : null}</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="glass-panel settings-card">
                  <p className="eyebrow">PLANO DE FUNDO</p>
                  <h2>Mídia de fundo</h2>
                  <p className="settings-description">Escolha uma imagem, GIF ou vídeo, ou deixe o fundo sem mídia.</p>
                  <div className="background-choices">
                    <button
                      aria-pressed={preferences.backgroundMode === "default"}
                      className={`background-choice ${preferences.backgroundMode === "default" ? "selected" : ""}`}
                      disabled={!preferencesLoaded}
                      onClick={() => chooseBackground("default")}
                      type="button"
                    >
                      <span className="background-preview default-preview" style={{ backgroundImage: `linear-gradient(0deg, rgb(0 0 0 / 40%), transparent), url("${backgroundImage}")` }} />
                      <strong>Imagem original</strong>
                      <span>Plano de fundo padrão</span>
                    </button>
                    <button
                      aria-pressed={preferences.backgroundMode === "none"}
                      className={`background-choice ${preferences.backgroundMode === "none" ? "selected" : ""}`}
                      disabled={!preferencesLoaded}
                      onClick={() => chooseBackground("none")}
                      type="button"
                    >
                      <span className="background-preview no-image-preview"><span>Sem imagem</span></span>
                      <strong>Sem imagem</strong>
                      <span>Manter apenas a cor do tema</span>
                    </button>
                    <button
                      aria-pressed={preferences.backgroundMode === "custom"}
                      className={`background-choice ${preferences.backgroundMode === "custom" ? "selected" : ""}`}
                      disabled={!preferencesLoaded}
                      onClick={() => chooseBackground("custom")}
                      type="button"
                    >
                      {customBackgroundUrl && preferences.backgroundType === "video"
                        ? <span className="background-preview video-preview"><Icon name="play" size={18} /><small>Vídeo selecionado</small></span>
                        : customBackgroundUrl
                          ? <span className="background-preview custom-preview" style={{ backgroundImage: `linear-gradient(0deg, rgb(0 0 0 / 45%), transparent), url("${customBackgroundUrl}")` }} />
                        : <span className="background-preview upload-preview"><Icon name="upload" size={20} /></span>}
                      <strong>{preferences.backgroundName || "Sua imagem"}</strong>
                      <span>{customBackgroundUrl ? "Mídia salva neste dispositivo" : "Escolher imagem, GIF ou vídeo"}</span>
                    </button>
                  </div>
                  <input accept="image/*,video/*" aria-hidden="true" className="visually-hidden" onChange={uploadBackground} ref={backgroundInputRef} tabIndex={-1} type="file" />
                  <button className="quiet-button upload-background-button" disabled={!preferencesLoaded} onClick={() => backgroundInputRef.current?.click()} type="button">
                    <Icon name="upload" size={15} /> {customBackgroundUrl ? "Trocar mídia" : "Enviar imagem, GIF ou vídeo"}
                  </button>
                  <div className="background-fit-group">
                    <p className="eyebrow">AJUSTE DO FUNDO</p>
                    <p className="settings-description">Escolha como a imagem ou o vídeo se encaixa na tela. No celular, o fundo rola junto com a página para não cortar a imagem.</p>
                    <div className="background-fit-choices">
                      {BACKGROUND_FITS.map((fit) => (
                        <button
                          aria-pressed={preferences.backgroundFit === fit.id}
                          className={`fit-choice ${preferences.backgroundFit === fit.id ? "selected" : ""}`}
                          disabled={!preferencesLoaded}
                          key={fit.id}
                          onClick={() => savePreferences({ backgroundFit: fit.id })}
                          type="button"
                        >
                          <strong>{fit.label}</strong>
                          <span>{fit.description}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            </section>
          )}
          <footer className="page-footer">Seus dados ficam salvos neste dispositivo.</footer>
        </div>
      </main>
      {error && <div className="toast" role="status"><span>{error}</span><button aria-label="Fechar aviso" onClick={() => setError("")} type="button"><Icon name="close" size={15} /></button></div>}
    </div>
  );
}

function ResizablePanels({ children, className = "", defaultSize, min, max }) {
  const [firstSize, setFirstSize] = useState(defaultSize);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 790px)").matches);
  const containerRef = useRef(null);
  const dragging = useRef(false);
  const [firstPanel, secondPanel] = React.Children.toArray(children);
  const orientation = isMobile ? "vertical" : "horizontal";

  useEffect(() => {
    const breakpoint = window.matchMedia("(max-width: 790px)");
    const updateLayout = () => setIsMobile(breakpoint.matches);
    breakpoint.addEventListener("change", updateLayout);
    return () => breakpoint.removeEventListener("change", updateLayout);
  }, []);

  function startResize(event) {
    if (isMobile) return;
    event.preventDefault();
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function resize(event) {
    if (!dragging.current || !containerRef.current) return;
    const bounds = containerRef.current.getBoundingClientRect();
    const handleSize = event.currentTarget.getBoundingClientRect().width;
    const availableWidth = bounds.width - handleSize;
    if (availableWidth <= 0) return;
    const position = event.clientX - bounds.left - handleSize / 2;
    const nextSize = Math.max(min, Math.min(max, (position / availableWidth) * 100));
    setFirstSize(nextSize);
  }

  function stopResize(event) {
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function resizeWithKeyboard(event) {
    const decreaseKey = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
    const increaseKey = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
    if (event.key === decreaseKey) {
      event.preventDefault();
      setFirstSize((size) => Math.max(min, size - 2));
    } else if (event.key === increaseKey) {
      event.preventDefault();
      setFirstSize((size) => Math.min(max, size + 2));
    }
  }

  return (
    <div
      className={`resizable-panels ${orientation} ${className}`}
      ref={containerRef}
      style={{ "--first-pane-size": `${firstSize}%` }}
    >
      <div className="resizable-pane">{firstPanel}</div>
      <button
        aria-label="Redimensionar painéis"
        aria-orientation={orientation}
        aria-valuemax={max}
        aria-valuemin={min}
        aria-valuenow={Math.round(firstSize)}
        className="resize-handle"
        onKeyDown={resizeWithKeyboard}
        onPointerCancel={stopResize}
        onPointerDown={startResize}
        onPointerMove={resize}
        onPointerUp={stopResize}
        role="separator"
        type="button"
      >
        <span className="resize-grip" />
      </button>
      <div className="resizable-pane">{secondPanel}</div>
    </div>
  );
}

function PageHeading({ eyebrow, title, subtitle }) {
  return <header className="page-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}<span className="title-dot">.</span></h1><p className="welcome-copy">{subtitle}</p></header>;
}

function EmptyState({ icon, title, body, action, onClick }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name={icon} size={19} /></span><strong>{title}</strong><span>{body}</span>{action && <button className="quiet-button" onClick={onClick} type="button">{action} <Icon name="arrow" size={14} /></button>}</div>;
}

function CanvasInitializer({ canvasRef }) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }, [canvasRef]);
  return null;
}

function CalendarGrid({ month, events }) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const offset = (firstDay.getDay() + 6) % 7;
  const cells = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  while (cells.length % 7) cells.push(null);
  const today = todayString();
  return <div className="calendar-grid"><div className="weekday-row">{["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"].map((day) => <span key={day}>{day}</span>)}</div><div className="days-grid">{cells.map((day, index) => {
    if (!day) return <span aria-hidden="true" className="day-cell empty-day" key={`empty-${index}`} />;
    const date = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const dayEvents = events.filter((event) => event.date === date);
    return <span className={`day-cell ${date === today ? "today" : ""}`} key={date}><span>{day}</span>{dayEvents.length > 0 && <i title={`${dayEvents.length} compromisso(s)`} />}</span>;
  })}</div></div>;
}

export default App;
