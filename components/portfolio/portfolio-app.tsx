"use client"

import React from "react"
import Image from "next/image"
import { useState, useEffect, useCallback, useRef } from "react"
import {
  Download,
  Github,
  Mail,
  MapPin,
  Phone,
  ExternalLink,
  Briefcase,
  Code2,
  FolderOpen,
  Trophy,
  User,
  Volume2,
  VolumeX,
  Settings,
  ChevronRight,
  Linkedin,
  Instagram,
  Plus,
  Send,
  X,
  Menu,
  BarChart3,
} from "lucide-react"

// â”€â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
type TabId = "inicio" | "experiencia" | "habilidades" | "proyectos" | "logros" | "contacto"

interface Tab {
  id: TabId
  label: string
  icon: React.ComponentType<{ className?: string }>
}

interface UISettings {
  showGrid: boolean
  showScanlines: boolean
  showSeconds: boolean
  reducedMotion: boolean
}

type ThemePresetId = "teal" | "amber" | "ice"
type PanelBackgroundVariant =
  | "home"
  | "experience"
  | "skills"
  | "projects"
  | "achievements"
  | "contact"

const DEFAULT_UI_SETTINGS: UISettings = {
  showGrid: true,
  showScanlines: true,
  showSeconds: true,
  reducedMotion: false,
}

const UI_SETTINGS_STORAGE_KEY = "portfolio-ui-settings"
const UI_MUTED_STORAGE_KEY = "portfolio-ui-muted"
const UI_THEME_STORAGE_KEY = "portfolio-ui-theme"

const THEME_PRESETS: Record<
  ThemePresetId,
  {
    label: string
    accent: string
    vars: Record<`--${string}`, string>
  }
> = {
  teal: {
    label: "Teal",
    accent: "174 72% 52%",
    vars: {
      "--primary": "174 72% 52%",
      "--primary-foreground": "220 20% 6%",
      "--accent": "174 72% 52%",
      "--accent-foreground": "220 20% 6%",
      "--ring": "174 72% 52%",
      "--chart-1": "174 72% 52%",
      "--chart-2": "174 50% 40%",
      "--chart-3": "200 60% 45%",
      "--sidebar-primary": "174 72% 52%",
      "--sidebar-ring": "174 72% 52%",
    },
  },
  amber: {
    label: "Amber",
    accent: "38 92% 56%",
    vars: {
      "--primary": "38 92% 56%",
      "--primary-foreground": "28 40% 8%",
      "--accent": "38 92% 56%",
      "--accent-foreground": "28 40% 8%",
      "--ring": "38 92% 56%",
      "--chart-1": "38 92% 56%",
      "--chart-2": "24 85% 58%",
      "--chart-3": "10 82% 62%",
      "--sidebar-primary": "38 92% 56%",
      "--sidebar-ring": "38 92% 56%",
    },
  },
  ice: {
    label: "Ice",
    accent: "198 92% 62%",
    vars: {
      "--primary": "198 92% 62%",
      "--primary-foreground": "216 30% 10%",
      "--accent": "198 92% 62%",
      "--accent-foreground": "216 30% 10%",
      "--ring": "198 92% 62%",
      "--chart-1": "198 92% 62%",
      "--chart-2": "188 76% 58%",
      "--chart-3": "210 80% 66%",
      "--sidebar-primary": "198 92% 62%",
      "--sidebar-ring": "198 92% 62%",
    },
  },
}

const TABS: Tab[] = [
  { id: "inicio", label: "INICIO", icon: User },
  { id: "experiencia", label: "EXPERIENCIA", icon: Briefcase },
  { id: "habilidades", label: "HABILIDADES", icon: Code2 },
  { id: "proyectos", label: "PROYECTOS", icon: FolderOpen },
  { id: "logros", label: "LOGROS", icon: Trophy },
  { id: "contacto", label: "CONTACTO", icon: Mail },
]

const WHATSAPP_NUMBER = "56956335981"
const INSTAGRAM_PROFILE = "https://www.instagram.com/colacaino/"
const CV_FILE_PATH = "/cv_carlos_gonzalez_dev.pdf"

const PANEL_BACKGROUND_STYLES: Record<
  PanelBackgroundVariant,
  {
    tint: string
    glowA: string
    glowB: string
    glowCore: string
  }
> = {
  home: {
    tint: "from-cyan-400/38 via-transparent to-emerald-400/30",
    glowA: "bg-cyan-400/35",
    glowB: "bg-emerald-400/30",
    glowCore: "bg-cyan-300/24",
  },
  experience: {
    tint: "from-blue-500/36 via-transparent to-violet-400/28",
    glowA: "bg-blue-400/34",
    glowB: "bg-violet-400/30",
    glowCore: "bg-indigo-300/22",
  },
  skills: {
    tint: "from-sky-400/36 via-transparent to-teal-400/28",
    glowA: "bg-sky-400/34",
    glowB: "bg-teal-400/30",
    glowCore: "bg-cyan-200/22",
  },
  projects: {
    tint: "from-amber-400/36 via-transparent to-orange-400/30",
    glowA: "bg-amber-400/34",
    glowB: "bg-orange-400/30",
    glowCore: "bg-yellow-200/20",
  },
  achievements: {
    tint: "from-amber-400/38 via-transparent to-fuchsia-400/30",
    glowA: "bg-amber-400/36",
    glowB: "bg-fuchsia-400/30",
    glowCore: "bg-pink-300/22",
  },
  contact: {
    tint: "from-pink-400/38 via-transparent to-indigo-400/30",
    glowA: "bg-pink-400/34",
    glowB: "bg-indigo-400/30",
    glowCore: "bg-violet-200/22",
  },
}

// â”€â”€â”€ SVG Tech Icons â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function TechIcon({ name, className = "" }: { name: string; className?: string }) {
  const icons: Record<string, string> = {
    "React": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
    "JavaScript (ES6+)": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg",
    "HTML5 / CSS3": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg",
    "Tailwind CSS": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg",
    "React Router": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/reactrouter/reactrouter-original.svg",
    "Vite": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vitejs/vitejs-original.svg",
    "Node.js": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg",
    "Express.js": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/express/express-original.svg",
    "APIs REST": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg",
    "JWT / bcrypt": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/json/json-original.svg",
    "Java": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg",
    "Python": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg",
    "PHP": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg",
    "PostgreSQL": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg",
    "MySQL": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg",
    "MongoDB": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.svg",
    "Redis": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/redis/redis-original.svg",
    "SQL Queries": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/azuresqldatabase/azuresqldatabase-original.svg",
    "AWS": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/amazonwebservices/amazonwebservices-original-wordmark.svg",
    "Vercel": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vercel/vercel-original.svg",
    "Railway": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/railway/railway-original.svg",
    "Git & GitHub": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg",
    "Docker": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg",
    "Linux": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/linux/linux-original.svg",
    "Socket.IO": "https://cdn.simpleicons.org/socketdotio/ffffff",
    "WebRTC / LiveKit": "https://cdn.simpleicons.org/livekit/ff5bd9",
    "MercadoPago API": "https://cdn.simpleicons.org/mercadopago/00B1EA",
    "WordPress": "https://cdn.simpleicons.org/wordpress/21759B",
    "Scrum": "https://cdn.simpleicons.org/jira/2684FF",
  }

  const src = icons[name]
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return <Code2 className={`${className} text-primary/80`} aria-hidden="true" />
  }

  return (
    <img
      src={src || "/placeholder.svg"}
      alt={name}
      className={`${className} object-contain drop-shadow-sm`}
      width={24}
      height={24}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}

function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M19.11 17.21c-.27-.14-1.58-.78-1.83-.87-.24-.09-.42-.14-.6.14-.18.27-.69.87-.85 1.05-.15.18-.31.2-.58.07-.27-.14-1.12-.41-2.14-1.31-.79-.71-1.32-1.58-1.48-1.85-.16-.27-.02-.42.12-.56.12-.12.27-.31.41-.47.14-.16.18-.27.27-.45.09-.18.04-.34-.02-.47-.07-.14-.6-1.45-.82-1.99-.22-.52-.44-.45-.6-.46l-.51-.01c-.18 0-.47.07-.71.34-.24.27-.92.9-.92 2.2 0 1.3.94 2.56 1.08 2.73.13.18 1.84 2.81 4.46 3.94.62.27 1.11.43 1.49.55.63.2 1.2.17 1.65.1.5-.08 1.58-.64 1.8-1.26.22-.62.22-1.15.16-1.26-.06-.11-.24-.18-.51-.31z"
      />
      <path
        fill="currentColor"
        d="M16.01 3C8.83 3 3 8.83 3 16c0 2.3.6 4.53 1.74 6.5L3 29l6.7-1.75A12.95 12.95 0 0 0 16 29c7.18 0 13-5.83 13-13S23.18 3 16.01 3zm0 23.78c-2.03 0-4.02-.54-5.75-1.56l-.41-.24-3.98 1.04 1.06-3.88-.26-.44A10.73 10.73 0 0 1 5.23 16c0-5.94 4.84-10.78 10.78-10.78 5.94 0 10.78 4.84 10.78 10.78 0 5.94-4.84 10.78-10.78 10.78z"
      />
    </svg>
  )
}

// â”€â”€â”€ Main App Shell â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function CS2App() {
  const [activeTab, setActiveTab] = useState<TabId>("inicio")
  const [time, setTime] = useState("")
  const [panelKey, setPanelKey] = useState(0)
  const [waOpen, setWaOpen] = useState(false)
  const [socialMenuOpen, setSocialMenuOpen] = useState(false)
  const [waMessage, setWaMessage] = useState("")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [settings, setSettings] = useState<UISettings>(DEFAULT_UI_SETTINGS)
  const [themePreset, setThemePreset] = useState<ThemePresetId>("teal")
  const audioContextRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    if (typeof window === "undefined") return

    try {
      const storedSettings = window.localStorage.getItem(UI_SETTINGS_STORAGE_KEY)
      if (storedSettings) {
        const parsed = JSON.parse(storedSettings) as Partial<UISettings>
        setSettings((prev) => ({ ...prev, ...parsed }))
      }

      const storedMuted = window.localStorage.getItem(UI_MUTED_STORAGE_KEY)
      if (storedMuted !== null) {
        setIsMuted(storedMuted === "true")
      }

      const storedTheme = window.localStorage.getItem(UI_THEME_STORAGE_KEY)
      if (storedTheme === "teal" || storedTheme === "amber" || storedTheme === "ice") {
        setThemePreset(storedTheme)
      }
    } catch {
      // Ignore invalid storage values and keep defaults.
    }
  }, [])

  useEffect(() => {
    if (typeof window === "undefined") return
    window.localStorage.setItem(UI_SETTINGS_STORAGE_KEY, JSON.stringify(settings))
  }, [settings])

  useEffect(() => {
    if (typeof window === "undefined") return
    window.localStorage.setItem(UI_MUTED_STORAGE_KEY, String(isMuted))
  }, [isMuted])

  useEffect(() => {
    if (typeof window === "undefined") return
    window.localStorage.setItem(UI_THEME_STORAGE_KEY, themePreset)
  }, [themePreset])

  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        void audioContextRef.current.close()
      }
    }
  }, [])

  const playUISound = useCallback(
    (tone: "tab" | "toggle" | "open" | "panel" = "toggle") => {
      if (isMuted || typeof window === "undefined") return

      const AudioCtor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioCtor) return

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtor()
      }

      const ctx = audioContextRef.current
      if (ctx.state === "suspended") {
        void ctx.resume()
      }

      const presets: Record<"tab" | "toggle" | "open" | "panel", { frequency: number; duration: number; type: OscillatorType }> = {
        tab: { frequency: 520, duration: 0.06, type: "square" },
        toggle: { frequency: 700, duration: 0.05, type: "triangle" },
        open: { frequency: 380, duration: 0.08, type: "sine" },
        panel: { frequency: 610, duration: 0.045, type: "sine" },
      }

      const preset = presets[tone]
      const now = ctx.currentTime
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.type = preset.type
      oscillator.frequency.value = preset.frequency
      gainNode.gain.setValueAtTime(0.0001, now)
      gainNode.gain.exponentialRampToValueAtTime(0.05, now + 0.01)
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + preset.duration)

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)
      oscillator.start(now)
      oscillator.stop(now + preset.duration)
    },
    [isMuted]
  )

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      const timeOptions: Intl.DateTimeFormatOptions = settings.showSeconds
        ? { hour: "2-digit", minute: "2-digit", second: "2-digit" }
        : { hour: "2-digit", minute: "2-digit" }

      setTime(
        now.toLocaleTimeString("es-CL", timeOptions)
      )
    }
    tick()
    const id = setInterval(tick, settings.showSeconds ? 1000 : 30000)
    return () => clearInterval(id)
  }, [settings.showSeconds])

  const switchTab = useCallback((tab: TabId) => {
    setActiveTab(tab)
    setPanelKey((k) => k + 1)
    setMobileMenuOpen(false)
    playUISound("tab")
  }, [playUISound])

  const toggleSetting = useCallback(
    (key: keyof UISettings) => {
      setSettings((prev) => ({ ...prev, [key]: !prev[key] }))
      playUISound("toggle")
    },
    [playUISound]
  )

  const toggleMute = useCallback(() => {
    if (!isMuted) {
      playUISound("toggle")
    }
    setIsMuted((prev) => !prev)
  }, [isMuted, playUISound])

  const toggleSettingsPanel = useCallback(() => {
    setSettingsOpen((prev) => !prev)
    playUISound("open")
  }, [playUISound])

  const handleThemeChange = useCallback(
    (preset: ThemePresetId) => {
      setThemePreset(preset)
      playUISound("toggle")
    },
    [playUISound]
  )

  const playPanelSelectSound = useCallback(() => {
    playUISound("panel")
  }, [playUISound])

  const toggleSocialMenu = useCallback(() => {
    setSocialMenuOpen((prev) => !prev)
    playUISound("open")
  }, [playUISound])

  const openWhatsAppChat = useCallback(() => {
    setWaOpen(true)
    setSocialMenuOpen(false)
    playUISound("open")
  }, [playUISound])

  const openInstagram = useCallback(() => {
    window.open(INSTAGRAM_PROFILE, "_blank", "noopener,noreferrer")
    setSocialMenuOpen(false)
    playUISound("open")
  }, [playUISound])

  useEffect(() => {
    if (!settingsOpen && !socialMenuOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSettingsOpen(false)
        setSocialMenuOpen(false)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [settingsOpen, socialMenuOpen])

  const sendWhatsApp = () => {
    if (!waMessage.trim()) return
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`
    window.open(url, "_blank")
    setWaMessage("")
    setWaOpen(false)
    playUISound("open")
  }

  const themeVars = THEME_PRESETS[themePreset].vars as React.CSSProperties

  return (
    <div
      style={themeVars}
      className={`fixed inset-0 flex flex-col overflow-hidden bg-background ${
        settings.showGrid ? "bg-grid-pattern" : ""
      } ${settings.reducedMotion ? "reduced-motion" : ""}`}
    >
      {/* â”€â”€â”€ Top Nav Bar â”€â”€â”€ */}
      <TopBar
        activeTab={activeTab}
        onTabChange={switchTab}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        isMuted={isMuted}
        settingsOpen={settingsOpen}
        onToggleMute={toggleMute}
        onToggleSettings={toggleSettingsPanel}
      />

      {settingsOpen && (
        <>
          <button
            type="button"
            aria-label="Cerrar panel de configuracion"
            className="absolute inset-0 z-40 bg-black/20"
            onClick={() => setSettingsOpen(false)}
          />
          <div className="absolute top-[58px] right-3 z-[60] w-[min(92vw,340px)] border border-border/60 bg-card/95 backdrop-blur-md animate-panel-in">
            <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
              <div>
                <p className="font-mono text-[11px] tracking-[0.2em] text-primary uppercase">Preferencias</p>
                <p className="font-mono text-[9px] tracking-[0.15em] text-muted-foreground uppercase">UI Controls</p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Cerrar ajustes"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-2">
              <SettingToggle
                title="Reloj con segundos"
                description="Muestra hh:mm:ss en la barra inferior."
                value={settings.showSeconds}
                onToggle={() => toggleSetting("showSeconds")}
              />
              <SettingToggle
                title="Animaciones"
                description="Activa transiciones y efectos visuales."
                value={!settings.reducedMotion}
                onToggle={() => toggleSetting("reducedMotion")}
              />
              <SettingToggle
                title="Efecto scanline"
                description="Overlay estilo CRT en cada panel."
                value={settings.showScanlines}
                onToggle={() => toggleSetting("showScanlines")}
              />
              <SettingToggle
                title="Grid de fondo"
                description="Muestra la cuadricula tecnica de fondo."
                value={settings.showGrid}
                onToggle={() => toggleSetting("showGrid")}
              />

              <ThemePresetSelector
                activeTheme={themePreset}
                onSelectTheme={handleThemeChange}
              />
            </div>
          </div>
        </>
      )}

      {/* â”€â”€â”€ Mobile dropdown menu â”€â”€â”€ */}
      {mobileMenuOpen && (
        <div className="absolute top-[52px] left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-b border-border/60 md:hidden animate-panel-in">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`w-full flex items-center gap-3 px-5 py-3 font-mono text-[11px] tracking-[0.15em] transition-all ${
                  isActive
                    ? "text-primary bg-primary/10 border-l-2 border-l-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/20 border-l-2 border-l-transparent"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            )
          })}
        </div>
      )}

      {/* â”€â”€â”€ Content Area â”€â”€â”€ */}
      <div className="relative flex-1 overflow-hidden">
        <div key={panelKey} className="absolute inset-0 animate-panel-in">
          <PanelContent
            tab={activeTab}
            showScanlines={settings.showScanlines}
            showGrid={settings.showGrid}
            onInternalSelect={playPanelSelectSound}
          />
        </div>
      </div>

      {/* â”€â”€â”€ Bottom Status Bar â”€â”€â”€ */}
      <BottomBar time={time} />

      {/* â”€â”€â”€ Social floating actions â”€â”€â”€ */}
      <div className="fixed bottom-16 left-4 z-50 flex flex-col items-start gap-3 sm:bottom-14 sm:left-5">
        {/* Chat popup */}
        {waOpen && (
          <div className="animate-panel-in w-72 sm:w-80 border border-green-500/30 bg-card/95 backdrop-blur-md shadow-xl shadow-green-500/5">
            <div className="flex items-center justify-between border-b border-green-500/20 px-4 py-3 bg-green-500/5">
              <div className="flex items-center gap-2">
                <WhatsAppIcon className="h-4 w-4 text-green-500" />
                <span className="font-mono text-[11px] tracking-wider text-green-400 font-semibold">WHATSAPP</span>
              </div>
              <button type="button" onClick={() => setWaOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Cerrar chat">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4">
              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                Hola, escribe tu mensaje y te respondere lo antes posible.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendWhatsApp()}
                  placeholder="Escribe un mensaje..."
                  className="flex-1 bg-muted/50 border border-border px-3 py-2 font-mono text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-green-500/50 transition-colors"
                />
                <button
                  type="button"
                  onClick={sendWhatsApp}
                  className="flex items-center justify-center h-9 w-9 bg-green-500 text-white hover:bg-green-600 transition-colors flex-shrink-0"
                  aria-label="Enviar mensaje por WhatsApp"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Expanded social buttons */}
        {socialMenuOpen && (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={openWhatsAppChat}
              className="group animate-social-fly-in flex items-center gap-2 rounded-full border border-green-500/30 bg-card/95 px-3 py-2 text-green-400 shadow-lg backdrop-blur-md transition-all hover:border-green-500/50 hover:bg-green-500/10"
              style={{ animationDelay: "30ms" }}
              aria-label="Abrir chat de WhatsApp"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500 text-white">
                <WhatsAppIcon className="h-4 w-4" />
              </span>
              <span className="font-mono text-[10px] tracking-[0.15em] uppercase">WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={openInstagram}
              className="group animate-social-fly-in flex items-center gap-2 rounded-full border border-pink-400/30 bg-card/95 px-3 py-2 text-pink-300 shadow-lg backdrop-blur-md transition-all hover:border-pink-400/50 hover:bg-pink-400/10"
              style={{ animationDelay: "110ms" }}
              aria-label="Abrir Instagram"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 via-pink-500 to-amber-400 text-white">
                <Instagram className="h-4 w-4" />
              </span>
              <span className="font-mono text-[10px] tracking-[0.15em] uppercase">Instagram</span>
            </button>
          </div>
        )}

        {/* Main + button */}
        <button
          type="button"
          onClick={toggleSocialMenu}
          className={`group relative flex items-center justify-center h-12 w-12 rounded-full bg-primary text-primary-foreground shadow-lg transition-all duration-300 hover:brightness-110 hover:scale-110 ${
            !socialMenuOpen ? "animate-bounce-gentle" : ""
          }`}
          aria-label="Abrir menu social"
        >
          <Plus className={`h-5 w-5 transition-transform duration-300 ${socialMenuOpen ? "rotate-45" : ""}`} />
          {/* Ping indicator */}
          {!socialMenuOpen && (
            <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/80 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-primary/90" />
            </span>
          )}
        </button>
      </div>
    </div>
  )
}

// â”€â”€â”€ Top Navigation Bar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function TopBar({
  activeTab,
  onTabChange,
  mobileMenuOpen,
  setMobileMenuOpen,
  isMuted,
  settingsOpen,
  onToggleMute,
  onToggleSettings,
}: {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
  isMuted: boolean
  settingsOpen: boolean
  onToggleMute: () => void
  onToggleSettings: () => void
}) {
  return (
    <header className="relative z-30 flex items-center border-b border-border/60 bg-card/80 backdrop-blur-md">
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 sm:px-5 py-3 border-r border-border/40">
        <div className="flex h-8 w-8 items-center justify-center border border-primary/60 bg-primary/10">
          <span className="font-mono text-xs font-bold tracking-widest text-primary">CG</span>
        </div>
        <div className="hidden sm:flex flex-col">
          <span className="font-mono text-[11px] font-semibold tracking-[0.15em] text-foreground">
            CARLOS GONZALEZ
          </span>
          <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground">
            FULL STACK DEV
          </span>
        </div>
      </div>

      {/* Mobile hamburger */}
      <button
        type="button"
        className="md:hidden flex items-center justify-center px-4 py-4 text-muted-foreground hover:text-foreground transition-colors"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Active tab label (mobile only) */}
      <span className="md:hidden font-mono text-[11px] tracking-[0.15em] text-primary flex-1">
        {TABS.find((t) => t.id === activeTab)?.label}
      </span>

      {/* Desktop Tabs */}
      <nav className="hidden md:flex items-center flex-1 overflow-x-auto">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`relative flex items-center gap-2 px-4 lg:px-6 py-4 font-mono text-[11px] tracking-[0.15em] transition-all duration-200 whitespace-nowrap ${
                isActive
                  ? "text-primary bg-primary/5"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-0 left-3 right-3 h-[2px] bg-primary animate-tab-underline" />
              )}
            </button>
          )
        })}
      </nav>

      {/* Right side controls */}
      <div className="hidden lg:flex items-center gap-1 px-4 border-l border-border/40">
        <button
          type="button"
          onClick={onToggleMute}
          className={`p-2 transition-colors ${
            isMuted ? "text-rose-400/80 hover:text-rose-300" : "text-muted-foreground/40 hover:text-muted-foreground"
          }`}
          aria-label={isMuted ? "Activar sonido UI" : "Silenciar sonido UI"}
          title={isMuted ? "Sonido desactivado" : "Sonido activado"}
        >
          {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={onToggleSettings}
          className={`p-2 transition-colors ${
            settingsOpen
              ? "text-primary bg-primary/10"
              : "text-muted-foreground/40 hover:text-muted-foreground"
          }`}
          aria-label="Abrir ajustes visuales"
          title="Ajustes visuales"
        >
          <Settings className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  )
}

// â”€â”€â”€ Bottom Status Bar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function SettingToggle({
  title,
  description,
  value,
  onToggle,
}: {
  title: string
  description: string
  value: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="w-full mb-2 last:mb-0 flex items-center justify-between gap-3 border border-border/40 bg-card/40 px-3 py-2.5 text-left transition-colors hover:border-primary/40 hover:bg-primary/5"
    >
      <div>
        <p className="font-mono text-[10px] tracking-[0.15em] text-foreground uppercase">{title}</p>
        <p className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground">{description}</p>
      </div>
      <span
        className={`min-w-[42px] text-center border px-2 py-0.5 font-mono text-[9px] tracking-[0.15em] uppercase ${
          value
            ? "border-primary/40 bg-primary/15 text-primary"
            : "border-border/40 bg-muted/20 text-muted-foreground"
        }`}
      >
        {value ? "ON" : "OFF"}
      </span>
    </button>
  )
}

function ThemePresetSelector({
  activeTheme,
  onSelectTheme,
}: {
  activeTheme: ThemePresetId
  onSelectTheme: (preset: ThemePresetId) => void
}) {
  const themeEntries = Object.entries(THEME_PRESETS) as [
    ThemePresetId,
    (typeof THEME_PRESETS)[ThemePresetId]
  ][]

  return (
    <div className="mt-3 border-t border-border/40 pt-3">
      <p className="font-mono text-[10px] tracking-[0.15em] text-foreground uppercase mb-2">
        Tema de color
      </p>
      <div className="grid grid-cols-3 gap-2">
        {themeEntries.map(([presetId, preset]) => {
          const isActive = activeTheme === presetId
          return (
            <button
              key={presetId}
              type="button"
              onClick={() => onSelectTheme(presetId)}
              className={`border px-2 py-2 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors ${
                isActive
                  ? "border-primary/60 bg-primary/15 text-primary"
                  : "border-border/40 bg-card/40 text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              <span
                className="mx-auto mb-1 block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: `hsl(${preset.accent})` }}
              />
              {preset.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function BottomBar({ time }: { time: string }) {
  return (
    <footer className="relative z-20 flex items-center justify-between border-t border-border/60 bg-card/80 backdrop-blur-md px-3 sm:px-5 py-2">
      <div className="flex items-center gap-2 sm:gap-4">
        <span className="font-mono text-[10px] tracking-wider text-muted-foreground hidden sm:inline">
          Santiago, Chile
        </span>
      </div>

      <a
        href={CV_FILE_PATH}
        download
        className="group flex items-center gap-2 border border-primary/30 bg-primary/5 px-3 sm:px-4 py-1.5 font-mono text-[10px] tracking-[0.15em] text-primary transition-all hover:bg-primary/10 hover:border-primary/50"
      >
        <Download className="h-3 w-3" />
        <span className="hidden sm:inline">DESCARGAR CV</span>
        <span className="sm:hidden">CV</span>
      </a>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* <span className="font-mono text-[10px] text-muted-foreground/50 hidden md:inline">
          v1.0.0
        </span> */}
        <div className="h-3 w-px bg-border/50 hidden md:block" />
        <span className="font-mono text-[10px] tabular-nums text-primary/60">{time}</span>
      </div>
    </footer>
  )
}

// â”€â”€â”€ Panel Router â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function PanelContent({
  tab,
  showScanlines,
  showGrid,
  onInternalSelect,
}: {
  tab: TabId
  showScanlines: boolean
  showGrid: boolean
  onInternalSelect: () => void
}) {
  switch (tab) {
    case "inicio":
      return <HomePanel showScanlines={showScanlines} showGrid={showGrid} />
    case "experiencia":
      return <ExperiencePanel showScanlines={showScanlines} showGrid={showGrid} onInternalSelect={onInternalSelect} />
    case "habilidades":
      return <SkillsPanel showScanlines={showScanlines} showGrid={showGrid} onInternalSelect={onInternalSelect} />
    case "proyectos":
      return <ProjectsPanel showScanlines={showScanlines} showGrid={showGrid} onInternalSelect={onInternalSelect} />
    case "logros":
      return <AchievementsPanel showScanlines={showScanlines} showGrid={showGrid} />
    case "contacto":
      return <ContactPanel showScanlines={showScanlines} showGrid={showGrid} />
    default:
      return <HomePanel showScanlines={showScanlines} showGrid={showGrid} />
  }
}

// â”€â”€â”€ Background Image Layer (reusable) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function PanelBackground({
  opacity = "opacity-15",
  showScanline = true,
  showGrid = true,
  variant = "home",
}: {
  opacity?: string
  showScanline?: boolean
  showGrid?: boolean
  variant?: PanelBackgroundVariant
}) {
  const style = PANEL_BACKGROUND_STYLES[variant]

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className={`absolute inset-0 ${opacity}`}>
        <div className={`absolute inset-0 bg-gradient-to-br ${style.tint}`} />
        {showGrid && <div className="panel-grid-overlay absolute inset-0 opacity-85 mix-blend-screen" />}
        {showGrid && <div className="panel-lines absolute inset-0 opacity-60 mix-blend-screen" />}
        {showGrid && <div className="panel-noise absolute inset-0 opacity-65 mix-blend-soft-light" />}
        {showGrid && <div className="panel-grid-hotspots absolute inset-0 opacity-70 mix-blend-screen" />}
        <div className={`aurora-float absolute -top-16 left-[8%] h-80 w-80 rounded-full blur-[110px] ${style.glowA}`} />
        <div className={`aurora-float-slow absolute -bottom-24 right-[6%] h-[26rem] w-[26rem] rounded-full blur-[130px] ${style.glowB}`} />
        <div className={`aurora-pulse absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[150px] ${style.glowCore}`} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/35 to-background/55" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/45 via-transparent to-background/45" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,transparent_18%,hsl(220_20%_6%/_0.2)_100%)]" />
      {showScanline && <div className="scan-line-overlay absolute inset-0" />}
    </div>
  )
}

// â”€â”€â”€ HOME PANEL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function HomePanel({ showScanlines, showGrid }: { showScanlines: boolean; showGrid: boolean }) {
  const [statsOpen, setStatsOpen] = useState(false)
  const [useCompactStats, setUseCompactStats] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return

    const updateLayoutMode = () => {
      // Compact mode covers mobile widths and heavy zoom/short viewport heights.
      setUseCompactStats(window.innerWidth < 1024 || window.innerHeight < 760)
    }

    updateLayoutMode()
    window.addEventListener("resize", updateLayoutMode)
    return () => window.removeEventListener("resize", updateLayoutMode)
  }, [])

  useEffect(() => {
    if (!useCompactStats) {
      setStatsOpen(false)
    }
  }, [useCompactStats])

  useEffect(() => {
    if (!statsOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setStatsOpen(false)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [statsOpen])

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden relative">
      <PanelBackground
        opacity="opacity-95"
        showScanline={showScanlines}
        showGrid={showGrid}
        variant="home"
      />

      {/* Left: main profile area */}
      <div className="flex-1 min-h-0 flex flex-col items-center lg:flex-row lg:items-center justify-start lg:justify-center p-4 sm:p-6 lg:p-12 overflow-visible lg:overflow-auto relative z-10 gap-6 lg:gap-12">
        
        {/* Profile image with effects */}
        <div className="relative flex-shrink-0 group">
          <div className="absolute -inset-1 bg-gradient-to-br from-primary/40 via-primary/10 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative w-32 h-40 sm:w-40 sm:h-48 lg:w-52 lg:h-60 overflow-hidden border border-primary/30 bg-card/50">
            <Image
              src="/images/carlos.jpeg"
              alt="Carlos Gonzalez - Full Stack Developer"
              fill
              className="object-cover  hover:grayscale-0 transition-all duration-700 scale-105 hover:scale-110"
              sizes="(max-width: 640px) 128px, (max-width: 1024px) 160px, 208px"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
            <div className="absolute inset-0 bg-primary/5 mix-blend-overlay" />
          </div>
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-background/90 border border-primary/30 px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="font-mono text-[8px] tracking-[0.2em] text-primary uppercase">Disponible</span>
          </div>
        </div>

        {/* Text content */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
          <h1 className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-foreground lg:text-5xl text-balance">
            <span className="text-primary">CARLOS</span>{" "}
            <span className="text-foreground">GONZALEZ</span>
          </h1>

          <p className="font-mono text-[10px] sm:text-xs tracking-[0.3em] text-muted-foreground uppercase mt-2 lg:text-sm">
            FULL STACK DEVELOPER
          </p>

          <p className="max-w-lg text-xs sm:text-sm leading-relaxed text-muted-foreground mt-3 lg:mt-4 lg:text-base">
            Desarrollador Full Stack con experiencia en el desarrollo end-to-end de aplicaciones
            web modernas y escalables.
          </p>

          {/* Info row */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 mt-3 text-muted-foreground">
            <span className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-wider">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              Santiago, Chile
            </span>
            <span className="h-3 w-px bg-border hidden sm:block" />
            <span className="hidden sm:flex items-center gap-2 font-mono text-[11px] tracking-wider">
              <Phone className="h-3.5 w-3.5 text-primary" />
              +56 956335981
            </span>
            <span className="h-3 w-px bg-border hidden md:block" />
            <span className="hidden md:flex items-center gap-2 font-mono text-[11px] tracking-wider">
              <Mail className="h-3.5 w-3.5 text-primary" />
              gonzalezuribecarlos1@gmail.com
            </span>
          </div>

          {/* CTA buttons */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 sm:gap-3 mt-5 sm:mt-6">
            <a
              href={CV_FILE_PATH}
              download
              className="group flex items-center gap-2 sm:gap-3 bg-primary px-4 sm:px-6 py-2.5 sm:py-3 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.15em] text-primary-foreground transition-all animate-pulse-glow hover:brightness-110"
            >
              <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              DESCARGAR CV
            </a>
            <a
              href="https://github.com/colacaino"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 sm:gap-3 border border-border bg-card/50 px-4 sm:px-6 py-2.5 sm:py-3 font-mono text-[10px] sm:text-[11px] tracking-[0.15em] text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground"
            >
              <Github className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              GITHUB
            </a>
            <a
              href="https://www.linkedin.com/in/carlos-gonz%C3%A1lez-uribe-9b2358251/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 sm:gap-3 border border-[#0A66C2]/30 bg-[#0A66C2]/5 px-4 sm:px-6 py-2.5 sm:py-3 font-mono text-[10px] sm:text-[11px] tracking-[0.15em] text-[#0A66C2] transition-all hover:border-[#0A66C2]/60 hover:bg-[#0A66C2]/10"
            >
              <Linkedin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              LINKEDIN
            </a>
          </div>
        </div>
      </div>

      {/* Right: stats sidebar (desktop/tablet non-compact) */}
      {!useCompactStats && (
      <div className="w-full lg:w-72 xl:w-80 max-h-[38vh] lg:max-h-none border-t lg:border-t-0 lg:border-l border-border/40 bg-card/30 backdrop-blur-sm flex flex-col overflow-auto relative z-10">
        <div className="px-5 py-3 border-b border-border/40">
          <span className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
            Estadisticas
          </span>
        </div>

        <div className="flex-1 flex flex-col">
          <StatRow label="Proyectos Completados" value="5+" />
          <StatRow label="Tecnologias" value="20+" />
          <StatRow label="Certificaciones" value="4" />
          <StatRow label="WorldSkills Chile" value="#1" highlight />
          <StatRow label="Experiencia Laboral" value="5" />
          <StatRow label="Analista Programador" value="Hecho" />
          <StatRow label="Ingenieria en Informatica" value="En curso" />

          <div className="px-5 py-3 border-t border-border/40 mt-auto">
            <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground/60 uppercase mb-2 block">
              Stack Principal
            </span>
            <div className="flex flex-wrap gap-1.5">
              {["React", "Node.js", "PostgreSQL", "Express.js", "Tailwind CSS", "Git & GitHub"].map((t) => (
                <span
                  key={t}
                  className="flex items-center gap-1.5 border border-primary/20 bg-primary/5 px-2 py-0.5 font-mono text-[9px] tracking-wider text-primary/70"
                >
                  <TechIcon name={t} className="h-3 w-3" />
                  {t.split(" ")[0]}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Compact stats toggle + overlay */}
      {useCompactStats && (
        <>
          <button
            type="button"
            onClick={() => setStatsOpen((prev) => !prev)}
            className={`absolute bottom-4 right-4 z-30 flex items-center gap-2 rounded-full border px-3 py-2 font-mono text-[10px] tracking-[0.15em] uppercase transition-all ${
              statsOpen
                ? "border-primary/60 bg-primary/20 text-primary"
                : "border-border/60 bg-card/90 text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
            aria-expanded={statsOpen}
            aria-label={statsOpen ? "Cerrar estadisticas" : "Abrir estadisticas"}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Stats
          </button>

          {statsOpen && (
            <>
              <button
                type="button"
                aria-label="Cerrar panel de estadisticas"
                className="absolute inset-0 z-20 bg-black/35"
                onClick={() => setStatsOpen(false)}
              />

              <div className="absolute inset-x-3 bottom-3 z-30 max-h-[70vh] overflow-auto border border-border/60 bg-card/95 backdrop-blur-md animate-panel-in">
                <div className="flex items-center justify-between px-5 py-3 border-b border-border/40">
                  <span className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
                    Estadisticas
                  </span>
                  <button
                    type="button"
                    onClick={() => setStatsOpen(false)}
                    className="flex items-center gap-1.5 border border-border/60 bg-card/80 px-2 py-1 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:border-primary/40 hover:text-foreground"
                    aria-label="Cerrar estadisticas"
                  >
                    <X className="h-3 w-3" />
                    Cerrar
                  </button>
                </div>

                <div className="flex flex-col">
                  <StatRow label="Proyectos Completados" value="5+" />
                  <StatRow label="Tecnologias" value="20+" />
                  <StatRow label="Certificaciones" value="4" />
                  <StatRow label="WorldSkills Chile" value="#1" highlight />
                  <StatRow label="Experiencia Laboral" value="5" />
                  <StatRow label="Analista Programador" value="Hecho" />
                  <StatRow label="Ingenieria en Informatica" value="En curso" />

                  <div className="px-5 py-3 border-t border-border/40">
                    <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground/60 uppercase mb-2 block">
                      Stack Principal
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {["React", "Node.js", "PostgreSQL", "Express.js", "Tailwind CSS", "Git & GitHub"].map((t) => (
                        <span
                          key={t}
                          className="flex items-center gap-1.5 border border-primary/20 bg-primary/5 px-2 py-0.5 font-mono text-[9px] tracking-wider text-primary/70"
                        >
                          <TechIcon name={t} className="h-3 w-3" />
                          {t.split(" ")[0]}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}

function StatRow({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="flex items-center justify-between px-5 py-3 border-b border-border/20 hover:bg-muted/20 transition-colors">
      <span className="font-mono text-[10px] sm:text-[11px] text-muted-foreground">{label}</span>
      <span
        className={`font-mono text-sm font-bold tracking-wider ${
          highlight ? "text-amber-400" : "text-primary"
        }`}
      >
        {value}
      </span>
    </div>
  )
}

// â”€â”€â”€ EXPERIENCE PANEL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const EXPERIENCES = [
  {
    company: "Escuela de Lenguaje El Castillo Infantil",
    role: "Desarrollador FullStack",
    location: "Curico, Chile",
    period: "Nov 2025 - Ene 2026",
    url: "https://castilloinfantil.cl",
    image: "/images/experiencia/escuela1.png",
    bullets: [
      "Sitio web institucional completo a medida con HTML, CSS y JavaScript, responsive.",
      "Formularios dinamicos en PHP, boton de WhatsApp, SEO on-page.",
      "Gestion de hosting, dominio y mantenimiento tecnico.",
    ],
    tags: ["HTML5", "CSS3", "JavaScript", "PHP", "SEO"],
  },
  {
    company: "Comunidad Vista Hermosa",
    role: "Desarrollador FullStack",
    location: "Lonquen, Chile",
    period: "May 2025 - Ago 2025",
    url: "https://comunidadvistahermosa.cl",
    image: "/images/experiencia/comunidad1.png",
    bullets: [
      "Sitio web institucional con WordPress, estructura administrable.",
      "Optimizaciones de rendimiento web y SEO on-page.",
    ],
    tags: ["WordPress", "SEO", "Responsive Design"],
  },
  {
    company: "Vina San Pedro Tarapaca S.A.",
    role: "Practicante Analista Programador",
    location: "Molina, Chile",
    period: "Ago 2024 - Nov 2024",
    image: null,
    bullets: [
      "Desarrollo y mantenimiento de sistemas internos con Google Sites.",
      "Automatizaciones con Google Sheets y Apps Script.",
      "Automatizacion de correos y respuestas automaticas.",
    ],
    tags: ["Google Apps Script", "Google Sheets", "Automatizacion"],
  },
  {
    company: "Particular - TenoCITY",
    role: "Desarrollador FullStack",
    location: "Teno, Chile",
    period: "Ene 2024 - Mar 2024",
    url: "https://tenocity.cl",
    image: "/images/experiencia/teno1.png",
    bullets: [
      "Sitio web institucional completo a medida con diseno responsive.",
    ],
    tags: ["HTML5", "CSS3", "JavaScript"],
  },
  {
    company: "Escuela El Castillo Infantil",
    role: "Asistente Tecnico y Administrativo",
    location: "Curico, Chile",
    period: "Ene 2019 - Mar 2022",
    image: null,
    bullets: [
      "Soporte tecnico en configuracion y mantenimiento de equipos y redes.",
      "Planificacion de proyectos educativos digitales.",
    ],
    tags: ["Soporte IT", "Redes", "Capacitacion"],
  },
]

function ExperiencePanel({
  showScanlines,
  showGrid,
  onInternalSelect,
}: {
  showScanlines: boolean
  showGrid: boolean
  onInternalSelect: () => void
}) {
  const [selected, setSelected] = useState(0)
  const exp = EXPERIENCES[selected]

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden relative">
      <PanelBackground
        opacity="opacity-90"
        showScanline={showScanlines}
        showGrid={showGrid}
        variant="experience"
      />

      {/* Left: experience list */}
      <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-border/40 bg-card/40 backdrop-blur-sm overflow-auto relative z-10 max-h-[35vh] md:max-h-none">
        <div className="px-5 py-3 border-b border-border/40">
          <span className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
            Historial de Experiencia
          </span>
        </div>
        {EXPERIENCES.map((e, i) => (
          <button
            key={e.company + e.role}
            type="button"
            onClick={() => {
              if (selected !== i) {
                setSelected(i)
                onInternalSelect()
              }
            }}
            className={`w-full text-left px-4 sm:px-5 py-3 border-b border-border/20 transition-all duration-200 flex items-center gap-3 ${
              selected === i
                ? "bg-primary/10 border-l-2 border-l-primary"
                : "hover:bg-muted/20 border-l-2 border-l-transparent"
            }`}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-primary/50">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={`font-mono text-[11px] font-medium truncate ${
                    selected === i ? "text-primary" : "text-foreground"
                  }`}
                >
                  {e.role}
                </span>
              </div>
              <span className="font-mono text-[10px] text-muted-foreground truncate block mt-0.5">
                {e.company}
              </span>
            </div>
            {selected === i && <ChevronRight className="h-3 w-3 text-primary flex-shrink-0" />}
          </button>
        ))}
      </div>

      {/* Right: experience detail */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 relative z-10">
        <div className="max-w-2xl">
          {exp.image && (
            <div className="relative w-full h-32 sm:h-36 lg:h-44 mb-5 sm:mb-6 overflow-hidden border border-border/30 group">
              <Image
                src={exp.image || "/placeholder.svg"}
                alt={`Preview de ${exp.company}`}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
              <div className="absolute inset-0 bg-primary/5 mix-blend-overlay" />
              {(exp as { url?: string }).url && (
                <a
                  href={(exp as { url?: string }).url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-3 left-3 flex items-center gap-2 bg-background/80 backdrop-blur-sm border border-primary/20 px-3 py-1.5 font-mono text-[10px] text-primary hover:bg-primary/10 transition-colors"
                >
                  <ExternalLink className="h-3 w-3" />
                  {(exp as { url?: string }).url?.replace("https://", "")}
                </a>
              )}
            </div>
          )}

          <div className="flex items-start justify-between mb-1">
            <div>
              <h2 className="font-mono text-base sm:text-lg font-bold tracking-wide text-foreground lg:text-xl">
                {exp.role}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs sm:text-sm text-primary/80">{exp.company}</span>
                {(exp as { url?: string }).url && (
                  <a
                    href={(exp as { url?: string }).url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary transition-colors"
                    aria-label={`Visit ${exp.company}`}
                  >
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-3 mb-5 sm:mb-6">
            <span className="font-mono text-[10px] tracking-[0.15em] text-primary/60 border border-primary/20 bg-primary/5 px-3 py-1">
              {exp.period}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {exp.location}
            </span>
          </div>

          <div className="h-px w-full bg-gradient-to-r from-primary/30 via-border to-transparent mb-5 sm:mb-6" />

          <ul className="flex flex-col gap-2.5 sm:gap-3 mb-5 sm:mb-6">
            {exp.bullets.map((b) => (
              <li key={b} className="flex gap-3 text-xs sm:text-sm leading-relaxed text-muted-foreground">
                <span className="mt-2 h-1 w-1 flex-shrink-0 bg-primary/60" />
                {b}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2">
            {exp.tags.map((tag) => (
              <span
                key={tag}
                className="border border-primary/20 bg-primary/5 px-2 sm:px-3 py-1 font-mono text-[9px] sm:text-[10px] tracking-wider text-primary/80"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// â”€â”€â”€ SKILLS PANEL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const SKILL_CATEGORIES = [
  {
    title: "Frontend",
    color: "text-cyan-400",
    border: "border-cyan-400/30",
    bg: "bg-cyan-400/5",
    hoverBorder: "hover:border-cyan-400/50",
    dotColor: "bg-cyan-400",
    skills: [
      { name: "React", xp: "2+ years" },
      { name: "JavaScript (ES6+)", xp: "3+ years" },
      { name: "HTML5 / CSS3", xp: "4+ years" },
      { name: "Tailwind CSS", xp: "2+ years" },
      { name: "React Router", xp: "2+ years" },
      { name: "Vite", xp: "1+ year" },
    ],
  },
  {
    title: "Backend",
    color: "text-emerald-400",
    border: "border-emerald-400/30",
    bg: "bg-emerald-400/5",
    hoverBorder: "hover:border-emerald-400/50",
    dotColor: "bg-emerald-400",
    skills: [
      { name: "Node.js", xp: "2+ years" },
      { name: "Express.js", xp: "2+ years" },
      { name: "APIs REST", xp: "2+ years" },
      { name: "JWT / bcrypt", xp: "1+ year" },
      { name: "Java", xp: "2+ years" },
      { name: "Python", xp: "1+ year" },
      { name: "PHP", xp: "1+ year" },
    ],
  },
  {
    title: "Bases de Datos",
    color: "text-amber-400",
    border: "border-amber-400/30",
    bg: "bg-amber-400/5",
    hoverBorder: "hover:border-amber-400/50",
    dotColor: "bg-amber-400",
    skills: [
      { name: "PostgreSQL", xp: "2+ years" },
      { name: "MySQL", xp: "2+ years" },
      { name: "MongoDB", xp: "1+ year" },
      { name: "Redis", xp: "< 1 year" },
      { name: "SQL Queries", xp: "3+ years" },
    ],
  },
  {
    title: "DevOps & Cloud",
    color: "text-sky-400",
    border: "border-sky-400/30",
    bg: "bg-sky-400/5",
    hoverBorder: "hover:border-sky-400/50",
    dotColor: "bg-sky-400",
    skills: [
      { name: "AWS", xp: "< 1 year" },
      { name: "Vercel", xp: "2+ years" },
      { name: "Railway", xp: "1+ year" },
      { name: "Git & GitHub", xp: "3+ years" },
      { name: "Docker", xp: "< 1 year" },
      { name: "Linux", xp: "2+ years" },
    ],
  },
  {
    title: "Otras",
    color: "text-rose-400",
    border: "border-rose-400/30",
    bg: "bg-rose-400/5",
    hoverBorder: "hover:border-rose-400/50",
    dotColor: "bg-rose-400",
    skills: [
      { name: "Socket.IO", xp: "1+ year" },
      { name: "WebRTC / LiveKit", xp: "< 1 year" },
      { name: "MercadoPago API", xp: "1+ year" },
      { name: "WordPress", xp: "1+ year" },
      { name: "Scrum", xp: "2+ years" },
    ],
  },
]

function SkillsPanel({
  showScanlines,
  showGrid,
  onInternalSelect,
}: {
  showScanlines: boolean
  showGrid: boolean
  onInternalSelect: () => void
}) {
  const [selectedCat, setSelectedCat] = useState(0)

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden relative">
      <PanelBackground
        opacity="opacity-92"
        showScanline={showScanlines}
        showGrid={showGrid}
        variant="skills"
      />

      {/* Left: category selector */}
      <div className="w-full md:w-56 border-b md:border-b-0 md:border-r border-border/40 bg-card/40 backdrop-blur-sm overflow-auto relative z-10">
        <div className="px-5 py-3 border-b border-border/40">
          <span className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
            Inventario
          </span>
        </div>
        {/* Mobile: horizontal scroll, Desktop: vertical */}
        <div className="flex md:flex-col overflow-x-auto md:overflow-x-visible">
          {SKILL_CATEGORIES.map((cat, i) => (
            <button
              key={cat.title}
              type="button"
              onClick={() => {
                if (selectedCat !== i) {
                  setSelectedCat(i)
                  onInternalSelect()
                }
              }}
              className={`flex-shrink-0 md:w-full text-left px-4 sm:px-5 py-3 border-b md:border-b border-border/20 transition-all duration-200 flex items-center justify-between gap-3 ${
                selectedCat === i
                  ? "bg-primary/10 border-l-2 border-l-primary"
                  : "hover:bg-muted/20 border-l-2 border-l-transparent"
              }`}
            >
              <span
                className={`font-mono text-[11px] tracking-wider whitespace-nowrap ${
                  selectedCat === i ? cat.color : "text-muted-foreground"
                }`}
              >
                {cat.title}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground/60 hidden md:inline">
                {cat.skills.length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Right: skills grid */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 relative z-10">
        <SkillCategoryDetail category={SKILL_CATEGORIES[selectedCat]} />
      </div>
    </div>
  )
}

function SkillCategoryDetail({
  category,
}: {
  category: (typeof SKILL_CATEGORIES)[0]
}) {
  return (
    <div className="max-w-3xl">
      <h2 className={`font-mono text-lg font-bold tracking-[0.15em] uppercase mb-1 ${category.color}`}>
        {category.title}
      </h2>
      <p className="font-mono text-[10px] text-muted-foreground tracking-wider mb-6">
        {category.skills.length} tecnologias
      </p>

      <div className="h-px w-full bg-gradient-to-r from-primary/30 via-border to-transparent mb-6" />

      {/* Card grid with icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3">
        {category.skills.map((skill) => (
          <div
            key={skill.name}
            className={`group relative border ${category.border} ${category.bg} ${category.hoverBorder} p-4 transition-all duration-300 hover:scale-[1.03] overflow-hidden`}
          >
            {/* Subtle shine on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            
            {/* Icon */}
            <div className="flex items-center justify-between mb-3">
              <div className="h-10 w-10 sm:h-12 sm:w-12 flex items-center justify-center bg-background/50 border border-border/30 group-hover:border-border/50 transition-colors">
                <TechIcon name={skill.name} className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <span className={`h-2 w-2 rounded-full ${category.dotColor} opacity-60`} />
            </div>

            {/* Name */}
          <h4 className="font-mono text-[11px] sm:text-[12px] font-semibold tracking-wider text-foreground mb-1 truncate">
            {skill.name}
          </h4>
          </div>
        ))}
      </div>
    </div>
  )
}

// â”€â”€â”€ PROJECTS PANEL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const PROJECTS = [
  {
    name: "Heyters",
    subtitle: "Plataforma de Batallas de Rap en Tiempo Real",
    url: "https://heyters.vercel.app",
    featured: true,
    image: "/images/experiencia/heyters1.png",
    stack: ["Node.js", "React", "PostgreSQL", "Socket.IO", "WebRTC / LiveKit", "Express.js"],
    description:
      "Aplicacion web completa con batallas de rap, votacion en tiempo real, autenticacion JWT/bcrypt, pagos con MercadoPago, Socket.IO para chat/votaciones, LiveKit para video/audio, sistema de logros, rankings y panel admin con reportes PDF.",
  },
  {
    name: "CastilloInfantil.cl",
    subtitle: "Sitio Web Institucional",
    url: "https://castilloinfantil.cl",
    featured: false,
    image: "/images/experiencia/escuela1.png",
    stack: ["HTML5 / CSS3", "JavaScript (ES6+)", "PHP"],
    description:
      "Sitio web institucional para escuela de lenguaje. Diseno responsive, formularios dinamicos, SEO on-page.",
  },
  {
    name: "ComunidadVistaHermosa.cl",
    subtitle: "Sitio Web con WordPress",
    url: "https://comunidadvistahermosa.cl",
    featured: false,
    image: "/images/experiencia/comunidad1.png",
    stack: ["WordPress"],
    description:
      "Sitio institucional con WordPress, estructura administrable y secciones autoadministrables.",
  },
  {
    name: "TenoCity.cl",
    subtitle: "Sitio Web Institucional",
    url: "https://tenocity.cl",
    featured: false,
    image: "/images/experiencia/teno1.png",
    stack: ["HTML5 / CSS3", "JavaScript (ES6+)"],
    description:
      "Sitio web institucional completo a medida con diseno responsive y enfoque en UX.",
  },
]

function ProjectsPanel({
  showScanlines,
  showGrid,
  onInternalSelect,
}: {
  showScanlines: boolean
  showGrid: boolean
  onInternalSelect: () => void
}) {
  const [selected, setSelected] = useState(0)
  const project = PROJECTS[selected]

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden relative">
      <PanelBackground
        opacity="opacity-92"
        showScanline={showScanlines}
        showGrid={showGrid}
        variant="projects"
      />

      {/* Left: project list */}
      <div className="w-full md:w-72 border-b md:border-b-0 md:border-r border-border/40 bg-card/40 backdrop-blur-sm overflow-auto relative z-10 max-h-[30vh] md:max-h-none">
        <div className="px-5 py-3 border-b border-border/40">
          <span className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
            Operaciones
          </span>
        </div>
        {PROJECTS.map((p, i) => (
          <button
            key={p.name}
            type="button"
            onClick={() => {
              if (selected !== i) {
                setSelected(i)
                onInternalSelect()
              }
            }}
            className={`w-full text-left px-3 py-2.5 border-b border-border/20 transition-all duration-200 flex items-center gap-3 ${
              selected === i
                ? "bg-primary/10 border-l-2 border-l-primary"
                : "hover:bg-muted/20 border-l-2 border-l-transparent"
            }`}
          >
            {/* Thumbnail */}
            <div className="relative w-12 h-9 flex-shrink-0 overflow-hidden border border-border/30">
              <Image
                src={p.image || "/placeholder.svg"}
                alt={p.name}
                fill
                className="object-cover"
                sizes="48px"
              />
              {p.featured && (
                <div className="absolute top-0 right-0 h-1.5 w-1.5 bg-amber-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <span
                className={`font-mono text-[11px] font-medium truncate block ${
                  selected === i ? "text-primary" : "text-foreground"
                }`}
              >
                {p.name}
              </span>
              <span className="font-mono text-[9px] text-muted-foreground truncate block">
                {p.subtitle}
              </span>
            </div>
            {selected === i && <ChevronRight className="h-3 w-3 text-primary flex-shrink-0" />}
          </button>
        ))}
      </div>

      {/* Right: project detail */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 relative z-10">
        <div className="max-w-2xl">
          {/* Large project preview image */}
          <div className="relative w-full h-36 sm:h-44 lg:h-56 mb-5 sm:mb-6 overflow-hidden border border-border/30 group">
            <Image
              src={project.image || "/placeholder.svg"}
              alt={`Preview de ${project.name}`}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
              sizes="(max-width: 768px) 100vw, 60vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
            <div className="absolute inset-0 bg-primary/5 mix-blend-overlay" />
            {project.featured && (
              <span className="absolute top-3 left-3 font-mono text-[9px] tracking-[0.2em] uppercase border border-amber-400/30 bg-amber-400/10 text-amber-400 px-2.5 py-1 backdrop-blur-sm">
                Featured
              </span>
            )}
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-3 right-3 flex items-center gap-2 bg-background/80 backdrop-blur-sm border border-primary/20 px-3 py-1.5 font-mono text-[10px] text-primary hover:bg-primary/10 transition-colors"
            >
              <ExternalLink className="h-3 w-3" />
              Visitar sitio
            </a>
          </div>

          <h2 className="font-mono text-lg sm:text-xl font-bold tracking-wide text-primary lg:text-2xl">
            {project.name}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">{project.subtitle}</p>

          <div className="h-px w-full bg-gradient-to-r from-primary/30 via-border to-transparent my-4 sm:my-5" />

          <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground mb-5 sm:mb-6">
            {project.description}
          </p>

          {/* Stack with icons */}
          <div className="mb-2">
            <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground/60 uppercase block mb-2">
              Tech Stack
            </span>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="flex items-center gap-1.5 border border-primary/20 bg-primary/5 px-2 sm:px-3 py-1 font-mono text-[9px] sm:text-[10px] tracking-wider text-primary/80"
                >
                  <TechIcon name={tech} className="h-3.5 w-3.5" />
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// â”€â”€â”€ ACHIEVEMENTS PANEL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const ACHIEVEMENTS = [
  {
    title: "WorldSkills Chile 2023",
    subtitle: "Programacion Java",
    highlight: "1er Lugar Nacional",
    tier: "legendary" as const,
    certificateUrl: "https://certificados.discobolo.cl/8d3562cc-a9e9-4cf9-8ea4-ae9bcda82055#acc.AEPXBlCu",
  },
  {
    title: "AWS Academy Graduate",
    subtitle: "Machine Learning Foundations",
    highlight: "2025",
    tier: "epic" as const,
    certificateUrl: "https://www.credly.com/badges/597ca4c0-b05f-45a6-abd1-8087fce16a9b/linked_in_profile",
  },
  {
    title: "AWS Academy Graduate",
    subtitle: "ML for NLP",
    highlight: "2025",
    tier: "epic" as const,
    certificateUrl: "https://www.credly.com/badges/f9b4b5d6-3c9a-433b-9db7-a4d02685e542/linked_in_profile",
  },
  {
    title: "Delegado Estudiantil",
    subtitle: "Ing. Informatica, INACAP",
    highlight: "2023-2025",
    tier: "rare" as const,
    certificateUrl: null,
  },
]

const EDUCATION = [
  {
    institution: "INACAP, Santiago Centro",
    degree: "Ingenieria en Informatica",
    period: "2025 - Actualidad",
    active: true,
  },
  {
    institution: "INACAP, Curico",
    degree: "Analista Programador",
    period: "2023 - 2024",
    active: false,
  },
]

const TIER_STYLES = {
  legendary: {
    border: "border-amber-400/50",
    bg: "bg-amber-400/5",
    badge: "bg-amber-400/20 text-amber-400 border-amber-400/40",
    text: "text-amber-400",
  },
  epic: {
    border: "border-violet-400/40",
    bg: "bg-violet-400/5",
    badge: "bg-violet-400/20 text-violet-400 border-violet-400/40",
    text: "text-violet-400",
  },
  rare: {
    border: "border-sky-400/40",
    bg: "bg-sky-400/5",
    badge: "bg-sky-400/20 text-sky-400 border-sky-400/40",
    text: "text-sky-400",
  },
}

function AchievementsPanel({ showScanlines, showGrid }: { showScanlines: boolean; showGrid: boolean }) {
  return (
    <div className="h-full overflow-auto relative">
      <PanelBackground
        opacity="opacity-95"
        showScanline={showScanlines}
        showGrid={showGrid}
        variant="achievements"
      />

      <div className="relative z-10 p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Achievements */}
          <div className="mb-8 sm:mb-10">
            <h2 className="font-mono text-base sm:text-lg font-bold tracking-[0.15em] text-foreground uppercase mb-1">
              Logros y Certificaciones
            </h2>
            <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase mb-5 sm:mb-6">
              Medals & Awards
            </p>

            <div className="h-px w-full bg-gradient-to-r from-primary/30 via-border to-transparent mb-5 sm:mb-6" />

            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {ACHIEVEMENTS.map((a) => {
                const s = TIER_STYLES[a.tier]
                return (
                  <div
                    key={a.title + a.subtitle}
                    className={`border ${s.border} ${s.bg} transition-all duration-300 hover:scale-[1.02] group relative overflow-hidden`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    <div className={`flex items-center justify-between border-b ${s.border} px-4 py-2`}>
                      <Trophy className={`h-4 w-4 ${s.text}`} />
                      <span
                        className={`font-mono text-[8px] tracking-[0.2em] uppercase border px-2 py-0.5 ${s.badge}`}
                      >
                        {a.tier}
                      </span>
                    </div>
                    <div className="p-4">
                      <h4 className="font-mono text-[11px] font-semibold tracking-wider text-foreground mb-0.5">
                        {a.title}
                      </h4>
                      <p className="font-mono text-[10px] text-muted-foreground mb-2">{a.subtitle}</p>
                      <span
                        className={`inline-block font-mono text-[9px] font-bold tracking-[0.15em] uppercase border px-2 py-0.5 ${s.badge}`}
                      >
                        {a.highlight}
                      </span>
                      {a.certificateUrl && (
                        <a
                          href={a.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 border border-primary/30 bg-primary/10 px-2 py-1 font-mono text-[9px] tracking-[0.15em] uppercase text-primary transition-colors hover:bg-primary/20"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Certificado
                        </a>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Education */}
          <div>
            <h2 className="font-mono text-base sm:text-lg font-bold tracking-[0.15em] text-foreground uppercase mb-1">
              Educacion
            </h2>
            <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase mb-5 sm:mb-6">
              Training Grounds
            </p>

            <div className="h-px w-full bg-gradient-to-r from-primary/30 via-border to-transparent mb-5 sm:mb-6" />

            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 max-w-2xl">
              {EDUCATION.map((edu) => (
                <div
                  key={edu.degree}
                  className={`border ${
                    edu.active ? "border-primary/30 bg-primary/5" : "border-border bg-card/30"
                  } transition-all duration-300`}
                >
                  <div className="flex items-center justify-between border-b border-border/40 px-4 py-2">
                    <span className="font-mono text-[10px] tracking-wider text-primary/60">
                      {edu.period}
                    </span>
                    {edu.active && (
                      <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.15em] text-green-500 uppercase">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                        En curso
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h4 className="font-mono text-[11px] sm:text-[12px] font-semibold tracking-wider text-foreground mb-0.5">
                      {edu.degree}
                    </h4>
                    <p className="font-mono text-[10px] sm:text-[11px] text-muted-foreground">{edu.institution}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div className="mt-6 sm:mt-8 border border-border bg-card/20 p-4 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 max-w-2xl">
            <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              Idiomas:
            </span>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="h-2 w-8 bg-primary" />
                <span className="font-mono text-xs text-foreground">Espanol</span>
                <span className="font-mono text-[10px] text-primary/70">Nativo</span>
              </div>
              <div className="h-3 w-px bg-border" />
              <div className="flex items-center gap-2">
                <div className="h-2 w-5 bg-primary/50" />
                <span className="font-mono text-xs text-foreground">Ingles</span>
                <span className="font-mono text-[10px] text-primary/70">Intermedio</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// â”€â”€â”€ CONTACT PANEL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const CONTACT_METHODS = [
  {
    icon: Mail,
    label: "Email",
    value: "gonzalezuribecarlos1@gmail.com",
    href: "mailto:gonzalezuribecarlos1@gmail.com",
  },
  {
    icon: Phone,
    label: "Telefono",
    value: "+56 956335981",
    href: "tel:+56956335981",
  },
  {
    icon: MapPin,
    label: "Ubicacion",
    value: "Santiago, Chile",
    href: null,
  },
  {
    icon: Github,
    label: "GitHub",
    value: "github.com/colacaino",
    href: "https://github.com/colacaino",
  },
  {
    icon: Linkedin,
    label: "LinkedIn",
    value: "Carlos Gonzalez Uribe",
    href: "https://www.linkedin.com/in/carlos-gonz%C3%A1lez-uribe-9b2358251/",
  },
]

function ContactPanel({ showScanlines, showGrid }: { showScanlines: boolean; showGrid: boolean }) {
  return (
    <div className="h-full flex items-center justify-center overflow-auto relative">
      <PanelBackground
        opacity="opacity-94"
        showScanline={showScanlines}
        showGrid={showGrid}
        variant="contact"
      />

      <div className="relative z-10 p-4 sm:p-6 lg:p-8 max-w-xl w-full text-center">
        {/* Profile thumbnail */}
        <div className="relative w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-5 overflow-hidden border border-primary/30 rounded-sm group">
          <Image
            src="/images/MIAU.png"
            alt="Carlos Gonzalez"
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-500"
            sizes="80px"
          />
          <div className="absolute inset-0 bg-primary/5 mix-blend-overlay" />
        </div>

        <h2 className="font-mono text-xl sm:text-2xl font-bold tracking-[0.15em] text-foreground uppercase mb-2 lg:text-3xl">
          Contacto
        </h2>
        <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase mb-5 sm:mb-6">
          {"Let's Connect"}
        </p>

        <div className="h-px w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent mb-6 sm:mb-8" />

        <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground mb-6 sm:mb-8 lg:text-base">
          Estoy disponible para practicas profesionales o empleo part-time/full-time.
          Si tienes un proyecto interesante o una oportunidad, no dudes en contactarme.
        </p>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8 sm:mb-10">
          <a
            href="mailto:gonzalezuribecarlos1@gmail.com"
            className="group flex items-center gap-3 bg-primary px-6 sm:px-8 py-2.5 sm:py-3 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.15em] text-primary-foreground transition-all animate-pulse-glow hover:brightness-110"
          >
            <Mail className="h-4 w-4" />
            ENVIAR EMAIL
          </a>
          <a
            href={CV_FILE_PATH}
            download
            className="flex items-center gap-3 border border-border bg-card/50 px-6 sm:px-8 py-2.5 sm:py-3 font-mono text-[10px] sm:text-[11px] tracking-[0.15em] text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground"
          >
            <Download className="h-4 w-4" />
            DESCARGAR CV
          </a>
        </div>

        {/* Contact grid */}
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 text-left">
          {CONTACT_METHODS.map((method) => {
            const Icon = method.icon
            const isLink = method.href !== null
            const Wrapper = isLink ? "a" : "div"
            const linkProps = isLink
              ? {
                  href: method.href as string,
                  target: (method.href as string).startsWith("http") ? ("_blank" as const) : undefined,
                  rel: (method.href as string).startsWith("http") ? "noopener noreferrer" : undefined,
                }
              : {}

            return (
              <Wrapper
                key={method.label}
                {...linkProps}
                className={`group border border-border bg-card/30 backdrop-blur-sm p-3 sm:p-4 transition-all duration-300 hover:border-primary/30 ${
                  isLink ? "cursor-pointer" : ""
                }`}
              >
                <div className="flex items-center gap-3 mb-1.5 sm:mb-2">
                  <Icon className="h-4 w-4 text-primary" />
                  <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    {method.label}
                  </span>
                  {isLink && (
                    <ExternalLink className="ml-auto h-3 w-3 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                  )}
                </div>
                <p className="font-mono text-[11px] sm:text-xs text-foreground break-all">{method.value}</p>
              </Wrapper>
            )
          })}
        </div>
      </div>
    </div>
  )
}
