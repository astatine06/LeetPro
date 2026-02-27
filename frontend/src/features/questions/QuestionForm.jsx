import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useDashboardData } from "../../hooks/useDashboardData";
import { useTheme } from "../../context/ThemeContext";
import { api } from "../../services/api";
import "./QuestionForm.css";

// --- Sub-Components ---

const QuestionRow = ({
    q,
    note,
    hasVoiceNote,
    isRecording,
    onToggleStar,
    onRemove,
    onEditNote,
    onManageVoice
}) => (
    <div key={q.id} className="question-row">
        <div className="grid-item question-item">
            <Link to={`/question/${q.id}`} className="question-link">
                {q.title} <span className={`difficulty-badge ${q.difficulty.toLowerCase()}`}>{q.difficulty}</span>
            </Link>
        </div>
        <div className="grid-item notes-item">
            <button className="icon-button" onClick={() => onEditNote(q.id, note)}>
                {note ? '✎' : '+'}
            </button>
        </div>
        <div className="grid-item voice-item">
            <button
                className={`icon-button ${isRecording ? 'recording' : ''} ${hasVoiceNote ? 'has-note' : ''}`}
                onClick={() => onManageVoice(q.id)}
                title={hasVoiceNote ? "Manage Voice Note" : "Record Voice Note"}
            >
                {isRecording ? '⏹' : (hasVoiceNote ? '🎙️' : '🎤')}
            </button>
        </div>
        <div className="grid-item star-item">
            <button className={`star-icon ${q.isStarred ? 'filled' : ''}`} onClick={() => onToggleStar(q.id)}>
                {q.isStarred ? "★" : "☆"}
            </button>
        </div>
        <div className="grid-item remove-item">
            <button className="delete-button" onClick={() => onRemove(q.id)}>×</button>
        </div>
    </div>
);

const NoteModal = ({ isOpen, currentText, onSave, onCancel, onChange }) => (
    <AnimatePresence>
        {isOpen && (
            <div className="modal-overlay">
                <motion.div className="note-editor-card glass-panel" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                    <h3>Notes for Question</h3>
                    <textarea
                        className="note-textarea"
                        value={currentText}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder="Your notes..."
                        autoFocus
                    />
                    <div className="note-actions">
                        <button onClick={onCancel}>Cancel</button>
                        <button onClick={onSave} className="save-btn">Save Note</button>
                    </div>
                </motion.div>
            </div>
        )}
    </AnimatePresence>
);

const VoiceModal = ({ isOpen, questionId, onDelete, onClose }) => {
    const [audioUrl, setAudioUrl] = React.useState(null);
    const [isFetching, setIsFetching] = React.useState(false);

    React.useEffect(() => {
        if (isOpen && questionId) {
            const fetchAudio = async () => {
                try {
                    setIsFetching(true);
                    const blob = await api.getBlob(`/voice-note/${questionId}`);
                    const url = URL.createObjectURL(blob);
                    setAudioUrl(url);
                } catch (err) {
                    console.error("Failed to fetch voice note:", err);
                } finally {
                    setIsFetching(false);
                }
            };
            fetchAudio();
        }
        return () => {
            if (audioUrl) URL.revokeObjectURL(audioUrl);
            setAudioUrl(null);
        };
    }, [isOpen, questionId]);

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="modal-overlay">
                    <motion.div className="voice-player-card glass-panel" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <h3>Voice Note</h3>
                        {isFetching ? (
                            <div style={{ margin: '20px' }}>Loading audio...</div>
                        ) : audioUrl ? (
                            <audio controls src={audioUrl} autoPlay />
                        ) : (
                            <div style={{ margin: '20px', color: 'var(--danger)' }}>Failed to load audio</div>
                        )}
                        <div className="note-actions" style={{ marginTop: '20px' }}>
                            <button className="delete-button-secondary" onClick={() => onDelete(questionId)}>Delete</button>
                            <button onClick={onClose}>Close</button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

// --- Main Component ---

function QuestionForm() {
    const { darkMode } = useTheme();
    const {
        questions, setQuestions,
        notes, setNotes,
        voiceNotes, setVoiceNotes,
        isLoading,
        refreshData
    } = useDashboardData();

    const [showInput, setShowInput] = useState(false);
    const [questionInput, setQuestionInput] = useState("");
    const [editingNote, setEditingNote] = useState({ isOpen: false, questionId: null, currentText: '' });
    const [recordingId, setRecordingId] = useState(null);
    const [voicePlayer, setVoicePlayer] = useState({ isOpen: false, questionId: null });

    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);

    // Logic Handlers
    const handleSubmit = async () => {
        if (!questionInput.trim()) return;
        try {
            const match = questionInput.match(/(?:leetcode\.com|leetcode\.cn)\/problems\/([\w-]+)\/?/i);
            if (!match?.[1]) {
                alert("Invalid LeetCode URL.");
                return;
            }
            const data = await api.get(`/fetch-question/${match[1]}`);
            const newQuestion = {
                url: `https://leetcode.com/problems/${match[1]}/`,
                title: data.title,
                difficulty: data.difficulty,
                id: data.questionId,
                tags: data.topicTags,
                isStarred: false,
            };
            if (!questions.some(q => q.id === data.questionId)) {
                setQuestions(prev => [...prev, newQuestion]);
            }
            setQuestionInput("");
            setShowInput(false);
        } catch (error) {
            alert(`Failed to fetch question: ${error.message}`);
        }
    };

    const handleSaveNote = async () => {
        const { questionId, currentText } = editingNote;
        try {
            await api.post(`/note/${questionId}`, { content: currentText });
            setNotes(prev => ({ ...prev, [questionId]: currentText }));
            setEditingNote({ isOpen: false, questionId: null, currentText: '' });
        } catch (err) {
            alert("Failed to save note.");
        }
    };

    const startRecording = async (questionId) => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = [];
            mediaRecorderRef.current.ondataavailable = e => audioChunksRef.current.push(e.data);
            mediaRecorderRef.current.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const formData = new FormData();
                formData.append('file', audioBlob);
                try {
                    await api.upload(`/voice-note/${questionId}`, formData);
                    setVoiceNotes(prev => ({ ...prev, [questionId]: true }));
                    alert("Voice note saved!");
                } catch (err) {
                    alert("Failed to upload voice note.");
                }
                stream.getTracks().forEach(track => track.stop());
            };
            mediaRecorderRef.current.start();
            setRecordingId(questionId);
        } catch (err) {
            alert("Microphone access denied.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current) mediaRecorderRef.current.stop();
        setRecordingId(null);
    };

    const handleDeleteVoiceNote = async (questionId) => {
        if (!window.confirm("Delete voice note?")) return;
        try {
            await api.post(`/voice-note-delete/${questionId}`);
            setVoiceNotes(prev => {
                const updated = { ...prev };
                delete updated[questionId];
                return updated;
            });
            setVoicePlayer({ isOpen: false, questionId: null });
        } catch (err) {
            console.error("Delete failed:", err);
            alert(`Failed to delete voice note: ${err.message}`);
        }
    };

    return (
        <motion.div className={`question-form-container ${darkMode ? 'dark' : ''}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ position: 'fixed', bottom: '20px', right: '20px', fontSize: '10px', opacity: 0.3, zIndex: 10000 }}>LeetPro v2.1-refactored</div>
            <div className="form-actions">
                {!showInput ? (
                    <button className="add-question-btn" onClick={() => setShowInput(true)}>Add Question</button>
                ) : (
                    <div className="question-input-container glass-panel">
                        <input
                            type="text"
                            value={questionInput}
                            onChange={(e) => setQuestionInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                            placeholder="Paste LeetCode URL..."
                            autoFocus
                        />
                        <button onClick={handleSubmit} disabled={isLoading}>Submit</button>
                    </div>
                )}
            </div>

            <div className="submitted-questions glass-panel">
                <div className="questions-grid">
                    <div className="grid-header">
                        <span className="header-item">Question</span>
                        <span className="header-item">Notes</span>
                        <span className="header-item">Voice</span>
                        <span className="header-item">Star</span>
                        <span className="header-item">Remove</span>
                    </div>
                    {questions.map(q => (
                        <QuestionRow
                            key={q.id}
                            q={q}
                            note={notes[q.id]}
                            hasVoiceNote={voiceNotes[q.id]}
                            isRecording={recordingId === q.id}
                            onToggleStar={async (id) => {
                                const newStatus = !q.isStarred;
                                try {
                                    await api.post(`/question/${id}/star`, { is_starred: newStatus });
                                    setQuestions(prev => prev.map(item => item.id === id ? { ...item, isStarred: newStatus } : item));
                                } catch (err) { console.error(err); }
                            }}
                            onRemove={async (id) => {
                                if (window.confirm("Remove this question?")) {
                                    try {
                                        await api.delete(`/question/${id}`);
                                        setQuestions(prev => prev.filter(item => item.id !== id));
                                    } catch (err) { console.error(err); }
                                }
                            }}
                            onEditNote={(id, text) => setEditingNote({ isOpen: true, questionId: id, currentText: text || '' })}
                            onManageVoice={(id) => {
                                if (recordingId === id) {
                                    stopRecording();
                                } else if (voiceNotes[id]) {
                                    // If note exists, show player modal (Edit/Listen mode)
                                    setVoicePlayer({ isOpen: true, questionId: id });
                                } else {
                                    // If no note, start recording
                                    startRecording(id);
                                }
                            }}
                        />
                    ))}
                </div>
            </div>

            <NoteModal
                isOpen={editingNote.isOpen}
                currentText={editingNote.currentText}
                onChange={(text) => setEditingNote(prev => ({ ...prev, currentText: text }))}
                onSave={handleSaveNote}
                onCancel={() => setEditingNote({ isOpen: false, questionId: null, currentText: '' })}
            />

            <VoiceModal
                isOpen={voicePlayer.isOpen}
                questionId={voicePlayer.questionId}
                onDelete={handleDeleteVoiceNote}
                onClose={() => setVoicePlayer({ isOpen: false, questionId: null })}
            />
        </motion.div>
    );
}

export default QuestionForm;
