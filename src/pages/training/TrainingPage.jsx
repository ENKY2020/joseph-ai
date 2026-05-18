import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Lock,
  PlayCircle,
  RefreshCw,
  X,
} from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { trainingSessions } from "../../data/trainingSessions";
import { supabase } from "../../lib/supabaseClient";
import "./TrainingPage.css";

function normalizeFallbackLessons() {
  return trainingSessions.map((session, index) => ({
    id: `fallback-${session.id || index + 1}`,
    lesson_number: index + 1,
    week: session.week,
    day: session.day,
    title: session.title,
    duration: session.duration || "2 hours",
    status: session.status === "available" ? "active" : session.status,
    objectives: session.objectives || [],
    activity: session.activity || "",
    notes: "",
    youtube_url: "",
    pdf_url: "",
  }));
}

function getYoutubeEmbedUrl(url) {
  if (!url) return "";

  try {
    const parsed = new URL(url);

    if (parsed.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${parsed.pathname.replace("/", "")}`;
    }

    const videoId = parsed.searchParams.get("v");

    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }

    return url;
  } catch {
    return "";
  }
}

function TrainingPage() {
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [completedLessonIds, setCompletedLessonIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLessons();
  }, []);

  async function loadLessons() {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("training_lessons")
        .select("*")
        .order("lesson_number", { ascending: true });

      if (error) throw error;

      const nextLessons = data?.length ? data : normalizeFallbackLessons();

      setLessons(nextLessons);

      if (!selectedLesson && nextLessons.length > 0) {
        const firstActive =
          nextLessons.find((lesson) => lesson.status !== "locked") ||
          nextLessons[0];

        setSelectedLesson(firstActive);
      }
    } catch (error) {
      console.error("Training lessons load failed:", error);

      const fallbackLessons = normalizeFallbackLessons();
      setLessons(fallbackLessons);
      setSelectedLesson(fallbackLessons[0]);
    } finally {
      setLoading(false);
    }
  }

  function openLesson(lesson) {
    if (lesson.status === "locked") return;
    setSelectedLesson(lesson);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function markLessonComplete(lessonId) {
    setCompletedLessonIds((current) =>
      current.includes(lessonId) ? current : [...current, lessonId]
    );
  }

  const completedCount = completedLessonIds.length;
  const progress = lessons.length
    ? Math.round((completedCount / lessons.length) * 100)
    : 0;

  const activeLessons = lessons.filter((lesson) => lesson.status !== "locked");
  const lockedLessons = lessons.filter((lesson) => lesson.status === "locked");

  const selectedEmbedUrl = useMemo(
    () => getYoutubeEmbedUrl(selectedLesson?.youtube_url),
    [selectedLesson?.youtube_url]
  );

  return (
    <div className="training-page">
      <PageHeader
        eyebrow="Joseph AI Business School"
        title="Training School"
        description="Follow the 1-month entrepreneurship, AI, SACCO, savings, and investment readiness course. Admin can now update lessons from the Admin Panel."
        actionLabel={loading ? "Loading..." : "Supabase Ready"}
      />

      <section className="training-hero">
        <div>
          <span className="training-pill">1 Month • 8 Sessions • Certification Path</span>
          <h2>Learn before you borrow. Build before you scale.</h2>
          <p>
            Joseph AI uses training as part of financial readiness. Complete
            lessons, understand savings discipline, and prepare for loan
            eligibility milestones.
          </p>
        </div>

        <div className="training-progress-card">
          <strong>{progress}%</strong>
          <span>Training Progress</span>
          <p>
            {completedCount} of {lessons.length || 8} lessons completed
          </p>

          <div className="training-progress-track">
            <div style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      <section className="training-overview">
        <OverviewCard label="Duration" value="1 Month" note="2 days per week" />
        <OverviewCard label="Active Lessons" value={activeLessons.length} note="Available to members" />
        <OverviewCard label="Locked Lessons" value={lockedLessons.length} note="Unlock as course progresses" />
        <OverviewCard label="Certificate" value={progress === 100 ? "Ready" : "Locked"} note="Unlock after completion" />
      </section>

      {selectedLesson && (
        <section className="lesson-viewer">
          <button
            className="lesson-close-btn"
            type="button"
            onClick={() => setSelectedLesson(null)}
          >
            <X size={18} />
            Close Lesson
          </button>

          <span className="eyebrow">
            {selectedLesson.week} • {selectedLesson.day} • Lesson{" "}
            {selectedLesson.lesson_number}
          </span>

          <h2>{selectedLesson.title}</h2>

          <p>
            Duration: <strong>{selectedLesson.duration || "2 hours"}</strong>
          </p>

          <div className="lesson-viewer-grid">
            <div>
              <h3>Lesson Objectives</h3>

              {selectedLesson.objectives?.length ? (
                <ul>
                  {selectedLesson.objectives.map((objective) => (
                    <li key={objective}>{objective}</li>
                  ))}
                </ul>
              ) : (
                <p>No objectives added yet. Admin can add them from the lesson editor.</p>
              )}
            </div>

            <div>
              <h3>Student Activity</h3>
              <p>
                {selectedLesson.activity ||
                  "No activity added yet. Admin can add a task from the lesson editor."}
              </p>
            </div>
          </div>

          <div className="lesson-content-grid">
            <article className="lesson-notes-card">
              <BookOpen size={22} />
              <div>
                <h3>Lesson Notes</h3>
                <p>
                  {selectedLesson.notes ||
                    "Notes will appear here after admin adds course material."}
                </p>
              </div>
            </article>

            <article className="lesson-material-card">
              <PlayCircle size={22} />
              <div>
                <h3>YouTube Tutorial</h3>

                {selectedEmbedUrl ? (
                  <div className="lesson-video-frame">
                    <iframe
                      src={selectedEmbedUrl}
                      title={selectedLesson.title}
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <p>No YouTube tutorial added yet.</p>
                )}
              </div>
            </article>
          </div>

          <div className="lesson-resource-actions">
            {selectedLesson.youtube_url && (
              <a href={selectedLesson.youtube_url} target="_blank" rel="noreferrer">
                <ExternalLink size={18} />
                Open YouTube
              </a>
            )}

            {selectedLesson.pdf_url && (
              <a href={selectedLesson.pdf_url} target="_blank" rel="noreferrer">
                <FileText size={18} />
                Open PDF Notes
              </a>
            )}

            <button
              className="mark-complete-btn"
              type="button"
              onClick={() => markLessonComplete(selectedLesson.id)}
            >
              <CheckCircle2 size={18} />
              {completedLessonIds.includes(selectedLesson.id)
                ? "Completed"
                : "Mark as Complete"}
            </button>
          </div>
        </section>
      )}

      <section className="training-toolbar">
        <div>
          <h3>Course Roadmap</h3>
          <p>Open lessons, read notes, watch videos, and complete activities.</p>
        </div>

        <button type="button" onClick={loadLessons}>
          <RefreshCw size={17} />
          Refresh Lessons
        </button>
      </section>

      <section className="training-roadmap">
        {lessons.map((lesson) => {
          const isCompleted = completedLessonIds.includes(lesson.id);
          const isLocked = lesson.status === "locked";

          return (
            <article
              className={`training-session-card ${
                selectedLesson?.id === lesson.id ? "selected" : ""
              }`}
              key={lesson.id}
            >
              <div className="session-topline">
                <span>{lesson.week}</span>
                <small>
                  {lesson.day} • {lesson.duration || "2 hours"}
                </small>
              </div>

              <div className="session-icon-row">
                <div
                  className={`session-icon ${
                    isCompleted ? "completed" : isLocked ? "locked" : "active"
                  }`}
                >
                  {isCompleted && <CheckCircle2 size={22} />}
                  {!isCompleted && !isLocked && <PlayCircle size={22} />}
                  {isLocked && <Lock size={22} />}
                </div>

                <div
                  className={`session-status ${
                    isCompleted ? "completed" : isLocked ? "locked" : "active"
                  }`}
                >
                  {isCompleted ? "Completed" : isLocked ? "Locked" : "Open"}
                </div>
              </div>

              <h3>{lesson.title}</h3>

              <div className="lesson-objectives">
                <strong>Lesson Objectives</strong>

                {lesson.objectives?.length ? (
                  <ul>
                    {lesson.objectives.slice(0, 4).map((objective) => (
                      <li key={objective}>{objective}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Objectives pending admin update.</p>
                )}
              </div>

              <div className="lesson-activity">
                <BookOpen size={18} />
                <p>{lesson.activity || "Student activity pending admin update."}</p>
              </div>

              <div className="session-actions">
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => openLesson(lesson)}
                >
                  <PlayCircle size={18} />
                  {isLocked ? "Locked" : "Open Lesson"}
                </button>

                <button type="button" className="secondary-action">
                  <Clock size={18} />
                  {lesson.notes ? "Notes Added" : "Notes Pending"}
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

function OverviewCard({ label, value, note }) {
  return (
    <div className="training-overview-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{note}</p>
    </div>
  );
}

export default TrainingPage;