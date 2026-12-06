import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../features/auth";
import { ToastProvider } from "../shared/components/ToastContext";
import { ThemeProvider } from "../shared/theme/ThemeContext";

export default function AppProviders({ children }) {
    return (
        <BrowserRouter>
            <ThemeProvider>
                <ToastProvider>
                    <AuthProvider>{children}</AuthProvider>
                </ToastProvider>
            </ThemeProvider>
        </BrowserRouter>
    );
}
