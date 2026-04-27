import { useState, useEffect } from "react";
import SubjectView from "./components/SubjectView";
import Calendar from "./components/Calendar";
import {
    loadAllQuestions,
    saveQuestionField,
    loadCalendar,
    saveCalendar,
} from "./data/loadQuestions";
import "./App.css";

const TABS = ["CJL", "DAT", "SWI", "Kalendář"];

function App() {
    const [activeTab, setActiveTab] = useState("CJL");
    const [questions, setQuestions] = useState({ CJL: [], DAT: [], SWI: [] });
    const [calendarEvents, setCalendarEvents] = useState({});

    const [theme, setTheme] = useState(() => {
        const saved = localStorage.getItem("theme");
        if (saved) return saved;
        return window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
    });

    useEffect(() => {
        document.documentElement.style.colorScheme = theme;
        localStorage.setItem("theme", theme);
    }, [theme]);

    useEffect(() => {
        loadAllQuestions().then(setQuestions);
        loadCalendar().then(setCalendarEvents);
    }, []);

    const updateQuestion = (subject, id, field, value) => {
        setQuestions((prev) => {
            const updated = { ...prev };
            updated[subject] = updated[subject].map((q) =>
                q.id === id ? { ...q, [field]: value } : q,
            );
            return updated;
        });
        saveQuestionField(subject, id, field, value);
    };

    const addCalendarEvent = (date, event) => {
        setCalendarEvents((prev) => {
            const updated = { ...prev };
            if (!updated[date]) updated[date] = [];
            updated[date] = [...updated[date], event];
            saveCalendar(updated);
            return updated;
        });
    };

    const removeCalendarEvent = (date, index) => {
        setCalendarEvents((prev) => {
            const updated = { ...prev };
            updated[date] = updated[date].filter((_, i) => i !== index);
            if (updated[date].length === 0) delete updated[date];
            saveCalendar(updated);
            return updated;
        });
    };

    return (
        <div className="app">
            <header className="app-header">
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "16px",
                    }}
                >
                    <h1 style={{ margin: 0 }}>🎓 Maturita Tracker</h1>
                    <button
                        type="button"
                        onClick={() =>
                            setTheme((prev) =>
                                prev === "light" ? "dark" : "light",
                            )
                        }
                        style={{
                            background: "var(--hover-subtle)",
                            border: "1px solid var(--border-light)",
                            color: "var(--text-main)",
                            padding: "6px 12px",
                            borderRadius: "20px",
                            cursor: "pointer",
                            fontSize: "0.85rem",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                        }}
                    >
                        {theme === "dark" ? "☀️ Light" : "🌙 Dark"} Mode
                    </button>
                </div>
                <nav className="tabs">
                    {TABS.map((tab) => (
                        <button
                            key={tab}
                            className={`tab${activeTab === tab ? " active" : ""}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
            </header>
            <main className="app-main">
                {activeTab === "Kalendář" ? (
                    <Calendar
                        events={calendarEvents}
                        questions={questions}
                        onAddEvent={addCalendarEvent}
                        onRemoveEvent={removeCalendarEvent}
                    />
                ) : (
                    <SubjectView
                        subject={activeTab}
                        questions={questions[activeTab]}
                        onUpdate={updateQuestion}
                    />
                )}
            </main>
        </div>
    );
}

export default App;
