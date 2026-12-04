import { useState } from "react";
import { useAuth } from "../../auth";
import { useCodeReview } from "../hooks/useCodeReview";
import Navbar from "../components/Navbar";
import HistorySidebar from "../components/HistorySidebar";
import CodeEditorPane from "../components/CodeEditorPane";
import ReviewResultPane from "../components/ReviewResultPane";

export default function WorkspacePage() {
    const { user, logout } = useAuth();
    const [historyOpen, setHistoryOpen] = useState(true);

    const {
        code,
        setCode,
        language,
        setLanguage,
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
                        onRun={runCode}
                        onSubmit={submitReview}
                    />

                    <ReviewResultPane
                        originalCode={code}
                        review={review}
                        terminalError={terminalError}
                        runOutput={runOutput}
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
                    />
                </main>
            </div>
        </div>
    );
}
