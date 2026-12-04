import { Component } from "react";

export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, message: "" };
    }

    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            message: error?.message || "Unexpected rendering error",
        };
    }

    componentDidCatch(error, info) {
        console.error("[ErrorBoundary]", error, info);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div
                    className="flex min-h-screen flex-col items-center justify-center p-6 text-center"
                    style={{ backgroundColor: "var(--cr-bg)", color: "var(--cr-text)" }}
                >
                    <div
                        className="max-w-md rounded-2xl border p-6 shadow-xl"
                        style={{
                            backgroundColor: "var(--cr-surface)",
                            borderColor: "var(--cr-border)",
                        }}
                    >
                        <h2 className="text-lg font-semibold text-rose-400">Something went wrong</h2>
                        <p className="mt-2 font-mono text-xs break-words" style={{ color: "var(--cr-muted)" }}>
                            {this.state.message}
                        </p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="mt-5 rounded-xl px-4 py-2 text-xs font-semibold text-white"
                            style={{ backgroundColor: "var(--cr-accent)" }}
                        >
                            Reload Application
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
