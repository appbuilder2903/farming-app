# Design Brief — Argi Ai

## Purpose & Tone
Illiterate-friendly farmer assistance platform for India. Tone: empowering, accessible, modern agri-tech. 200+ world languages (all 22 Indian scheduled languages). RTL support. Voice-first, one-feature-per-screen, giant icon buttons, no reading required.

## Differentiation
Giant colored feature buttons (80px+) for each core feature. Voice-first microphone button (48px circular) on every screen. Audio feedback on every tap (vibration + sound). One feature per screen. 44px+ touch targets everywhere. Minimal text, maximum icons. Animated price/weather cards. Full 2G compatibility. Daylight + dark modes.

## Color Palette — Feature Buttons
| Feature | Light OKLCH | Dark OKLCH | Icon Color |
|---------|-----------|-----------|-----------|
| Crop Doctor (🌾) | 0.42 0.2 142 | 0.62 0.18 142 | Green — growth, health |
| Mandi Prices (₹) | 0.75 0.18 75 | 0.80 0.16 75 | Amber — harvest, wealth |
| Machine Rental (🚜) | 0.65 0.18 45 | 0.70 0.16 45 | Orange — energy, action |
| Weather (⛅) | 0.50 0.19 260 | 0.65 0.17 260 | Blue — sky, calm, water |
| AI Chat (💬) | 0.58 0.2 300 | 0.70 0.18 300 | Purple — intelligence, insight |

## Core Palette
| Token | Light OKLCH | Dark OKLCH | Purpose |
|-------|-----------|-----------|---------|
| Primary | 0.45 0.18 145 | 0.65 0.16 145 | Growth-oriented green |
| Secondary | 0.7 0.12 65 | 0.75 0.11 65 | Warm harvest amber |
| Accent | 0.55 0.18 195 | 0.68 0.17 195 | Alert teal |
| Destructive | 0.55 0.22 25 | 0.65 0.19 22 | Alert red |
| Foreground | 0.22 0.02 150 | 0.92 0.02 125 | High-contrast text |
| Background | 0.98 0.01 120 | 0.15 0.02 150 | Surface |

## Typography
| Role | Font | Scale | Weight |
|------|------|-------|--------|
| Display | Bricolage Grotesque | 20–40px | 600–900 (bold) |
| Body | DM Sans | 14–16px | 400–700 |
| Mono | System | 12–14px | 400 |

## UI Components & Utilities
| Utility | Purpose | Size | Target |
|---------|---------|------|--------|
| `.feature-button` | Giant home screen button (5 colors) | 80px × 80px | Crop Doctor, Mandi Prices, Machine Rental, Weather, AI Chat |
| `.voice-input-button` | Always-visible voice mic | 48px × 48px | Every screen |
| `.icon-button` | Secondary CTAs | 44px × 44px | Photos, booking, menus |
| `.price-card` | Commodity price display | — | Mandi Prices feature |
| `.alert-banner` | Full-width notification (rain, price spike) | — | All screens |
| `.health-tile` | NDVI farm health score | 64px × 64px | Satellite Farm Health |
| `.message-bubble` | Chat message | — | AI Chat |
| `.severity-badge` | Pest danger level (dangerous/moderate/mild) | — | Crop Doctor results |
| `.waveform-bar` | Live transcription animation | 4–12px | Voice input |

## Audio & Interaction
- **Tap feedback**: Sound + haptic vibration on every button press
- **Voice input**: Active recording shows pulsing microphone + waveform animation
- **Language detected**: Toast announces "Detected: Hindi" with audio cue
- **Loading states**: Skeleton screens with animated shimmer
- **Error states**: Alert banner with sound cue (no silent failures)

## Structural Zones
| Zone | Treatment | Detail |
|------|-----------|--------|
| Home Hero | Feature button grid (5 columns on desktop, 2×3 on mobile) | 80px buttons + labels below (optional, icon-primary) |
| Header | Sticky, 60px, `bg-card border-b` | Language selector + settings menu (minimal text) |
| Main Content | `bg-background`, one feature per screen | Card-based layout with primary action button (44px+) |
| Voice Input | Sticky footer, 48px circular green mic | Always visible, always accessible |
| Alert Banner | Full-width, top-of-page, slide-in animation | Rain, price spike, scheme announcement |
| Chat Messages | Scrollable bubble layout | User mint, bot dark gray |
| Footer | Optional, minimal — mostly empty on farm | Copyright + settings link (RTL-aware) |

## Motion & Micro-Interactions
- **Home load**: Feature buttons cascade-in 0.3s staggered
- **Feature button**: Tap → scale 0.95 active, audio cue + haptic
- **Voice mic**: Recording → pulse-voice animation, waveform bars animate 0.6s loop
- **Alert banner**: Slide-down entrance 0.3s, pulse-alert 2s continuous
- **Price card**: Hover → shadow elevation, scale 1.02
- **Chat message**: Slide-up 0.3s, typing dot pulsing
- **Health tile**: Tap → scale 1.1, expand details modal
- **Language detected**: Toast slide-right 0.4s, speak language name

## Accessibility & Touch
- All CTAs ≥44px (WCAG AAA touch target)
- Feature buttons 80px × 80px, 8px gutter, centered on screen
- Icon size: 32px on feature buttons, 24px on cards, 20px on secondary buttons
- Tap feedback: Sound + haptic (device vibration API)
- Voice every interaction: "Tap to show rice prices", "Recording…"
- High contrast: WCAG AA in both light/dark modes
- RTL full support: Arabic, Urdu, Hebrew text flows

## Optimization for 2G/Low Bandwidth
- No bloated animations (fade-in only on first page load)
- SVG icons exclusively (compressed, scalable)
- Lazy-load images for crop/pest photos
- Cache common Q&A and prices locally (offline mode)
- Voice TTS streamed (not pre-rendered), keep filesize small
- Compress chart animations — static bars preferred

## Signature Details
**Giant 5-button home screen** — instantly recognizable feature entry, no reading needed. **Voice-first affordance** — 48px green mic on every screen signals "your input matters". **Audio on every tap** — farmers never wonder if their tap registered. **Feature colors** — green=health, amber=wealth, orange=machinery, blue=weather, purple=intelligence. **Animated price ticker** — scroll reveals trend arrows, no stale data. **Pest severity color-coding** — red=dangerous, amber=caution, teal=mild, no reading needed. **Language toast** — announces detected language with audio cue. **Waveform animation** — shows live transcription happening in real-time.

## Fonts Included
- Bricolage Grotesque (display, 400–900) — bold, modern, distinctive
- DM Sans (body, 400–700) — clean, readable, neutral
