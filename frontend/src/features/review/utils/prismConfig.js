import Prism from "./prismInit";
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-python";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "prismjs/components/prism-java";
import "prismjs/components/prism-css";
import "prismjs/components/prism-markup";
import "prismjs/components/prism-sql";

export function getPrismLanguage(langId) {
    switch (langId) {
        case "typescript":
            return { grammar: Prism.languages.typescript, name: "typescript" };
        case "python":
            return { grammar: Prism.languages.python, name: "python" };
        case "cpp":
            return { grammar: Prism.languages.cpp, name: "cpp" };
        case "java":
            return { grammar: Prism.languages.java, name: "java" };
        case "css":
            return { grammar: Prism.languages.css, name: "css" };
        case "html":
            return { grammar: Prism.languages.markup, name: "markup" };
        case "sql":
            return { grammar: Prism.languages.sql, name: "sql" };
        default:
            return { grammar: Prism.languages.javascript, name: "javascript" };
    }
}

export function highlightCode(code, langId) {
    const { grammar, name } = getPrismLanguage(langId);
    if (!grammar) return code;
    return Prism.highlight(code, grammar, name);
}
