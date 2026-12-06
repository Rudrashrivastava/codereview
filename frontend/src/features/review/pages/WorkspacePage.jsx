import { useMemo, useState } from "react";
import { useAuth } from "../../auth";
import { useCodeReview } from "../hooks/useCodeReview";
import Navbar from "../components/Navbar";
import HistorySidebar from "../components/HistorySidebar";
import CodeEditorPane from "../components/CodeEditorPane";
import ReviewResultPane from "../components/ReviewResultPane";
import AssignmentExportModal from "../components/AssignmentExportModal";
import { parseReviewData } from "../utils/parseReviewData";

export default function WorkspacePage() {
    const { user, logout } = useAuth();
    const [historyOpen, setHistoryOpen] = useState(true);
    const [exportOpen, setExportOpen] = useState(false);

    const {
        code,
        setCode,
        language,
        setLanguage,
        stdin,
        setStdin,
        provider,
        setProvider,
        mode,
        setMode,
        review,
        terminalError,
        setTerminalError,
        runOutput,
        setRunOutput,
        reviewMeta,
        apiError,
        activeTab,
        setActiveTab,
        loaderStep,
        history,
        activeHistoryId,
        loadingReview,
        runningCode,
        loadingHistory,
        runCode,
        submitReview,
        loadPresetCode,
        selectHistoryItem,
        removeHistoryItem,
        clearAllHistory,
    } = useCodeReview();

    const parsed = useMemo(
        () => parseReviewData(review, Boolean(terminalError)),
        [review, terminalError]
    );

    const isErrorFreeRun = Boolean(runOutput?.ok && !runOutput?.error);
    const isErrorFreeReview = Boolean(
        review &&
            !terminalError &&
            parsed.issues.filter((i) => i.type === "error").length === 0
    );
    const canExportAssignment = Boolean(code.trim() && (isErrorFreeRun || isErrorFreeReview));

    async function handleOpenExport() {
        if (!runOutput && code.trim()) {
            await runCode();
        }
        setExportOpen(true);
    }

    return (
        <div
            className="flex h-screen flex-col overflow-hidden"
            style={{
                backgroundColor: "var(--cr-bg)",
                color: "var(--cr-text)",
            }}
        >
            <Navbar
                user={user}
                reviewCount={history.length}
                onLogout={logout}
                historyOpen={historyOpen}
                onToggleHistory={() => setHistoryOpen((prev) => !prev)}
            />

            <div className="flex min-h-0 flex-1 overflow-hidden">
                {historyOpen && (
                    <HistorySidebar
                        language={language}
                        history={history}
                        loading={loadingHistory}
                        activeId={activeHistoryId}
                        onSelectPreset={loadPresetCode}
                        onSelectHistory={selectHistoryItem}
                        onDelete={removeHistoryItem}
                        onClearAll={clearAllHistory}
                    />
                )}

                <main className="flex min-w-0 flex-1 flex-col overflow-hidden lg:flex-row">
                    <CodeEditorPane
                        code={code}
                        onChangeCode={setCode}
                        language={language}
                        onChangeLanguage={setLanguage}
                        provider={provider}
                        onChangeProvider={setProvider}
                        mode={mode}
                        onChangeMode={setMode}
                        loading={loadingReview}
                        running={runningCode}
                        canExportAssignment={canExportAssignment}
                        onRun={runCode}
                        onSubmit={submitReview}
                        onOpenExport={handleOpenExport}
                    />

                    <ReviewResultPane
                        originalCode={code}
                        review={review}
                        terminalError={terminalError}
                        runOutput={runOutput}
                        stdin={stdin}
                        onChangeStdin={setStdin}
                        onRunWithStdin={() => runCode()}
                        runningCode={runningCode}
                        onClearTerminal={() => {
                            setTerminalError(null);
                            setRunOutput(null);
                        }}
                        language={language}
                        meta={reviewMeta}
                        apiError={apiError}
                        loading={loadingReview}
                        loaderStep={loaderStep}
                        activeTab={activeTab}
                        onChangeTab={setActiveTab}
                        onApplyRefactored={(nextCode) => setCode(nextCode)}
                        onApplyAndRun={(nextCode) => {
                            setCode(nextCode);
                            runCode(nextCode);
                        }}
                        onOpenExport={handleOpenExport}
                    />
                </main>
            </div>

            {exportOpen && (
                <AssignmentExportModal
                    key={`${language}-${runOutput?.durationMs || "rev"}-${code.length}`}
                    open={exportOpen}
                    onClose={() => setExportOpen(false)}
                    userId={user?._id || user?.id || "default"}
                    defaultStudentName={user?.username || "Student"}
                    language={language}
                    code={code}
                    runOutput={runOutput}
                    complexity={parsed.complexity}
                />
            )}
        </div>
    );
}
