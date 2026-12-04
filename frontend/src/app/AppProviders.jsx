import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../features/auth";
import { ThemeProvider } from "../shared/theme/ThemeContext";

export default function AppProviders({ children }) {
    return (
        <BrowserRouter>
            <ThemeProvider>
                <AuthProvider>{children}</AuthProvider>
            </ThemeProvider>
        </BrowserRouter>
    );
}
