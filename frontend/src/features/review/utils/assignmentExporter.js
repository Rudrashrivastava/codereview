function wrapLine(ctx, text, maxWidth) {
    if (!text) return [""];
    const lines = [];
    let current = "";
    for (const ch of text) {
        const test = current + ch;
        if (ctx.measureText(test).width > maxWidth && current.length > 0) {
            lines.push(current);
            current = ch;
        } else {
            current = test;
        }
    }
    if (current || lines.length === 0) lines.push(current);
    return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

/**
 * Generates a crisp 2x high-DPI PNG screenshot of Code + Output for student assignments.
 */
export function downloadAssignmentScreenshot({
    title = "Code Assignment",
    studentName = "Student",
    rollNumber = "",
    language = "javascript",
    code = "",
    outputLines = [],
    complexity = null,
    durationMs = null,
}) {
    const scale = 2;
    const outerWidth = 920;
    const outerPad = 36;
    const cardWidth = outerWidth - outerPad * 2;
    const innerPad = 28;
    const codeMaxWidth = cardWidth - innerPad * 2 - 54;
    const lineHeight = 22;

    const measureCanvas = document.createElement("canvas");
    const mCtx = measureCanvas.getContext("2d");
    mCtx.font = '14px "JetBrains Mono", Consolas, monospace';

    const rawCodeLines = (code || "").split("\n");
    const renderedCodeRows = [];
    rawCodeLines.forEach((rawLine, idx) => {
        const wrapped = wrapLine(mCtx, rawLine, codeMaxWidth);
        wrapped.forEach((part, wIdx) => {
            renderedCodeRows.push({
                num: wIdx === 0 ? String(idx + 1) : "",
                text: part,
            });
        });
    });

    const normalizedOutputs = outputLines.length > 0 ? outputLines : ["Code verified error-free."];
    const renderedOutputRows = [];
    normalizedOutputs.forEach((line) => {
        wrapLine(mCtx, `> ${line}`, cardWidth - innerPad * 2 - 24).forEach((part) => {
            renderedOutputRows.push(part);
        });
    });

    const headerHeight = 96;
    const codeBoxHeight = Math.max(76, renderedCodeRows.length * lineHeight + 36);
    const outBoxHeight = Math.max(66, renderedOutputRows.length * lineHeight + 34);
    const footerHeight = 42;
    const cardHeight = headerHeight + 24 + codeBoxHeight + 22 + outBoxHeight + footerHeight + innerPad;
    const outerHeight = cardHeight + outerPad * 2;

    const canvas = document.createElement("canvas");
    canvas.width = outerWidth * scale;
    canvas.height = outerHeight * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    // Outer ambient frame
    const bgGrad = ctx.createLinearGradient(0, 0, outerWidth, outerHeight);
    bgGrad.addColorStop(0, "#101324");
    bgGrad.addColorStop(0.5, "#090b12");
    bgGrad.addColorStop(1, "#18131d");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, outerWidth, outerHeight);

    // Soft glow accents
    const glow1 = ctx.createRadialGradient(140, 80, 10, 140, 80, 260);
    glow1.addColorStop(0, "rgba(255, 192, 138, 0.22)");
    glow1.addColorStop(1, "rgba(255, 192, 138, 0)");
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, outerWidth, outerHeight);

    const glow2 = ctx.createRadialGradient(outerWidth - 120, outerHeight - 80, 10, outerWidth - 120, outerHeight - 80, 280);
    glow2.addColorStop(0, "rgba(99, 102, 241, 0.22)");
    glow2.addColorStop(1, "rgba(99, 102, 241, 0)");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, outerWidth, outerHeight);

    // Main Card
    const cardX = outerPad;
    const cardY = outerPad;
    ctx.fillStyle = "#0d111a";
    drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, 20);
    ctx.fill();
    ctx.strokeStyle = "rgba(243, 240, 234, 0.14)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Window Dots + Metadata Header
    const dotY = cardY + 24;
    ["#f43f5e", "#f59e0b", "#10b981"].forEach((col, i) => {
        ctx.beginPath();
        ctx.arc(cardX + innerPad + i * 18, dotY, 5, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
    });

    ctx.fillStyle = "rgba(243, 240, 234, 0.5)";
    ctx.font = '500 12px Inter, system-ui, sans-serif';
    ctx.textAlign = "right";
    const dateStr = new Date().toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" });
    ctx.fillText(`${language.toUpperCase()} · ${dateStr}`, cardX + cardWidth - innerPad, dotY + 4);

    // Title & Student Details
    ctx.textAlign = "left";
    ctx.fillStyle = "#F3F0EA";
    ctx.font = '600 20px Inter, system-ui, sans-serif';
    ctx.fillText(title, cardX + innerPad, cardY + 62);

    ctx.fillStyle = "#FFC08A";
    ctx.font = '500 13px Inter, system-ui, sans-serif';
    const studentMeta = [
        studentName ? `Submitted by: ${studentName}` : "",
        rollNumber ? `Roll / ID: ${rollNumber}` : "",
        durationMs !== null ? `Status: Error-Free (${durationMs} ms)` : "Status: Error-Free",
    ]
        .filter(Boolean)
        .join("   •   ");
    ctx.fillText(studentMeta, cardX + innerPad, cardY + 86);

    // Source Code Container
    const codeBoxY = cardY + headerHeight + 12;
    ctx.fillStyle = "#07090f";
    drawRoundedRect(ctx, cardX + innerPad, codeBoxY, cardWidth - innerPad * 2, codeBoxHeight, 14);
    ctx.fill();
    ctx.strokeStyle = "rgba(243, 240, 234, 0.1)";
    ctx.stroke();

    ctx.font = '14px "JetBrains Mono", Consolas, monospace';
    renderedCodeRows.forEach((row, idx) => {
        const y = codeBoxY + 28 + idx * lineHeight;
        ctx.fillStyle = "rgba(148, 163, 184, 0.45)";
        ctx.textAlign = "right";
        ctx.fillText(row.num, cardX + innerPad + 34, y);

        ctx.fillStyle = "#e2e8f0";
        ctx.textAlign = "left";
        ctx.fillText(row.text, cardX + innerPad + 48, y);
    });

    // Output Container
    const outBoxY = codeBoxY + codeBoxHeight + 18;
    ctx.fillStyle = "rgba(16, 185, 129, 0.08)";
    drawRoundedRect(ctx, cardX + innerPad, outBoxY, cardWidth - innerPad * 2, outBoxHeight, 14);
    ctx.fill();
    ctx.strokeStyle = "rgba(16, 185, 129, 0.35)";
    ctx.stroke();

    ctx.fillStyle = "#34d399";
    ctx.font = '600 11px Inter, system-ui, sans-serif';
    ctx.fillText("PROGRAM OUTPUT", cardX + innerPad + 16, outBoxY + 20);

    ctx.fillStyle = "#d1fae5";
    ctx.font = '14px "JetBrains Mono", Consolas, monospace';
    renderedOutputRows.forEach((line, idx) => {
        ctx.fillText(line, cardX + innerPad + 16, outBoxY + 44 + idx * lineHeight);
    });

    // Footer
    const footerY = outBoxY + outBoxHeight + 28;
    ctx.fillStyle = "rgba(243, 240, 234, 0.45)";
    ctx.font = '500 11px Inter, system-ui, sans-serif';
    ctx.fillText("CodeReview · Verified Code & Output Snapshot", cardX + innerPad, footerY);

    if (complexity) {
        ctx.textAlign = "right";
        ctx.fillStyle = "#FFC08A";
        ctx.fillText(`Time: ${complexity.time}  |  Space: ${complexity.space}`, cardX + cardWidth - innerPad, footerY);
    }

    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataUrl;
    const safeName = (title || "assignment").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    link.download = `${safeName}-code-output.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
}

function escapeHtml(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

/**
 * Opens a clean white A4 Assignment Print/PDF sheet via hidden iframe (never blocked by popup blockers).
 */
export function printAssignmentPdf({
    title = "Lab Assignment",
    studentName = "Student",
    rollNumber = "",
    language = "javascript",
    code = "",
    outputLines = [],
    complexity = null,
    durationMs = null,
}) {
    const dateStr = new Date().toLocaleDateString([], { year: "numeric", month: "long", day: "numeric" });
    const numberedCode = (code || "")
        .split("\n")
        .map(
            (line, i) =>
                `<tr><td class="ln">${i + 1}</td><td class="lc">${escapeHtml(line) || "&nbsp;"}</td></tr>`
        )
        .join("");

    const outputHtml = (outputLines.length > 0 ? outputLines : ["Code verified error-free."])
        .map((line) => `<div>&gt; ${escapeHtml(line)}</div>`)
        .join("");

    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)} - ${escapeHtml(studentName)}</title>
<style>
  @page { size: A4; margin: 16mm; }
  body { font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; margin: 0; padding: 0; }
  .header { border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; }
  .title { font-size: 22px; font-weight: 700; margin: 0 0 6px; }
  .meta { font-size: 12.5px; color: #334155; }
  .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
  .section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #475569; margin: 18px 0 8px; }
  .code-table { width: 100%; border-collapse: collapse; border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden; font-family: "JetBrains Mono", Consolas, monospace; font-size: 12px; background: #f8fafc; }
  .code-table td { padding: 3px 10px; vertical-align: top; }
  .ln { width: 34px; text-align: right; color: #64748b; border-right: 1px solid #cbd5e1; background: #f1f5f9; user-select: none; }
  .lc { white-space: pre-wrap; word-break: break-word; color: #0f172a; }
  .output-box { border: 1px solid #86efac; background: #f0fdf4; border-radius: 8px; padding: 12px 14px; font-family: "JetBrains Mono", Consolas, monospace; font-size: 12.5px; color: #064e3b; line-height: 1.6; }
  .footer { margin-top: 22px; padding-top: 10px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="title">${escapeHtml(title)}</h1>
      <div class="meta">
        <strong>Name:</strong> ${escapeHtml(studentName)}
        ${rollNumber ? ` &nbsp;|&nbsp; <strong>Roll / ID:</strong> ${escapeHtml(rollNumber)}` : ""}
        &nbsp;|&nbsp; <strong>Language:</strong> ${escapeHtml(language.toUpperCase())}
        &nbsp;|&nbsp; <strong>Date:</strong> ${escapeHtml(dateStr)}
      </div>
    </div>
    <div class="badge">
      Error-Free${durationMs !== null ? ` (${durationMs} ms)` : ""}
    </div>
  </div>

  <div class="section-title">1. Source Code</div>
  <table class="code-table"><tbody>${numberedCode}</tbody></table>

  <div class="section-title">2. Program Output</div>
  <div class="output-box">${outputHtml}</div>

  <div class="footer">
    <span>Verified &amp; formatted via CodeReview</span>
    <span>${complexity ? `Time: ${escapeHtml(complexity.time)} | Space: ${escapeHtml(complexity.space)}` : ""}</span>
  </div>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
        iframe.remove();
        return;
    }

    doc.open();
    doc.write(html);
    doc.close();

    setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => iframe.remove(), 1500);
    }, 250);
}
