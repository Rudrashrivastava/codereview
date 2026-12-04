import { useEffect, useRef } from "react";

const VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uTextTex;
uniform vec2 uResolution;
uniform vec2 uCrystalCenter; // pixel coordinates from bottom-left
uniform float uCrystalRadius; // pixel radius
uniform float uTime;
uniform float uSpin;
uniform float uLeanX;
uniform float uLeanZ;

const float PI = 3.14159265359;

mat3 buildCrystalMatrix(float spin, float leanX, float leanZ) {
    float cs = cos(spin), ss = sin(spin);
    float cx = cos(leanX), sx = sin(leanX);
    float cz = cos(leanZ), sz = sin(leanZ);

    mat3 ry = mat3(
        cs, 0.0, -ss,
        0.0, 1.0, 0.0,
        ss, 0.0, cs
    );
    mat3 rx = mat3(
        1.0, 0.0, 0.0,
        0.0, cx, sx,
        0.0, -sx, cx
    );
    mat3 rz = mat3(
        cz, sz, 0.0,
        -sz, cz, 0.0,
        0.0, 0.0, 1.0
    );
    return ry * rx * rz;
}

void evalPlane(vec3 n, float d, vec3 ro, vec3 rd, inout float tEnter, inout float tEnter2, inout float tExit, inout vec3 nEnter, inout vec3 nExit) {
    float denom = dot(rd, n);
    if (abs(denom) < 1e-6) {
        if (dot(ro, n) > d) {
            tEnter = 1e9;
            tExit = -1e9;
        }
        return;
    }
    float t = (d - dot(ro, n)) / denom;
    if (denom < 0.0) {
        if (t > tEnter) {
            tEnter2 = tEnter;
            tEnter = t;
            nEnter = n;
        } else if (t > tEnter2) {
            tEnter2 = t;
        }
    } else {
        if (t < tExit) {
            tExit = t;
            nExit = n;
        }
    }
}

void intersectCrystal(vec3 ro, vec3 rd, out float tEnter, out float tEnter2, out float tExit, out vec3 nEnter, out vec3 nExit) {
    tEnter = -1e9;
    tEnter2 = -1e9;
    tExit = 1e9;
    nEnter = vec3(0.0, 0.0, -1.0);
    nExit = vec3(0.0, 0.0, 1.0);

    for (int i = 0; i < 6; i++) {
        float a = float(i) * (PI / 3.0);
        float ca = cos(a);
        float sa = sin(a);

        // 6 side planes at distance 0.42
        evalPlane(vec3(ca, 0.0, sa), 0.42, ro, rd, tEnter, tEnter2, tExit, nEnter, nExit);

        // 6 top tip facets
        vec3 nTop = normalize(vec3(ca, 0.9, sa));
        evalPlane(nTop, 0.836, ro, rd, tEnter, tEnter2, tExit, nEnter, nExit);

        // 6 bottom tip facets
        vec3 nBot = normalize(vec3(ca, -0.9, sa));
        evalPlane(nBot, 0.836, ro, rd, tEnter, tEnter2, tExit, nEnter, nExit);
    }
}

vec3 cosineSpectrum(float t) {
    vec3 a = vec3(0.55, 0.50, 0.55);
    vec3 b = vec3(0.45, 0.45, 0.45);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.00, 0.33, 0.67);
    return a + b * cos(6.28318 * (c * t + d));
}

vec3 sampleBackground(vec2 screenPx) {
    vec2 uv = screenPx / uResolution;
    // Flip Y for HTML Canvas 2D texture orientation
    vec2 texUv = vec2(clamp(uv.x, 0.0, 1.0), clamp(1.0 - uv.y, 0.0, 1.0));
    float textMask = texture2D(uTextTex, texUv).a;

    // Base deep obsidian #060609
    vec3 bg = vec3(0.0235, 0.0235, 0.0353);

    // Subtle warm pool of light around the crystal
    float distToCrystal = length(screenPx - uCrystalCenter) / max(uCrystalRadius, 1.0);
    float warmPool = exp(-distToCrystal * distToCrystal * 0.42) * 0.16;
    bg += vec3(1.0, 0.753, 0.541) * warmPool;

    // Faint cosine-palette rainbow spectrum band cast down and to the right
    vec2 delta = (screenPx - uCrystalCenter) / max(uCrystalRadius, 1.0);
    vec2 dir = normalize(vec2(0.76, -0.65));
    float along = dot(delta, dir);
    float perp = dot(delta, vec2(-dir.y, dir.x));
    float bandMask = smoothstep(0.15, 1.4, along) * exp(-along * 0.42) * exp(-perp * perp * 2.2);
    vec3 spec = cosineSpectrum(clamp(perp * 0.55 + 0.5, 0.0, 1.0));
    bg += spec * bandMask * 0.11;

    // Crisp off-white #F3F0EA headline text
    vec3 textColor = vec3(0.953, 0.941, 0.918);
    return mix(bg, textColor, textMask);
}

vec3 sampleRoom(vec3 dir) {
    vec3 d = normalize(dir);
    // Dark room gradient + cool floor
    vec3 col = mix(vec3(0.03, 0.04, 0.07), vec3(0.06, 0.06, 0.09), smoothstep(-0.6, 0.6, d.y));
    if (d.y < -0.15) {
        col += vec3(0.08, 0.12, 0.22) * smoothstep(-0.15, -0.85, d.y) * 0.35;
    }

    // One large overhead softbox light
    float overhead = smoothstep(0.55, 0.92, d.y) * smoothstep(0.45, 0.0, abs(d.x));
    col += vec3(0.96, 0.94, 0.90) * overhead * 0.85;

    // Warm strip light (#FFC08A) on the right side
    float strip = exp(-pow((d.x - 0.68) * 5.0, 2.0)) * smoothstep(-0.4, 0.5, d.y) * smoothstep(0.85, 0.2, d.y);
    col += vec3(1.0, 0.753, 0.541) * strip * 0.95;

    return col;
}

float traceChannel(vec3 ro, vec3 rd, mat3 R_T, vec3 hitPos, vec3 nEnter, float ior, vec2 fragPx, float channelIdx) {
    vec3 rdIn = refract(rd, nEnter, 1.0 / ior);
    if (length(rdIn) < 0.001) {
        vec3 roomFallback = sampleRoom(R_T * reflect(rd, nEnter));
        return channelIdx < 0.5 ? roomFallback.r : (channelIdx < 1.5 ? roomFallback.g : roomFallback.b);
    }

    float tE, tE2, tOut;
    vec3 nE, nOut;
    intersectCrystal(hitPos + rdIn * 1e-4, rdIn, tE, tE2, tOut, nE, nOut);

    vec3 exitPos = hitPos + rdIn * max(tOut, 0.0);
    vec3 rdOut = refract(rdIn, -nOut, ior);

    // Total internal reflection fallback to procedural studio room
    if (length(rdOut) < 0.001) {
        vec3 tirDir = R_T * reflect(rdIn, -nOut);
        vec3 roomCol = sampleRoom(tirDir);
        return channelIdx < 0.5 ? roomCol.r : (channelIdx < 1.5 ? roomCol.g : roomCol.b);
    }

    // Transform exit position & refracted ray back to view space and continue 1.7 units behind
    vec3 exitView = R_T * exitPos;
    vec3 rdView = R_T * rdOut;
    float tPlane = 1.7 / max(abs(rdView.z), 0.25);
    vec2 targetView = exitView.xy + rdView.xy * tPlane;

    vec2 baseView = (fragPx - uCrystalCenter) / max(uCrystalRadius, 1.0);
    vec2 refractedScreenPx = uCrystalCenter + mix(baseView, targetView, 0.52) * uCrystalRadius;

    vec3 bgCol = sampleBackground(refractedScreenPx);
    return channelIdx < 0.5 ? bgCol.r : (channelIdx < 1.5 ? bgCol.g : bgCol.b);
}

void main() {
    vec2 fragPx = gl_FragCoord.xy;

    if (uCrystalRadius <= 1.0) {
        gl_FragColor = vec4(sampleBackground(fragPx), 1.0);
        return;
    }

    vec2 p = (fragPx - uCrystalCenter) / uCrystalRadius;

    // Quick bounding sphere reject for pixels far from crystal
    if (dot(p, p) > 1.35) {
        gl_FragColor = vec4(sampleBackground(fragPx), 1.0);
        return;
    }

    mat3 R = buildCrystalMatrix(uSpin, uLeanX, uLeanZ);
    // Orthogonal matrix inverse is transpose
    mat3 R_T = mat3(
        R[0][0], R[1][0], R[2][0],
        R[0][1], R[1][1], R[2][1],
        R[0][2], R[1][2], R[2][2]
    );

    vec3 ro = R * vec3(p.x, p.y, -2.4);
    vec3 rd = R * vec3(0.0, 0.0, 1.0);

    float tEnter, tEnter2, tExit;
    vec3 nEnter, nExit;
    intersectCrystal(ro, rd, tEnter, tEnter2, tExit, nEnter, nExit);

    if (tEnter >= tExit || tExit <= 0.0) {
        gl_FragColor = vec4(sampleBackground(fragPx), 1.0);
        return;
    }

    vec3 hitPos = ro + rd * tEnter;

    // 3 RGB passes with IOR 1.46, 1.505, 1.55 for genuine chromatic fringes
    float r = traceChannel(ro, rd, R_T, hitPos, nEnter, 1.460, fragPx, 0.0);
    float g = traceChannel(ro, rd, R_T, hitPos, nEnter, 1.505, fragPx, 1.0);
    float b = traceChannel(ro, rd, R_T, hitPos, nEnter, 1.550, fragPx, 2.0);
    vec3 refractedCol = vec3(r, g, b);

    // Subtle quartz tint
    refractedCol *= vec3(0.99, 0.985, 1.0);

    // Fresnel reflection (5% -> 100% at grazing angles) of procedural room
    float cosTheta = clamp(dot(-rd, nEnter), 0.0, 1.0);
    float fresnel = 0.05 + 0.95 * pow(1.0 - cosTheta, 5.0);
    vec3 reflectCol = sampleRoom(R_T * reflect(rd, nEnter));

    vec3 crystalCol = mix(refractedCol, reflectCol, clamp(fresnel * 0.72, 0.0, 0.95));

    // Brighten edges where the two nearest entry planes are almost tied
    float edgeGap = abs(tEnter - tEnter2);
    float edgeHighlight = exp(-edgeGap * 22.0) * 0.42;
    crystalCol += vec3(1.0, 0.88, 0.76) * edgeHighlight;

    gl_FragColor = vec4(crystalCol, 1.0);
}
`;

function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const info = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(`Shader compile error: ${info}`);
    }
    return shader;
}

export default function CrystalHeroCanvas({ heroRef, headlineRef, onWebGLStatus }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const heroEl = heroRef.current;
        const h1El = headlineRef.current;
        if (!canvas || !heroEl || !h1El) return;

        const gl = canvas.getContext("webgl", {
            alpha: false,
            antialias: false,
            powerPreference: "high-performance",
        });

        if (!gl) {
            onWebGLStatus?.(false);
            return;
        }

        let program;
        try {
            const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
            const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
            program = gl.createProgram();
            gl.attachShader(program, vs);
            gl.attachShader(program, fs);
            gl.linkProgram(program);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
                throw new Error(gl.getProgramInfoLog(program));
            }
        } catch (err) {
            console.error("[CrystalHeroCanvas]", err.message);
            onWebGLStatus?.(false);
            return;
        }

        onWebGLStatus?.(true);

        const posBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW
        );

        const aPosLoc = gl.getAttribLocation(program, "aPos");
        const uTextTexLoc = gl.getUniformLocation(program, "uTextTex");
        const uResLoc = gl.getUniformLocation(program, "uResolution");
        const uCenterLoc = gl.getUniformLocation(program, "uCrystalCenter");
        const uRadiusLoc = gl.getUniformLocation(program, "uCrystalRadius");
        const uTimeLoc = gl.getUniformLocation(program, "uTime");
        const uSpinLoc = gl.getUniformLocation(program, "uSpin");
        const uLeanXLoc = gl.getUniformLocation(program, "uLeanX");
        const uLeanZLoc = gl.getUniformLocation(program, "uLeanZ");

        const textTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, textTex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        const offscreen = document.createElement("canvas");
        const offCtx = offscreen.getContext("2d");

        let dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        let widthPx = 1;
        let heightPx = 1;
        let baseCenter = { x: 0.65, y: 0.42 }; // fraction from top-left

        function syncHeadlineTexture() {
            const heroRect = heroEl.getBoundingClientRect();
            const w = Math.max(1, Math.round(heroRect.width));
            const h = Math.max(1, Math.round(heroRect.height));

            widthPx = w;
            heightPx = h;
            canvas.width = Math.max(1, Math.round(w * dpr));
            canvas.height = Math.max(1, Math.round(h * dpr));

            // 2x offscreen canvas for crisp glyphs
            offscreen.width = w * 2;
            offscreen.height = h * 2;
            offCtx.setTransform(2, 0, 0, 2, 0, 0);
            offCtx.clearRect(0, 0, w, h);

            const cs = window.getComputedStyle(h1El);
            const fontSize = parseFloat(cs.fontSize) || 64;
            offCtx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
            offCtx.fillStyle = "#ffffff";
            offCtx.textBaseline = "alphabetic";

            const walker = document.createTreeWalker(h1El, NodeFilter.SHOW_TEXT);
            const range = document.createRange();
            const lineBoxes = [];
            let node;

            while ((node = walker.nextNode())) {
                const str = node.nodeValue || "";
                for (let i = 0; i < str.length; i++) {
                    const ch = str[i];
                    if (ch === "\n" || ch === "\r") continue;
                    range.setStart(node, i);
                    range.setEnd(node, i + 1);
                    const r = range.getBoundingClientRect();
                    if (r.width === 0 && r.height === 0) continue;

                    if (ch.trim()) {
                        const metrics = offCtx.measureText(ch);
                        const ascent =
                            metrics.fontBoundingBoxAscent ??
                            metrics.actualBoundingBoxAscent ??
                            fontSize * 0.82;
                        const x = r.left - heroRect.left;
                        const y = r.top - heroRect.top + ascent;
                        offCtx.fillText(ch, x, y);
                    }

                    lineBoxes.push({
                        right: r.right - heroRect.left,
                        top: r.top - heroRect.top,
                        bottom: r.bottom - heroRect.top,
                    });
                }
            }

            // Position crystal over the ends of the first two lines of the headline
            if (lineBoxes.length > 0) {
                const lines = [];
                for (const box of lineBoxes) {
                    const found = lines.find((l) => Math.abs(l.top - box.top) < fontSize * 0.45);
                    if (found) {
                        found.right = Math.max(found.right, box.right);
                        found.bottom = Math.max(found.bottom, box.bottom);
                    } else {
                        lines.push({ top: box.top, bottom: box.bottom, right: box.right });
                    }
                }
                const targetLine1 = lines[0];
                const targetLine2 = lines[1] || lines[0];
                const anchorX = Math.min(
                    w * 0.82,
                    Math.max(w * 0.35, (targetLine1.right + targetLine2.right) * 0.5 - fontSize * 0.2)
                );
                const anchorY = (targetLine1.top + targetLine2.bottom) * 0.5;
                baseCenter = { x: anchorX / w, y: anchorY / h };
            }

            gl.bindTexture(gl.TEXTURE_2D, textTex);
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, offscreen);
        }

        syncHeadlineTexture();

        const resizeObserver = new ResizeObserver(() => {
            syncHeadlineTexture();
        });
        resizeObserver.observe(heroEl);
        resizeObserver.observe(h1El);
        document.fonts?.ready?.then(() => syncHeadlineTexture());

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        // Spring physics states
        let scale = reducedMotion ? 1.0 : 0.5;
        let scaleVel = 0;
        let ptrX = 0;
        let ptrY = 0;
        let ptrVelX = 0;
        let ptrVelY = 0;
        let targetPtrX = 0;
        let targetPtrY = 0;
        let lastMouseX = null;
        let spin = 0.4;
        let spinVel = 0.34;
        let isVisible = true;
        let rafId = null;

        const onPointerMove = (e) => {
            if (reducedMotion) return;
            const rect = heroEl.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
            const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
            targetPtrX = nx * (rect.width * 0.16);
            targetPtrY = ny * (rect.height * 0.12);

            if (lastMouseX !== null) {
                const dx = e.clientX - lastMouseX;
                spinVel += dx * 0.015;
                spinVel = Math.max(-5.5, Math.min(5.5, spinVel));
            }
            lastMouseX = e.clientX;
        };

        if (!reducedMotion) {
            window.addEventListener("pointermove", onPointerMove, { passive: true });
        }

        const io = new IntersectionObserver(
            ([entry]) => {
                isVisible = entry.isIntersecting;
                if (isVisible && !reducedMotion && rafId === null) {
                    lastTime = performance.now();
                    rafId = requestAnimationFrame(renderFrame);
                }
            },
            { threshold: 0.01 }
        );
        io.observe(heroEl);

        const startTime = performance.now();
        let lastTime = startTime;
        let slowFrames = 0;

        function drawOnce(elapsedSec) {
            const portrait = heightPx > widthPx;
            const targetRadius = heightPx * (portrait ? 0.13 : 0.25) * scale;
            const scrollSink = Math.min(window.scrollY * 0.22, heightPx * 0.25);
            const bobY = reducedMotion ? 0 : Math.sin(elapsedSec * 1.45) * 7;

            const cxCss = baseCenter.x * widthPx + ptrX * 0.33;
            const cyCss = baseCenter.y * heightPx + ptrY * 0.33 + bobY + scrollSink;

            const cxGl = cxCss * dpr;
            const cyGl = (heightPx - cyCss) * dpr;

            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.useProgram(program);

            gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
            gl.enableVertexAttribArray(aPosLoc);
            gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, textTex);
            gl.uniform1i(uTextTexLoc, 0);

            gl.uniform2f(uResLoc, canvas.width, canvas.height);
            gl.uniform2f(uCenterLoc, cxGl, cyGl);
            gl.uniform1f(uRadiusLoc, targetRadius * dpr);
            gl.uniform1f(uTimeLoc, elapsedSec);
            gl.uniform1f(uSpinLoc, spin);
            gl.uniform1f(uLeanXLoc, 0.28 + Math.max(-0.35, Math.min(0.35, ptrVelY * 0.0005)));
            gl.uniform1f(uLeanZLoc, -0.18 - Math.max(-0.35, Math.min(0.35, ptrVelX * 0.0005)));

            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }

        function renderFrame(now) {
            if (!isVisible) {
                rafId = null;
                return;
            }

            const frameMs = now - lastTime;
            const dt = Math.min(0.04, frameMs / 1000);
            lastTime = now;

            // Adaptive DPR downgrade if frames run long
            if (frameMs > 26 && dpr > 1.0) {
                slowFrames++;
                if (slowFrames > 6) {
                    dpr = Math.max(1.0, dpr - 0.25);
                    slowFrames = 0;
                    syncHeadlineTexture();
                }
            } else {
                slowFrames = 0;
            }

            const elapsedSec = (now - startTime) / 1000;

            // Entrance spring (stiffness 60, damping 9) starting at 0.5s
            if (elapsedSec >= 0.5) {
                const forceScale = (1.0 - scale) * 60 - scaleVel * 9;
                scaleVel += forceScale * dt;
                scale += scaleVel * dt;
            }

            // Pointer follow spring (stiffness 38, damping 8)
            const fx = (targetPtrX - ptrX) * 38 - ptrVelX * 8;
            const fy = (targetPtrY - ptrY) * 38 - ptrVelY * 8;
            ptrVelX += fx * dt;
            ptrVelY += fy * dt;
            ptrX += ptrVelX * dt;
            ptrY += ptrVelY * dt;

            // Spin decays back toward 0.34 rad/s
            spinVel += (0.34 - spinVel) * Math.min(1, dt * 2.4);
            spin += spinVel * dt;

            drawOnce(elapsedSec);
            rafId = requestAnimationFrame(renderFrame);
        }

        if (reducedMotion) {
            drawOnce(0);
        } else {
            rafId = requestAnimationFrame(renderFrame);
        }

        return () => {
            if (rafId !== null) cancelAnimationFrame(rafId);
            window.removeEventListener("pointermove", onPointerMove);
            resizeObserver.disconnect();
            io.disconnect();
            gl.deleteTexture(textTex);
            gl.deleteBuffer(posBuffer);
            gl.deleteProgram(program);
        };
    }, [heroRef, headlineRef, onWebGLStatus]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
        />
    );
}
