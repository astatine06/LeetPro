import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

/**
 * Industry-standard custom hook for managing dashboard data.
 * Handles fetching, caching, and state updates for questions, notes, and voice notes.
 */
export const useDashboardData = () => {
    const { token } = useAuth();
    const [questions, setQuestions] = useState([]);
    const [notes, setNotes] = useState({});
    const [voiceNotes, setVoiceNotes] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        if (!token) return;
        try {
            setIsLoading(true);
            const results = await Promise.allSettled([
                api.get('/questions'),
                api.get('/notes'),
                api.get('/voice-notes')
            ]);

            if (results[0].status === 'fulfilled') {
                setQuestions(results[0].value || []);
            } else {
                console.error("Failed to load questions:", results[0].reason);
                setError("Failed to load questions");
            }

            if (results[1].status === 'fulfilled') {
                setNotes(results[1].value || {});
            }

            if (results[2].status === 'fulfilled') {
                setVoiceNotes(results[2].value || {});
            }
        } catch (err) {
            console.error("Critical error in dashboard hook:", err);
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const refreshData = () => fetchData();

    return {
        questions,
        setQuestions,
        notes,
        setNotes,
        voiceNotes,
        setVoiceNotes,
        isLoading,
        error,
        refreshData
    };
};
