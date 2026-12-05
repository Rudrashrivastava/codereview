const NO_ISSUE_REGEX =
    /\b(zero|no|none|free of|didn't find|did not find|no major)\s+(?:\w+\s+){0,2}(?:bugs?|issues?|errors?|mistakes?|problems?|flaws?|vulnerabilities|leaks?)\b|\b(rock solid|nailed it|bug[- ]free|clean and ready|all good|nothing wrong)\b/i;

function stripMarkdownDecorators(line) {
    return line
        .replace(/^(?:[-*\d.\s]|❌|⚠️|✔)+/, "")
        .replace(/\*\*/g, "")
        .replace(/`/g, "")
        .trim();
}

export function parseReviewData(text, hasTerminalError = false) {
    if (!text) {
        return {
            score: 100,
            issues: [],
            refactoredCode: null,
            logicSection: null,
            tipsSection: null,
            complexity: null,
        };
    }

    if (text.startsWith("❌ Error")) {
        return {
            score: 0,
            issues: [{ type: "error", text }],
            refactoredCode: null,
            logicSection: null,
            tipsSection: null,
            complexity: null,
        };
    }

    const issues = [];
    const issuesMatch = text.match(
        /(?:###\s*)?(?:❌\s*Issues[^\n]*|Issues|Problems|Weaknesses)([\s\S]*?)(?=###\s*🧠|🧠\s*Logic|###\s*✅|✅|###\s*💡|💡|$)/i
    );

    if (issuesMatch && issuesMatch[1]) {
        const lines = issuesMatch[1].split("\n");
        for (const line of lines) {
            const tr = line.trim();
            if (tr.startsWith("-") || tr.startsWith("*") || tr.startsWith("❌") || /^\d+\./.test(tr)) {
                const cleanText = stripMarkdownDecorators(tr);
                if (!cleanText) continue;

                if (NO_ISSUE_REGEX.test(cleanText) || /^none\b/i.test(cleanText)) {
                    issues.push({ type: "success", text: cleanText });
                    continue;
                }

                let type = "warning";
                const low = cleanText.toLowerCase();
                if (
                    low.includes("leak") ||
                    low.includes("security") ||
                    low.includes("injection") ||
                    low.includes("null") ||
                    low.includes("bounds") ||
                    low.includes("infinite") ||
                    low.includes("syntax") ||
                    low.includes("undefined") ||
                    low.includes("nan") ||
                    low.includes("crash") ||
                    low.includes("too far") ||
                    low.includes("empty box")
                ) {
                    type = "error";
                } else if (
                    low.includes("style") ||
                    low.includes("semicolon") ||
                    low.includes("rename") ||
                    low.includes("comment") ||
                    low.includes("readability")
                ) {
                    type = "info";
                }
                issues.push({ type, text: cleanText });
            }
        }
    }

    const realErrors = issues.filter((i) => i.type === "error").length;
    const realWarnings = issues.filter((i) => i.type === "warning").length;
    const realInfos = issues.filter((i) => i.type === "info").length;

    if (issues.length === 0) {
        issues.push({
            type: "success",
            text: "Great job! No bugs or mistakes detected in your code.",
        });
    }

    let score = 100 - realErrors * 24 - realWarnings * 12 - realInfos * 4 - (hasTerminalError ? 20 : 0);
    if (score < 15) score = 15;
    if (score > 100) score = 100;

    const logicMatch = text.match(
        /(?:###\s*)?(?:🧠\s*Logic[^\n]*)([\s\S]*?)(?=###\s*✅|✅\s*Clean|✅\s*Recommendations|###\s*💡|$)/i
    );
    const logicSection = logicMatch ? logicMatch[1].trim() : null;

    const tipsMatch = text.match(/(?:###\s*)?(?:💡\s*(?:Teacher\s*Tips|Notes)[^\n]*)([\s\S]*?)$/i);
    const tipsSection = tipsMatch ? tipsMatch[1].trim() : null;

    const timeMatch = text.match(/Time:\s*(O\([^)\n]+\))/i);
    const spaceMatch = text.match(/Space:\s*(O\([^)\n]+\))/i);
    const complexity =
        timeMatch || spaceMatch
            ? {
                  time: timeMatch ? timeMatch[1].trim() : "—",
                  space: spaceMatch ? spaceMatch[1].trim() : "—",
              }
            : null;

    let refactoredCode = null;
    const codeBlockRegex = /```(?:[a-zA-Z0-9+#-]+)?\n([\s\S]*?)```/g;
    const match = codeBlockRegex.exec(text);
    if (match) {
        refactoredCode = match[1].trimEnd();
    }

    return { score, issues, refactoredCode, logicSection, tipsSection, complexity };
}
