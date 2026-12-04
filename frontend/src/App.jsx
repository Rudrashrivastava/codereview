import AppProviders from "./app/AppProviders";
import AppRouter from "./app/router";
import ErrorBoundary from "./shared/components/ErrorBoundary";

export default function App() {
    return (
        <ErrorBoundary>
            <AppProviders>
                <AppRouter />
            </AppProviders>
        </ErrorBoundary>
    );
}
