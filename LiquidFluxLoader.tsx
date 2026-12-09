import * as React from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

type Props = {
    appearance: {
        scaleMode: "Fixed" | "Fill"
        preset: "Flux" | "Aurora" | "Ember" | "Ocean" | "Mono" | "Custom"
        size: number
        strokeWidth: number
        shape: "Liquid" | "Plasma" | "Aurora" | "Minimal"
        brandColor: string
        colorA: string
        colorB: string
        colorC: string
        background: string
        adaptTheme: boolean
    }
    motion: {
        animate: boolean
        intensity: "Calm" | "Smooth" | "Active"
        magnetic: boolean
        reverse: boolean
    }
    effects: {
        shader: boolean
        shaderStrength: number
        glow: boolean
        glowBlur: number
        glowOpacity: number
        particles: boolean
        morph: boolean
        goo: boolean
        autoPerformance: boolean
    }
    center: {
        show: boolean
        text: string
        color: string
        opacity: number
        font: any
    }
}

export default function LiquidFluxLoader(props: Props) {
    const isStatic = useIsStaticRenderer()

    const appearance =
        props.appearance || LiquidFluxLoader.defaultProps.appearance
    const motion = props.motion || LiquidFluxLoader.defaultProps.motion
    const effects = props.effects || LiquidFluxLoader.defaultProps.effects
    const center = props.center || LiquidFluxLoader.defaultProps.center

    const {
        scaleMode,
        preset,
        size,
        strokeWidth,
        shape,
        brandColor,
        colorA,
        colorB,
        colorC,
        background,
        adaptTheme,
    } = appearance

    const { animate, intensity, magnetic, reverse } = motion
    const {
        shader,
        shaderStrength,
        glow,
        glowBlur,
        glowOpacity,
        particles,
        morph,
        goo,
        autoPerformance,
    } = effects

    const id = React.useId().replace(/:/g, "")
    const gradientId = `gradient-${id}`
    const filterId = `goo-${id}`

    const rootRef = React.useRef<HTMLDivElement>(null)
    const mainRef = React.useRef<HTMLDivElement>(null)
    const glowRef = React.useRef<HTMLDivElement>(null)
    const mouseRef = React.useRef({ x: 0, y: 0 })
    const targetRef = React.useRef({ x: 0, y: 0 })
    const hoverRef = React.useRef(false)
    const rafRef = React.useRef<number | null>(null)

    const [fillSize, setFillSize] = React.useState(size)
    const [isVisible, setIsVisible] = React.useState(true)

    const loaderSize = scaleMode === "Fill" ? fillSize : size
    const palette = getPalette(
        preset,
        brandColor,
        colorA,
        colorB,
        colorC,
        adaptTheme
    )
    const config = getShapeConfig(shape)
    const speed = getSpeed(intensity)
    const activeAnimate = animate && !isStatic && isVisible

    const magnetPower =
        intensity === "Calm" ? 0.16 : intensity === "Smooth" ? 0.28 : 0.4

    const isHeavy = autoPerformance && loaderSize > 420
    const finalShader = shader && !isHeavy && !isStatic && isVisible
    const finalParticles = particles && !isHeavy
    const finalGoo = goo && (!autoPerformance || loaderSize < 500)

    React.useEffect(() => {
        const el = rootRef.current
        if (!el || isStatic) return

        const observer = new IntersectionObserver(
            ([entry]) => setIsVisible(entry.isIntersecting),
            { threshold: 0.01 }
        )

        observer.observe(el)
        return () => observer.disconnect()
    }, [isStatic])

    React.useEffect(() => {
        if (scaleMode !== "Fill" || !rootRef.current) return

        const el = rootRef.current
        const update = () => {
            const rect = el.getBoundingClientRect()
            setFillSize(Math.max(80, Math.min(rect.width, rect.height)))
        }

        update()

        const observer = new ResizeObserver(update)
        observer.observe(el)

        return () => observer.disconnect()
    }, [scaleMode])

    React.useEffect(() => {
        if (isStatic || !isVisible) {
            if (mainRef.current) {
                mainRef.current.style.transform = "translate(-50%, -50%)"
                mainRef.current.style.opacity = "1"
            }

            if (glowRef.current) {
                glowRef.current.style.transform = "translate(-50%, -50%)"
                glowRef.current.style.opacity = `${glowOpacity}`
            }

            return
        }

        function tick() {
            mouseRef.current.x +=
                (targetRef.current.x - mouseRef.current.x) * 0.08
            mouseRef.current.y +=
                (targetRef.current.y - mouseRef.current.y) * 0.08

            const x = magnetic ? mouseRef.current.x * magnetPower : 0
            const y = magnetic ? mouseRef.current.y * magnetPower : 0
            const scaleX = magnetic
                ? 1 + Math.abs(mouseRef.current.x) * magnetPower * 0.002
                : 1
            const scaleY = magnetic
                ? 1 + Math.abs(mouseRef.current.y) * magnetPower * 0.002
                : 1
            const opacity = hoverRef.current ? 1 : 0.96

            if (mainRef.current) {
                mainRef.current.style.transform = `translate(-50%, -50%) translate(${x * 10}px, ${y * 10}px) scale(${scaleX}, ${scaleY})`
                mainRef.current.style.opacity = `${opacity}`
            }

            if (glowRef.current) {
                glowRef.current.style.transform = `translate(-50%, -50%) translate(${x * 7}px, ${y * 7}px) scale(${scaleX}, ${scaleY})`
                glowRef.current.style.opacity = `${glowOpacity * opacity}`
            }

            rafRef.current = requestAnimationFrame(tick)
        }

        rafRef.current = requestAnimationFrame(tick)

        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current)
        }
    }, [isStatic, isVisible, magnetic, magnetPower, glowOpacity])

    function handleMove(e: React.MouseEvent<HTMLDivElement>) {
        if (!rootRef.current || !magnetic || isStatic || !isVisible) return

        const rect = rootRef.current.getBoundingClientRect()
        const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2)
        const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2)

        targetRef.current.x = Math.max(-1, Math.min(1, x))
        targetRef.current.y = Math.max(-1, Math.min(1, y))
    }

    return (
        <div
            ref={rootRef}
            onMouseMove={handleMove}
            onMouseEnter={() => (hoverRef.current = true)}
            onMouseLeave={() => {
                hoverRef.current = false
                targetRef.current.x = 0
                targetRef.current.y = 0
            }}
            style={{
                width: "100%",
                height: "100%",
                minWidth: 80,
                minHeight: 80,
                position: "relative",
                overflow: "visible",
                background,
                borderRadius: "inherit",
            }}
        >
            <style>{`
                @keyframes dash-${id} {
                    from { stroke-dashoffset: 0; }
                    to { stroke-dashoffset: ${reverse ? "403px" : "-403px"}; }
                }

                @keyframes pulse-${id} {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.012); opacity: .94; }
                }

                @keyframes float-${id} {
                    0%, 100% { opacity: .12; transform: scale(.8); }
                    50% { opacity: .55; transform: scale(1.04); }
                }
            `}</style>

            {finalShader && (
                <div style={centerLayer(loaderSize)}>
                    <ShaderAura
                        colorA={palette.a}
                        colorB={palette.b}
                        colorC={palette.c}
                        animate={activeAnimate}
                        intensity={intensity}
                        strength={shaderStrength}
                        mouseRef={mouseRef}
                        isVisible={isVisible}
                        isStatic={isStatic}
                    />
                </div>
            )}

            <svg width="0" height="0" style={{ position: "absolute" }}>
                <defs>
                    <filter id={filterId}>
                        <feGaussianBlur
                            in="SourceGraphic"
                            stdDeviation={config.blur}
                            result="blur"
                        />
                        <feColorMatrix
                            in="blur"
                            mode="matrix"
                            values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${config.contrast} ${config.alpha}`}
                            result="goo"
                        />
                        <feComposite
                            in="SourceGraphic"
                            in2="goo"
                            operator="atop"
                        />
                    </filter>

                    <linearGradient
                        id={gradientId}
                        x1="24"
                        y1="24"
                        x2="176"
                        y2="176"
                        gradientUnits="userSpaceOnUse"
                    >
                        {activeAnimate && (
                            <>
                                <animate
                                    attributeName="x1"
                                    values="24;170;48;24"
                                    dur={`${speed * 1.45}s`}
                                    repeatCount="indefinite"
                                />
                                <animate
                                    attributeName="y1"
                                    values="24;70;170;24"
                                    dur={`${speed * 1.45}s`}
                                    repeatCount="indefinite"
                                />
                                <animate
                                    attributeName="x2"
                                    values="176;30;150;176"
                                    dur={`${speed * 1.45}s`}
                                    repeatCount="indefinite"
                                />
                                <animate
                                    attributeName="y2"
                                    values="176;150;30;176"
                                    dur={`${speed * 1.45}s`}
                                    repeatCount="indefinite"
                                />
                            </>
                        )}
                        <stop offset="0%" stopColor={palette.a} />
                        <stop offset="52%" stopColor={palette.b} />
                        <stop offset="100%" stopColor={palette.c} />
                    </linearGradient>
                </defs>
            </svg>

            {finalParticles && (
                <div style={centerLayer(loaderSize)}>
                    <ParticleRing
                        id={id}
                        size={loaderSize}
                        gradientId={gradientId}
                        speed={speed}
                        animate={activeAnimate}
                        intensity={intensity}
                    />
                </div>
            )}

            {glow && (
                <div ref={glowRef} style={centerLayer(loaderSize)}>
                    <LoaderSvg
                        size={loaderSize}
                        id={id}
                        gradientId={gradientId}
                        strokeWidth={strokeWidth}
                        speed={speed}
                        animate={activeAnimate}
                        morph={morph}
                        config={config}
                        style={{ filter: `blur(${glowBlur}px)` }}
                    />
                </div>
            )}

            <div ref={mainRef} style={centerLayer(loaderSize)}>
                <LoaderSvg
                    size={loaderSize}
                    id={id}
                    gradientId={gradientId}
                    strokeWidth={strokeWidth}
                    speed={speed}
                    animate={activeAnimate}
                    morph={morph}
                    config={config}
                    style={{
                        filter: finalGoo
                            ? `url(#${filterId}) drop-shadow(0 0 ${Math.round(loaderSize * 0.08)}px ${palette.b}55)`
                            : `drop-shadow(0 0 ${Math.round(loaderSize * 0.08)}px ${palette.b}44)`,
                    }}
                />
            </div>

            {center.show && (
                <div style={centerLayer(loaderSize)}>
                    <div
                        style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            pointerEvents: "none",
                            color: center.color,
                            opacity: center.opacity,
                            textAlign: "center",
                            ...center.font,
                        }}
                    >
                        {center.text}
                    </div>
                </div>
            )}
        </div>
    )
}

function centerLayer(size: number): React.CSSProperties {
    return {
        position: "absolute",
        left: "50%",
        top: "50%",
        width: size,
        height: size,
        transform: "translate(-50%, -50%)",
        willChange: "transform, opacity",
        pointerEvents: "none",
    }
}

function ShaderAura({
    colorA,
    colorB,
    colorC,
    animate,
    intensity,
    strength,
    mouseRef,
    isVisible,
    isStatic,
}: any) {
    const canvasRef = React.useRef<HTMLCanvasElement>(null)
    const rafRef = React.useRef<number | null>(null)

    React.useEffect(() => {
        if (isStatic || !isVisible) return

        const canvas = canvasRef.current
        if (!canvas) return

        const gl = canvas.getContext("webgl", {
            alpha: true,
            antialias: false,
            powerPreference: "high-performance",
        })

        if (!gl) return

        const vertex = `
            attribute vec2 position;
            void main() {
                gl_Position = vec4(position, 0.0, 1.0);
            }
        `

        const fragment = `
            precision mediump float;

            uniform vec2 u_resolution;
            uniform float u_time;
            uniform vec3 u_colorA;
            uniform vec3 u_colorB;
            uniform vec3 u_colorC;
            uniform vec2 u_mouse;
            uniform float u_power;
            uniform float u_strength;

            float hash(vec2 p) {
                return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
            }

            float noise(vec2 p) {
                vec2 i = floor(p);
                vec2 f = fract(p);
                float a = hash(i);
                float b = hash(i + vec2(1.0, 0.0));
                float c = hash(i + vec2(0.0, 1.0));
                float d = hash(i + vec2(1.0, 1.0));
                vec2 u = f * f * (3.0 - 2.0 * f);
                return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
            }

            float fbm(vec2 p) {
                float v = 0.0;
                float a = 0.5;
                for (int i = 0; i < 3; i++) {
                    v += a * noise(p);
                    p *= 2.0;
                    a *= 0.5;
                }
                return v;
            }

            void main() {
                vec2 uv = gl_FragCoord.xy / u_resolution.xy;
                vec2 p = uv - 0.5;
                p.x *= u_resolution.x / u_resolution.y;

                vec2 m = u_mouse * 0.08;
                float t = u_time * 0.08 * u_power;

                float r = length(p - m);
                float n = fbm(p * 2.7 + vec2(t, -t));

                float hollow = smoothstep(0.08, 0.22, r);
                float ring = smoothstep(0.32, 0.08, abs(r - 0.25 - n * 0.035));
                float outer = smoothstep(0.62, 0.18, r);

                vec3 color = mix(u_colorA, u_colorB, n);
                color = mix(color, u_colorC, smoothstep(0.2, 0.85, r + n * 0.22));

                float alpha = (ring * 0.26 + outer * 0.08) * hollow;
                alpha *= smoothstep(0.72, 0.0, r);
                alpha *= u_strength;

                gl_FragColor = vec4(color, alpha);
            }
        `

        function compile(type: number, source: string) {
            const shader = gl.createShader(type)
            if (!shader) return null
            gl.shaderSource(shader, source)
            gl.compileShader(shader)
            return shader
        }

        const vs = compile(gl.VERTEX_SHADER, vertex)
        const fs = compile(gl.FRAGMENT_SHADER, fragment)
        if (!vs || !fs) return

        const program = gl.createProgram()
        if (!program) return

        gl.attachShader(program, vs)
        gl.attachShader(program, fs)
        gl.linkProgram(program)
        gl.useProgram(program)

        const buffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
        )

        const position = gl.getAttribLocation(program, "position")
        gl.enableVertexAttribArray(position)
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

        const uResolution = gl.getUniformLocation(program, "u_resolution")
        const uTime = gl.getUniformLocation(program, "u_time")
        const uColorA = gl.getUniformLocation(program, "u_colorA")
        const uColorB = gl.getUniformLocation(program, "u_colorB")
        const uColorC = gl.getUniformLocation(program, "u_colorC")
        const uMouse = gl.getUniformLocation(program, "u_mouse")
        const uPower = gl.getUniformLocation(program, "u_power")
        const uStrength = gl.getUniformLocation(program, "u_strength")

        const power =
            intensity === "Calm" ? 0.5 : intensity === "Smooth" ? 0.8 : 1

        function resize() {
            const rect = canvas.getBoundingClientRect()
            const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
            const w = Math.max(1, Math.floor(rect.width * dpr))
            const h = Math.max(1, Math.floor(rect.height * dpr))

            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w
                canvas.height = h
                gl.viewport(0, 0, w, h)
            }
        }

        function render(time: number) {
            if (!isVisible || isStatic) return

            resize()

            gl.clearColor(0, 0, 0, 0)
            gl.clear(gl.COLOR_BUFFER_BIT)

            gl.uniform2f(uResolution, canvas.width, canvas.height)
            gl.uniform1f(uTime, animate ? time * 0.001 : 0)
            gl.uniform3fv(uColorA, hexToRgb(colorA))
            gl.uniform3fv(uColorB, hexToRgb(colorB))
            gl.uniform3fv(uColorC, hexToRgb(colorC))
            gl.uniform2f(uMouse, mouseRef.current.x, -mouseRef.current.y)
            gl.uniform1f(uPower, power)
            gl.uniform1f(uStrength, Math.max(0, Math.min(1, strength)))

            gl.drawArrays(gl.TRIANGLES, 0, 6)
            rafRef.current = requestAnimationFrame(render)
        }

        rafRef.current = requestAnimationFrame(render)

        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current)
            gl.deleteProgram(program)
            gl.deleteShader(vs)
            gl.deleteShader(fs)
            gl.deleteBuffer(buffer)
        }
    }, [
        colorA,
        colorB,
        colorC,
        animate,
        intensity,
        strength,
        isVisible,
        isStatic,
    ])

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: "absolute",
                width: "132%",
                height: "132%",
                inset: "-16%",
                pointerEvents: "none",
                filter: "blur(11px) saturate(1.08)",
                opacity: 1,
                mixBlendMode: "screen",
            }}
        />
    )
}

function LoaderSvg({
    size,
    id,
    gradientId,
    strokeWidth,
    speed,
    animate,
    morph,
    config,
    style,
}: any) {
    const animation = animate ? `dash-${id} ${speed}s infinite linear` : "none"
    const ringAnimation = animate
        ? `dash-${id} ${Math.max(1, speed * (0.72 + config.fast))}s infinite linear`
        : "none"

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 200 200"
            style={{
                overflow: "visible",
                pointerEvents: "none",
                transformOrigin: "center",
                ...style,
            }}
        >
            <g
                style={{
                    transformOrigin: "100px 100px",
                    animation: animate
                        ? `pulse-${id} ${speed * 1.1}s infinite ease-in-out`
                        : "none",
                }}
            >
                <path
                    d={config.pathA}
                    fill="none"
                    stroke={`url(#${gradientId})`}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={config.mainDash}
                    style={{ animation }}
                >
                    {animate && morph && (
                        <animate
                            attributeName="d"
                            values={`${config.pathA};${config.pathB};${config.pathC};${config.pathA}`}
                            dur={`${Math.max(4, speed * 1.8)}s`}
                            repeatCount="indefinite"
                        />
                    )}
                </path>

                <circle
                    cx="100"
                    cy="100"
                    r="64"
                    fill="none"
                    stroke={`url(#${gradientId})`}
                    strokeWidth={Math.max(1, strokeWidth * 0.9)}
                    strokeLinecap="round"
                    strokeDasharray={config.circleDash}
                    opacity={config.circleOpacity}
                    style={{ animation: ringAnimation }}
                />

                {config.extra && (
                    <circle
                        cx="100"
                        cy="100"
                        r="44"
                        fill="none"
                        stroke={`url(#${gradientId})`}
                        strokeWidth={Math.max(1, strokeWidth * 0.34)}
                        strokeLinecap="round"
                        strokeDasharray="14 52"
                        opacity="0.36"
                        style={{ animation }}
                    />
                )}
            </g>
        </svg>
    )
}

function ParticleRing({
    id,
    size,
    gradientId,
    speed,
    animate,
    intensity,
}: any) {
    const count = intensity === "Calm" ? 4 : intensity === "Smooth" ? 6 : 8

    const particles = React.useMemo(
        () =>
            Array.from({ length: count }, (_, i) => {
                const angle = (i / count) * Math.PI * 2
                const radius = 86 + ((i * 9) % 14)

                return {
                    x: 100 + Math.cos(angle) * radius,
                    y: 100 + Math.sin(angle) * radius,
                    r: 1 + (i % 3) * 0.35,
                    delay: (i % 6) * 0.22,
                    opacity: 0.12 + (i % 4) * 0.07,
                }
            }),
        [count]
    )

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 200 200"
            style={{
                position: "absolute",
                overflow: "visible",
                pointerEvents: "none",
                opacity: 0.62,
            }}
        >
            <g
                style={{
                    transformOrigin: "100px 100px",
                    animation: animate
                        ? `dash-${id} ${Math.max(12, speed * 2.2)}s infinite linear`
                        : "none",
                }}
            >
                {particles.map((p, i) => (
                    <circle
                        key={i}
                        cx={p.x}
                        cy={p.y}
                        r={p.r}
                        fill={`url(#${gradientId})`}
                        opacity={p.opacity}
                        style={{
                            transformOrigin: `${p.x}px ${p.y}px`,
                            animation: animate
                                ? `float-${id} ${4 + (i % 4) * 0.5}s ${p.delay}s infinite ease-in-out`
                                : "none",
                        }}
                    />
                ))}
            </g>
        </svg>
    )
}

function getPalette(
    preset: Props["appearance"]["preset"],
    brand: string,
    a: string,
    b: string,
    c: string,
    adapt: boolean
) {
    if (preset === "Custom") return { a, b, c }
    if (preset === "Flux") return { a: "#7DF9FF", b: "#5B5CFF", c: "#D946EF" }
    if (preset === "Aurora") return { a: "#A7F3D0", b: "#60A5FA", c: "#C084FC" }
    if (preset === "Ember") return { a: "#FDE68A", b: "#FB7185", c: "#C026D3" }
    if (preset === "Ocean") return { a: "#67E8F9", b: "#2563EB", c: "#4F46E5" }

    return {
        a: brand,
        b: mixHex(brand, adapt ? "#FFFFFF" : "#050014", 0.32),
        c: mixHex(brand, "#C084FC", 0.48),
    }
}

function hexToRgb(hex: string) {
    const value = String(hex || "#ffffff").replace("#", "")
    const safe =
        value.length === 3
            ? value
                  .split("")
                  .map((x) => x + x)
                  .join("")
            : value
    const bigint = parseInt(safe || "ffffff", 16)

    return new Float32Array([
        ((bigint >> 16) & 255) / 255,
        ((bigint >> 8) & 255) / 255,
        (bigint & 255) / 255,
    ])
}

function mixHex(a: string, b: string, amount: number) {
    const ar = hexToRgb(a)
    const br = hexToRgb(b)

    const r = Math.round((ar[0] * (1 - amount) + br[0] * amount) * 255)
    const g = Math.round((ar[1] * (1 - amount) + br[1] * amount) * 255)
    const bl = Math.round((ar[2] * (1 - amount) + br[2] * amount) * 255)

    return `#${[r, g, bl].map((x) => x.toString(16).padStart(2, "0")).join("")}`
}

function getSpeed(intensity: Props["motion"]["intensity"]) {
    if (intensity === "Calm") return 26
    if (intensity === "Smooth") return 21
    return 16
}

function getShapeConfig(shape: Props["appearance"]["shape"]) {
    const pathA =
        "m 164,100 c 0,-35.346224 -28.65378,-64 -64,-64 -35.346224,0 -64,28.653776 -64,64 0,35.34622 28.653776,64 64,64 35.34622,0 64,-26.21502 64,-64 0,-37.784981 -26.92058,-64 -64,-64 -37.079421,0 -65.267479,26.922736 -64,64 1.267479,37.07726 26.703171,65.05317 64,64 37.29683,-1.05317 64,-64 64,-64"
    const pathB =
        "m 162,96 c 2,-33 -24,-62 -60,-66 -39,-4 -67,25 -68,62 -1,38 27,69 65,68 34,-1 66,-22 66,-61 0,-35 -23,-65 -62,-66 -36,-1 -69,24 -68,65 1,39 29,64 65,65 39,1 62,-67 62,-67"
    const pathC =
        "m 166,104 c -2,-38 -31,-66 -68,-64 -33,2 -62,29 -61,64 1,38 30,63 66,62 39,-1 61,-30 60,-66 -1,-40 -30,-62 -66,-61 -38,1 -63,28 -62,64 1,35 26,64 66,63 36,-1 65,-62 65,-62"

    if (shape === "Minimal") {
        return {
            pathA,
            pathB,
            pathC,
            mainDash: "130 900",
            circleDash: "20 76",
            fast: 0.56,
            blur: 0,
            contrast: 1,
            alpha: 0,
            extra: false,
            circleOpacity: 0.62,
        }
    }

    if (shape === "Aurora") {
        return {
            pathA,
            pathB,
            pathC,
            mainDash: "250 900",
            circleDash: "42 96",
            fast: 0.72,
            blur: 4,
            contrast: 14,
            alpha: -6,
            extra: false,
            circleOpacity: 0.58,
        }
    }

    if (shape === "Plasma") {
        return {
            pathA,
            pathB,
            pathC,
            mainDash: "145 620",
            circleDash: "22 52",
            fast: 0.44,
            blur: 6,
            contrast: 20,
            alpha: -9,
            extra: true,
            circleOpacity: 0.78,
        }
    }

    return {
        pathA,
        pathB,
        pathC,
        mainDash: "190 820",
        circleDash: "28 62",
        fast: 0.5,
        blur: 6,
        contrast: 18,
        alpha: -8,
        extra: false,
        circleOpacity: 0.78,
    }
}

LiquidFluxLoader.defaultProps = {
    width: 220,
    height: 220,
    appearance: {
        scaleMode: "Fixed",
        preset: "Aurora",
        size: 220,
        strokeWidth: 22,
        shape: "Liquid",
        brandColor: "#7DF9FF",
        colorA: "#7DF9FF",
        colorB: "#5B5CFF",
        colorC: "#D946EF",
        background: "rgba(0,0,0,0)",
        adaptTheme: false,
    },
    motion: {
        animate: true,
        intensity: "Calm",
        magnetic: true,
        reverse: false,
    },
    effects: {
        shader: true,
        shaderStrength: 0.58,
        glow: true,
        glowBlur: 16,
        glowOpacity: 0.28,
        particles: false,
        morph: true,
        goo: true,
        autoPerformance: true,
    },
    center: {
        show: false,
        text: "Loading",
        color: "#FFFFFF",
        opacity: 1,
        font: {
            fontFamily: "Inter",
            fontSize: 15,
            fontWeight: 700,
            lineHeight: "1em",
        },
    },
}

addPropertyControls(LiquidFluxLoader, {
    appearance: {
        type: ControlType.Object,
        title: "Appearance",
        controls: {
            scaleMode: {
                type: ControlType.Enum,
                title: "Scale",
                options: ["Fixed", "Fill"],
                defaultValue: "Fixed",
            },
            size: {
                type: ControlType.Number,
                title: "Loader Size",
                defaultValue: 220,
                min: 80,
                max: 700,
                step: 1,
                hidden: (p) => p.scaleMode === "Fill",
            },
            preset: {
                type: ControlType.Enum,
                title: "Preset",
                options: ["Flux", "Aurora", "Ember", "Ocean", "Mono", "Custom"],
                defaultValue: "Aurora",
            },
            shape: {
                type: ControlType.Enum,
                title: "Shape",
                options: ["Liquid", "Plasma", "Aurora", "Minimal"],
                defaultValue: "Liquid",
            },
            strokeWidth: {
                type: ControlType.Number,
                title: "Stroke",
                defaultValue: 22,
                min: 2,
                max: 80,
                step: 1,
            },
            brandColor: {
                type: ControlType.Color,
                title: "Brand",
                defaultValue: "#7DF9FF",
                hidden: (p) => p.preset !== "Mono",
            },
            adaptTheme: {
                type: ControlType.Boolean,
                title: "Theme Adapt",
                defaultValue: false,
                hidden: (p) => p.preset !== "Mono",
            },
            colorA: {
                type: ControlType.Color,
                title: "Color A",
                defaultValue: "#7DF9FF",
                hidden: (p) => p.preset !== "Custom",
            },
            colorB: {
                type: ControlType.Color,
                title: "Color B",
                defaultValue: "#5B5CFF",
                hidden: (p) => p.preset !== "Custom",
            },
            colorC: {
                type: ControlType.Color,
                title: "Color C",
                defaultValue: "#D946EF",
                hidden: (p) => p.preset !== "Custom",
            },
            background: {
                type: ControlType.Color,
                title: "Background",
                defaultValue: "rgba(0,0,0,0)",
            },
        },
    },
    motion: {
        type: ControlType.Object,
        title: "Motion",
        controls: {
            animate: {
                type: ControlType.Boolean,
                title: "Animate",
                defaultValue: true,
            },
            intensity: {
                type: ControlType.Enum,
                title: "Intensity",
                options: ["Calm", "Smooth", "Active"],
                defaultValue: "Calm",
                hidden: (p) => !p.animate,
            },
            magnetic: {
                type: ControlType.Boolean,
                title: "Magnetic",
                defaultValue: true,
            },
            reverse: {
                type: ControlType.Boolean,
                title: "Reverse",
                defaultValue: false,
                hidden: (p) => !p.animate,
            },
        },
    },
    effects: {
        type: ControlType.Object,
        title: "Effects",
        controls: {
            shader: {
                type: ControlType.Boolean,
                title: "Shader Aura",
                defaultValue: true,
            },
            shaderStrength: {
                type: ControlType.Number,
                title: "Shader Strength",
                defaultValue: 0.58,
                min: 0,
                max: 1,
                step: 0.05,
                hidden: (p) => !p.shader,
            },
            glow: {
                type: ControlType.Boolean,
                title: "Glow",
                defaultValue: true,
            },
            glowBlur: {
                type: ControlType.Number,
                title: "Glow Blur",
                defaultValue: 16,
                min: 0,
                max: 40,
                step: 1,
                hidden: (p) => !p.glow,
            },
            glowOpacity: {
                type: ControlType.Number,
                title: "Glow Opacity",
                defaultValue: 0.28,
                min: 0,
                max: 1,
                step: 0.05,
                hidden: (p) => !p.glow,
            },
            particles: {
                type: ControlType.Boolean,
                title: "Particles",
                defaultValue: false,
            },
            morph: {
                type: ControlType.Boolean,
                title: "Morph",
                defaultValue: true,
            },
            goo: {
                type: ControlType.Boolean,
                title: "Liquid Filter",
                defaultValue: true,
            },
            autoPerformance: {
                type: ControlType.Boolean,
                title: "Auto Optimize",
                defaultValue: true,
            },
        },
    },
    center: {
        type: ControlType.Object,
        title: "Center Text",
        controls: {
            show: {
                type: ControlType.Boolean,
                title: "Show",
                defaultValue: false,
            },
            text: {
                type: ControlType.String,
                title: "Text",
                defaultValue: "Loading",
                hidden: (p) => !p.show,
            },
            font: {
                type: ControlType.Font,
                title: "Font",
                controls: "extended",
                defaultFontType: "sans-serif",
                defaultValue: {
                    fontFamily: "Inter",
                    fontSize: 15,
                    fontWeight: 700,
                    lineHeight: "1em",
                },
                hidden: (p) => !p.show,
            },
            color: {
                type: ControlType.Color,
                title: "Color",
                defaultValue: "#FFFFFF",
                hidden: (p) => !p.show,
            },
            opacity: {
                type: ControlType.Number,
                title: "Opacity",
                defaultValue: 1,
                min: 0,
                max: 1,
                step: 0.05,
                hidden: (p) => !p.show,
            },
        },
    },
})
