/**
 * Computes a clean line-by-line diff between original and updated code.
 */
export function computeLineDiff(oldText = "", newText = "") {
    const oldLines = oldText.split("\n");
    const newLines = newText.split("\n");

    const m = oldLines.length;
    const n = newLines.length;

    // Fallback for very large files to avoid heavy DP matrix
    if (m * n > 40000) {
        return [
            ...oldLines.map((line, i) => ({ type: "removed", line, oldNum: i + 1, newNum: null })),
            ...newLines.map((line, i) => ({ type: "added", line, oldNum: null, newNum: i + 1 })),
        ];
    }

    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) {
        for (let j = n - 1; j >= 0; j--) {
            if (oldLines[i] === newLines[j]) {
                dp[i][j] = dp[i + 1][j + 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
            }
        }
    }

    const result = [];
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
        if (oldLines[i] === newLines[j]) {
            result.push({ type: "same", line: oldLines[i], oldNum: i + 1, newNum: j + 1 });
            i++;
            j++;
        } else if (dp[i + 1][j] >= dp[i][j + 1]) {
            result.push({ type: "removed", line: oldLines[i], oldNum: i + 1, newNum: null });
            i++;
        } else {
            result.push({ type: "added", line: newLines[j], oldNum: null, newNum: j + 1 });
            j++;
        }
    }

    while (i < m) {
        result.push({ type: "removed", line: oldLines[i], oldNum: i + 1, newNum: null });
        i++;
    }
    while (j < n) {
        result.push({ type: "added", line: newLines[j], oldNum: null, newNum: j + 1 });
        j++;
    }

    return result;
}
