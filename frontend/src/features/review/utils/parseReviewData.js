export function parseReviewData(text) {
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

    let score = 95;
    const issueCount = (text.match(/❌|issue|bug|problem|error|defect|vulnerability/gi) || []).length;
    const warnCount = (text.match(/⚠️|warning|caution/gi) || []).length;
    score -= issueCount * 9 + warnCount * 4;
    if (score < 20) score = 20;
    if (score > 100) score = 100;

    const issues = [];
    const issuesMatch = text.match(
        /(?:###\s*)?(?:❌\s*Issues[^\n]*|Issues|Problems|Weaknesses)([\s\S]*?)(?=###\s*🧠|🧠\s*Logic|###\s*✅|✅|###\s*💡|💡|$)/i
    );

    if (issuesMatch && issuesMatch[1]) {
        const lines = issuesMatch[1].split("\n");
        for (const line of lines) {
            const tr = line.trim();
            if (tr.startsWith("-") || tr.startsWith("*") || tr.startsWith("❌") || /^\d+\./.test(tr)) {
                const cleanText = tr.replace(/^[-*\d.\s❌]+/, "").trim();
                if (cleanText) {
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
                        low.includes("undefined")
                    ) {
                        type = "error";
                    } else if (
                        low.includes("style") ||
                        low.includes("semicolon") ||
                        low.includes("rename") ||
                        low.includes("comment")
                    ) {
                        type = "info";
                    }
                    issues.push({ type, text: cleanText });
                }
            }
        }
    }

    if (issues.length === 0) {
        if (issueCount > 0) {
            issues.push({
                type: "warning",
                text: "Some improvements found. Check the Logic & Dry Run or Full Guide tabs for details.",
            });
        } else {
            issues.push({
                type: "success",
                text: "Great job! No major bugs or leaks detected in your code.",
            });
        }
    }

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
