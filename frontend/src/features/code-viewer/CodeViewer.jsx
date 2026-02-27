import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import './CodeViewer.css';

function CodeViewer() {
    const { questionId } = useParams();
    const { darkMode } = useTheme();
    const { token } = useAuth();
    const [questionData, setQuestionData] = useState(null);
    const [lastSubmittedCode, setLastSubmittedCode] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [codeInput, setCodeInput] = useState('');
    const [showSubmit, setShowSubmit] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [codeEdited, setCodeEdited] = useState(false);

    useEffect(() => {
        if (!token || !questionId) return;

        const fetchQuestionData = async () => {
            try {
                setIsLoading(true);
                const qData = await api.get(`/question/${questionId}`);
                setQuestionData(qData);

                try {
                    const codeData = await api.get(`/last-submission/${questionId}`);
                    setLastSubmittedCode(codeData.code || '');
                    setCodeInput(codeData.code || '');
                } catch (err) {
                    setLastSubmittedCode('// No code has been submitted yet for this question');
                    setCodeInput('// Start coding here');
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchQuestionData();
    }, [questionId, token]);

    const handleSubmitCode = async () => {
        if (!codeInput.trim()) return;
        try {
            setIsSubmitting(true);
            await api.post(`/submit-code/${questionId}`, { code: codeInput, language: 'python' });
            setLastSubmittedCode(codeInput);
            setShowSubmit(false);
            setCodeEdited(false);
            alert('Code submitted successfully!');
        } catch (error) {
            console.error('Error submitting code:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) return <div className="code-viewer-loading">Loading...</div>;

    return (
        <motion.div
            className={`code-viewer-container ${darkMode ? 'dark' : ''}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <header className="cv-header glass-panel">
                <div className="cv-left">
                    <Link to="/" className="cv-back-btn">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M19 12H5M12 19l-7-7 7-7" />
                        </svg>
                        Back
                    </Link>
                    <div className="cv-title-area">
                        <h1>{questionData?.title}</h1>
                        <span className={`cv-diff ${questionData?.difficulty?.toLowerCase()}`}>
                            {questionData?.difficulty}
                        </span>
                    </div>
                </div>
                <div className="cv-right">
                    <button
                        className={`cv-toggle-btn ${showSubmit ? 'active' : ''}`}
                        onClick={() => setShowSubmit(!showSubmit)}
                    >
                        {showSubmit ? 'Hide Editor' : 'Edit Solution'}
                    </button>
                    <button
                        className="cv-submit-btn"
                        onClick={handleSubmitCode}
                        disabled={isSubmitting || !codeEdited || !showSubmit}
                    >
                        {isSubmitting ? 'Saving...' : 'Save & Submit'}
                    </button>
                </div>
            </header>

            <main className="cv-main">
                <section className="cv-problem-pnl glass-panel">
                    <div className="cv-pnl-header">
                        <h3>Problem Description</h3>
                    </div>
                    <div className="cv-pnl-body">
                        {questionData?.content ? (
                            <div className="cv-content" dangerouslySetInnerHTML={{ __html: questionData.content }} />
                        ) : (
                            <div className="cv-loading-text">Loading problem description...</div>
                        )}
                    </div>
                </section>

                <section className={`cv-editor-pnl glass-panel ${showSubmit ? 'editing' : ''}`}>
                    <div className="cv-pnl-header tabs">
                        <button
                            className={`cv-tab ${!showSubmit ? 'active' : ''}`}
                            onClick={() => setShowSubmit(false)}
                        >
                            Last Submission
                        </button>
                        <button
                            className={`cv-tab ${showSubmit ? 'active' : ''}`}
                            onClick={() => setShowSubmit(true)}
                        >
                            Edit Solution
                        </button>
                    </div>
                    <div className="cv-pnl-body">
                        {showSubmit ? (
                            <textarea
                                className="cv-textarea"
                                value={codeInput}
                                onChange={(e) => { setCodeInput(e.target.value); setCodeEdited(true); }}
                                placeholder="Write your solution here..."
                                autoFocus
                            />
                        ) : (
                            <pre className="cv-code-display">
                                <code>{lastSubmittedCode}</code>
                            </pre>
                        )}
                    </div>
                </section>
            </main>
        </motion.div>
    );
}

export default CodeViewer;
