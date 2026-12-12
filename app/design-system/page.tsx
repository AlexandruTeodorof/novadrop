import { Home, Ticket, User, Clock, Zap, Gift, Trophy, ChevronRight, X, Check, Sparkles, ArrowLeft, Bell } from "lucide-react";

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen bg-nd-carbon text-white pb-20">
      <div className="max-w-[430px] mx-auto px-5 py-8">
        {/* ── Header ── */}
        <div className="mb-12">
          <p className="nd-label text-nd-nova mb-2">Novadrop Design System</p>
          <h1 className="nd-display text-4xl">Brand Kit<br />Reference</h1>
          <p className="nd-small mt-3">
            Based on NOVADROP_Brand_Kit_v1.1. Font: Archivo. All CSS classes prefixed with <code className="text-nd-nova">nd-</code>.
          </p>
        </div>

        {/* ══════════════════════════════════ */}
        {/* 01 — COLORS                       */}
        {/* ══════════════════════════════════ */}
        <Section title="01 — Colors" subtitle="Palette">
          <p className="nd-small mb-4">Black canvas, one loud pink, two cool supporting tones. Pink is the signal colour — reserve it for the drop, calls to action and live states.</p>

          <h3 className="nd-label text-nd-nova mb-3">Primary</h3>
          <div className="grid grid-cols-3 gap-3 mb-6">
            <Swatch color="#000000" name="Void Black" usage="Primary canvas" />
            <Swatch color="#FF5CA8" name="Nova Pink" usage="CTAs, accent" />
            <Swatch color="#FF85C2" name="Pulsar Pink" usage="Borders, focus" />
          </div>

          <h3 className="nd-label text-nd-nova mb-3">Secondary</h3>
          <div className="grid grid-cols-3 gap-3 mb-6">
            <Swatch color="#C1A5FC" name="Nebula Purple" usage="Exclusive" />
            <Swatch color="#BCE7FF" name="Ice Blue" usage="Gradient start" />
            <Swatch color="#2A4EEF" name="Orbit Blue" usage="Deep glow" />
          </div>

          <h3 className="nd-label text-nd-nova mb-3">Neutrals</h3>
          <div className="grid grid-cols-3 gap-3 mb-6">
            <Swatch color="#0A0A0A" name="Carbon" usage="Card dark" />
            <Swatch color="#111111" name="Graphite" usage="Card / sheet" />
            <Swatch color="#141414" name="Eclipse" usage="Text on light" />
            <Swatch color="#242424" name="Meteor" usage="Separators" />
            <Swatch color="#303030" name="Asteroid" usage="Disabled" />
            <Swatch color="#FFFFFF" name="White" usage="Text, wordmark" textDark />
          </div>

          <h3 className="nd-label text-nd-nova mb-3">Functional</h3>
          <div className="grid grid-cols-3 gap-3 mb-6">
            <Swatch color="#74CA3B" name="Success" usage="Claimed, valid" />
            <Swatch color="#FF6A6A" name="Danger" usage="Live, errors" />
            <Swatch color="#DDBB63" name="Gold" usage="Premium, tier" />
          </div>

          <h3 className="nd-label text-nd-nova mb-3">Screen proportion</h3>
          <div className="flex h-6 rounded-full overflow-hidden">
            <div className="bg-nd-void" style={{ width: "56%" }} />
            <div className="bg-white" style={{ width: "18%" }} />
            <div className="bg-nd-nova" style={{ width: "14%" }} />
            <div className="bg-nd-purple" style={{ width: "6%" }} />
            <div className="bg-nd-ice" style={{ width: "6%" }} />
          </div>
          <p className="nd-small mt-2">Black 56% · White 18% · Pink 14% · Purple 6% · Blue 4%</p>

          <h3 className="nd-label text-nd-nova mb-3 mt-8">Gradients</h3>
          <div className="h-20 rounded-2xl nd-gradient-nova mb-2" />
          <p className="nd-small mb-4">Nova gradient: #BCE7FF → #C1A5FC → #FF5CA8 → #FF85C2</p>
          <div className="h-32 rounded-2xl nd-nebula mb-2" />
          <p className="nd-small">Nebula glow: 3 radial glows over Carbon. CSS class: <code className="text-nd-nova">nd-nebula</code></p>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 02 — TYPOGRAPHY                   */}
        {/* ══════════════════════════════════ */}
        <Section title="02 — Typography" subtitle="Archivo">
          <p className="nd-small mb-6">One family does everything. Variable font, weight 100–900, width 62–125. Fallback: Helvetica Neue, Arial.</p>

          <div className="space-y-6">
            <TypoRow
              label="Display"
              sample="TONIGHT'S DROPS"
              spec="Expanded Black · 900 · wdth 125 · 40/40 · uppercase"
              className="nd-display"
            />
            <TypoRow
              label="H1"
              sample="Galaxy Slush, doubled"
              spec="Expanded ExtraBold · 800 · wdth 125 · 28/32"
              className="nd-h1"
            />
            <TypoRow
              label="H2"
              sample="Free ride upgrade"
              spec="Bold · 700 · wdth 100 · 20/26"
              className="nd-h2"
            />
            <TypoRow
              label="Body"
              sample="Buy one, get the second free. Valid tonight only."
              spec="Regular · 400 · 16/24"
              className="nd-body"
            />
            <TypoRow
              label="Small"
              sample="One claim per account. Show the code at the bar."
              spec="Regular · 400 · 14/20 · 60% white"
              className="nd-small"
            />
            <TypoRow
              label="Label"
              sample="LIVE NOW · 12 DROPS"
              spec="Bold · 700 · 12/16 · +14% tracking · uppercase"
              className="nd-label text-nd-nova"
            />
            <TypoRow
              label="Numeric"
              sample="01 : 39 : 25"
              spec="Expanded Black · tabular figures"
              className="nd-numeric text-[28px]"
            />
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 03 — SPACING & SIZING             */}
        {/* ══════════════════════════════════ */}
        <Section title="03 — Spacing" subtitle="Sizing rules">
          <div className="space-y-3">
            <SizeRow label="Card radius" value="24px" />
            <SizeRow label="Button height (main)" value="52px" />
            <SizeRow label="Button height (small)" value="40px" />
            <SizeRow label="Min tap target" value="44px" />
            <SizeRow label="Body text" value="16px" />
            <SizeRow label="Min text" value="14px" />
            <SizeRow label="Code display" value="40px+" />
            <SizeRow label="Mobile viewport" value="375px" />
            <SizeRow label="Max content width" value="430px" />
            <SizeRow label="Page padding" value="20px (px-5)" />
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 04 — BUTTONS                      */}
        {/* ══════════════════════════════════ */}
        <Section title="04 — Buttons" subtitle="Pill shapes, single pink action per view">
          <div className="space-y-4">
            <div>
              <p className="nd-label text-nd-nova mb-2">Primary</p>
              <button className="nd-btn nd-btn-primary w-full">
                Claim drop <ChevronRight size={18} />
              </button>
            </div>
            <div>
              <p className="nd-label text-nd-nova mb-2">Secondary</p>
              <button className="nd-btn nd-btn-secondary w-full">
                View details
              </button>
            </div>
            <div>
              <p className="nd-label text-nd-nova mb-2">Ghost</p>
              <button className="nd-btn nd-btn-ghost w-full">
                Maybe later
              </button>
            </div>
            <div>
              <p className="nd-label text-nd-nova mb-2">Disabled</p>
              <button className="nd-btn nd-btn-primary w-full" disabled>
                Sold out
              </button>
            </div>
            <div>
              <p className="nd-label text-nd-nova mb-2">Small primary</p>
              <button className="nd-btn nd-btn-primary nd-btn-small">
                Claim
              </button>
            </div>
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 05 — BADGES                       */}
        {/* ══════════════════════════════════ */}
        <Section title="05 — Badges" subtitle="Status indicators">
          <div className="flex flex-wrap gap-2">
            <span className="nd-badge bg-nd-nova text-nd-void"><Sparkles size={12} /> NEW DROP</span>
            <span className="nd-badge bg-nd-purple/20 text-nd-purple border border-nd-purple/30">EXCLUSIVE</span>
            <span className="nd-badge border border-nd-danger/40 text-nd-danger"><span className="w-2 h-2 rounded-full bg-nd-danger" /> LIVE</span>
            <span className="nd-badge bg-nd-gold/20 text-nd-gold border border-nd-gold/30">ENDING SOON</span>
            <span className="nd-badge bg-nd-asteroid text-white/50">SOLD OUT</span>
            <span className="nd-badge bg-nd-success/15 text-nd-success border border-nd-success/30"><Check size={12} /> CLAIMED</span>
            <span className="nd-badge bg-white text-nd-void">-30%</span>
          </div>

          <h3 className="nd-label text-nd-nova mt-6 mb-3">Tier badges</h3>
          <div className="flex gap-3">
            <span className="nd-badge bg-orange-500/10 text-orange-400 border border-orange-500/20">BRONZE</span>
            <span className="nd-badge bg-white/5 text-gray-300 border border-white/10">SILVER</span>
            <span className="nd-badge bg-nd-gold/15 text-nd-gold border border-nd-gold/30">GOLD</span>
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 06 — CHIPS                        */}
        {/* ══════════════════════════════════ */}
        <Section title="06 — Chips" subtitle="Filter pills">
          <div className="flex gap-2 flex-wrap">
            <span className="nd-chip nd-chip-active">All</span>
            <span className="nd-chip">Food</span>
            <span className="nd-chip">Drinks</span>
            <span className="nd-chip">Rides</span>
            <span className="nd-chip">Merch</span>
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 07 — COUNTDOWN                    */}
        {/* ══════════════════════════════════ */}
        <Section title="07 — Countdown" subtitle="Time display boxes">
          <p className="nd-label text-white/50 mb-3">DROP ENDS IN</p>
          <div className="flex items-center">
            <div className="nd-countdown-box">01</div>
            <span className="nd-countdown-sep">:</span>
            <div className="nd-countdown-box">39</div>
            <span className="nd-countdown-sep">:</span>
            <div className="nd-countdown-box">25</div>
          </div>
          <div className="flex mt-1">
            <span className="nd-label text-white/40 w-[64px] text-center">HRS</span>
            <span className="w-[32px]" />
            <span className="nd-label text-white/40 w-[64px] text-center">MIN</span>
            <span className="w-[32px]" />
            <span className="nd-label text-white/40 w-[64px] text-center">SEC</span>
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 08 — PROGRESS BAR                 */}
        {/* ══════════════════════════════════ */}
        <Section title="08 — Progress" subtitle="Bars and claim status">
          <p className="nd-small mb-2">Drop claim progress</p>
          <div className="flex justify-between mb-1">
            <span className="nd-small text-white">120 of 500 left</span>
            <span className="nd-small">76% claimed</span>
          </div>
          <div className="nd-progress">
            <div className="nd-progress-fill" style={{ width: "76%" }} />
          </div>

          <p className="nd-small mt-6 mb-2">Tier progress (Silver → Gold)</p>
          <div className="nd-progress mt-1">
            <div className="nd-progress-fill bg-gray-300" style={{ width: "88%" }} />
          </div>
          <p className="nd-small mt-1">60 pts to Gold</p>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 09 — DEAL CARD                    */}
        {/* ══════════════════════════════════ */}
        <Section title="09 — Deal Card" subtitle="The main content unit">
          <div className="nd-card">
            <div className="relative p-4 pb-16 nd-nebula">
              <span className="nd-badge bg-nd-nova text-nd-void"><Sparkles size={12} /> NEW DROP</span>
              <p className="nd-display mt-3">2 FOR 1</p>
            </div>
            <div className="p-4 border-t border-nd-meteor">
              <p className="nd-label text-nd-nova mb-1">ORBIT BAR</p>
              <p className="nd-h1 text-xl">Galaxy Slush, doubled</p>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-2 text-white/50">
                  <Clock size={16} />
                  <span className="nd-small text-white/50">Ends in <span className="nd-numeric text-sm text-white">01:39:25</span></span>
                </div>
                <button className="nd-btn nd-btn-primary nd-btn-small">Claim drop</button>
              </div>
            </div>
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 10 — LIST ROW                     */}
        {/* ══════════════════════════════════ */}
        <Section title="10 — List Row" subtitle="Challenge / secondary items">
          <div className="nd-card p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-nd-purple/20 flex items-center justify-center">
              <Gift size={22} className="text-nd-purple" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="nd-h2 text-base font-bold">Free ride upgrade</p>
              <p className="nd-label text-nd-asteroid text-[11px]">COMET COASTER</p>
            </div>
            <span className="nd-badge bg-nd-gold/15 text-nd-gold border border-nd-gold/30">
              <Clock size={12} /> 14 MIN
            </span>
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 11 — TOAST                        */}
        {/* ══════════════════════════════════ */}
        <Section title="11 — Toast" subtitle="Drop notification banner">
          <div className="nd-toast">
            <div className="w-10 h-10 rounded-full bg-nd-nova flex items-center justify-center shrink-0">
              <Sparkles size={18} className="text-nd-void" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm">A new drop just landed</p>
              <p className="nd-small text-xs">2 for 1 at Orbit Bar · ends in 2 h</p>
            </div>
            <ChevronRight size={20} className="text-nd-nova shrink-0" />
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 12 — INPUTS                       */}
        {/* ══════════════════════════════════ */}
        <Section title="12 — Inputs" subtitle="Form elements">
          <div className="space-y-4">
            <div>
              <label className="nd-label text-white/50 block mb-2">Text input</label>
              <input className="nd-input" placeholder="1+1 on all pizzas" readOnly />
            </div>
            <div>
              <label className="nd-label text-white/50 block mb-2">Number input</label>
              <input className="nd-input" type="number" placeholder="8" readOnly />
            </div>
            <div>
              <label className="nd-label text-white/50 block mb-2">Native select</label>
              <select className="nd-input appearance-none">
                <option>(any)</option>
                <option>Music</option>
                <option>Food</option>
              </select>
            </div>
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 13 — CODE DISPLAY                 */}
        {/* ══════════════════════════════════ */}
        <Section title="13 — Code Display" subtitle="40px+ mono, expanded black">
          <div className="bg-nd-eclipse rounded-2xl p-6 text-center">
            <p className="nd-code text-nd-white">KQ7 — 4ZM</p>
            <p className="nd-small mt-2 text-center">Show this at the counter</p>
          </div>

          <h3 className="nd-label text-nd-nova mt-6 mb-3">Code input (3+3)</h3>
          <div className="flex items-center justify-center gap-2">
            <div className="flex gap-1.5">
              <div className="nd-code-input flex items-center justify-center">K</div>
              <div className="nd-code-input flex items-center justify-center">Q</div>
              <div className="nd-code-input flex items-center justify-center">7</div>
            </div>
            <span className="text-2xl text-white/30 font-bold mx-1">—</span>
            <div className="flex gap-1.5">
              <div className="nd-code-input flex items-center justify-center">4</div>
              <div className="nd-code-input flex items-center justify-center">Z</div>
              <div className="nd-code-input flex items-center justify-center">M</div>
            </div>
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 14 — TAB BAR                      */}
        {/* ══════════════════════════════════ */}
        <Section title="14 — Tab Bar" subtitle="Bottom navigation (3 tabs for MVP)">
          <div className="relative bg-nd-graphite border border-nd-meteor rounded-2xl overflow-hidden">
            <div className="flex items-center justify-around h-[72px]">
              <TabItem icon={<Home size={22} />} label="Home" active />
              <TabItem icon={<Ticket size={22} />} label="Codes" />
              <TabItem icon={<User size={22} />} label="Me" />
            </div>
          </div>
          <p className="nd-small mt-2">Hidden on: onboarding, drop alert, tier-up, partner screens.</p>
          <p className="nd-small">Active: Nova Pink. Inactive: white 55%.</p>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 15 — ICONS                        */}
        {/* ══════════════════════════════════ */}
        <Section title="15 — Icons" subtitle="Lucide, 24px grid, 2px stroke">
          <div className="grid grid-cols-6 gap-4">
            {[
              { icon: <Home size={24} />, name: "Home" },
              { icon: <Zap size={24} />, name: "Drops" },
              { icon: <Ticket size={24} />, name: "Codes" },
              { icon: <User size={24} />, name: "Profile" },
              { icon: <Bell size={24} />, name: "Alerts" },
              { icon: <Clock size={24} />, name: "Timer" },
              { icon: <Gift size={24} />, name: "Reward" },
              { icon: <Check size={24} />, name: "Claimed" },
              { icon: <Sparkles size={24} />, name: "Nova" },
              { icon: <ChevronRight size={24} />, name: "Arrow" },
              { icon: <X size={24} />, name: "Close" },
              { icon: <ArrowLeft size={24} />, name: "Back" },
              { icon: <Trophy size={24} />, name: "Trophy" },
            ].map(({ icon, name }) => (
              <div key={name} className="flex flex-col items-center gap-1">
                <div className="text-white/55">{icon}</div>
                <span className="text-[9px] text-white/40 uppercase">{name}</span>
              </div>
            ))}
          </div>
          <p className="nd-small mt-4">States: inactive = white 55%, active = Nova Pink (#FF5CA8)</p>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 16 — HEADER PATTERN               */}
        {/* ══════════════════════════════════ */}
        <Section title="16 — Header" subtitle="App header bar pattern">
          <div className="bg-nd-graphite rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-nd-nova text-lg">◉</span>
                <span className="font-bold text-base tracking-wide">Novadrop</span>
              </div>
              <span className="nd-label text-white/50">Bronze</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-nd-nova text-lg">◉</span>
                <span className="font-bold text-base tracking-wide">Novadrop</span>
              </div>
              <span className="text-sm">Ana · <span className="text-gray-300">Silver</span></span>
            </div>
          </div>
          <p className="nd-small mt-2">Left: ◉ Novadrop. Right: name · tier (or tier alone on onboarding).</p>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 17 — GOLD MOMENT                  */}
        {/* ══════════════════════════════════ */}
        <Section title="17 — Gold Moment" subtitle="F6 — tier up celebration">
          <div className="rounded-2xl p-8 text-center" style={{ background: "#DDBB63" }}>
            <p className="nd-display text-nd-void text-5xl">★ GOLD ★</p>
            <p className="nd-h1 text-nd-void mt-4">940 → 1040 points</p>
            <p className="nd-body text-nd-void/70 mt-2">&quot;Gold takes a season. You just got there.&quot;</p>
          </div>
          <p className="nd-small mt-2">Full screen gold (#DDBB63), black text, Archivo Expanded Black. Points count up. No confetti.</p>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 18 — CONFIRMATION DIALOG          */}
        {/* ══════════════════════════════════ */}
        <Section title="18 — Dialogs" subtitle="Confirmation patterns">
          <div className="bg-nd-eclipse rounded-2xl p-6 border border-nd-meteor">
            <p className="nd-h2 mb-2">Launch to 11 fans?</p>
            <p className="nd-small mb-6">Uses 1 of your 3 drops today</p>
            <div className="flex gap-3">
              <button className="nd-btn nd-btn-primary flex-1">Launch</button>
              <button className="nd-btn nd-btn-ghost flex-1">Cancel</button>
            </div>
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 19 — AUDIENCE COUNT               */}
        {/* ══════════════════════════════════ */}
        <Section title="19 — Audience Count" subtitle="P2 — biggest element on the composer">
          <div className="bg-nd-nova/5 border border-nd-nova/20 rounded-2xl p-6 text-center">
            <p className="text-5xl font-black" style={{ fontStretch: "125%" }}>
              <span className="mr-2">👥</span>11
            </p>
            <p className="nd-body mt-1">fans right now</p>
            <p className="nd-small text-center">(updates as you change)</p>
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* 20 — FOOTER                       */}
        {/* ══════════════════════════════════ */}
        <Section title="20 — Footer" subtitle="Every screen">
          <p className="text-sm text-white/30 text-center py-4">Demo — fictional partners and artists</p>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* CSS CLASS REFERENCE               */}
        {/* ══════════════════════════════════ */}
        <Section title="CSS Reference" subtitle="Quick lookup">
          <div className="space-y-1 text-sm font-mono">
            {[
              ["nd-display", "Display heading (40px, 900, expanded, uppercase)"],
              ["nd-h1", "H1 (28px, 800, expanded)"],
              ["nd-h2", "H2 (20px, 700)"],
              ["nd-body", "Body (16px, 400)"],
              ["nd-small", "Small (14px, 400, 60% white)"],
              ["nd-label", "Label (12px, 700, uppercase, tracking)"],
              ["nd-numeric", "Numeric (expanded black, tabular)"],
              ["nd-btn / nd-btn-primary", "Pink CTA button (52px)"],
              ["nd-btn-secondary", "Pink border button"],
              ["nd-btn-ghost", "White/8% ghost button"],
              ["nd-btn-small", "Smaller button (40px)"],
              ["nd-card", "Card container (24px radius, graphite bg)"],
              ["nd-badge", "Badge pill"],
              ["nd-chip / nd-chip-active", "Filter chip"],
              ["nd-progress / nd-progress-fill", "Progress bar"],
              ["nd-countdown-box", "Countdown number box"],
              ["nd-toast", "Notification toast"],
              ["nd-input", "Form input"],
              ["nd-code", "Code display (40px)"],
              ["nd-code-input", "Single code character input"],
              ["nd-tabbar", "Fixed bottom tab bar"],
              ["nd-nebula", "Nebula glow background"],
              ["nd-gradient-nova", "Nova gradient"],
            ].map(([cls, desc]) => (
              <div key={cls} className="flex gap-2 py-1 border-b border-nd-meteor/50">
                <code className="text-nd-nova shrink-0">{cls}</code>
                <span className="text-white/50">{desc}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* ══════════════════════════════════ */}
        {/* TAILWIND TOKENS                   */}
        {/* ══════════════════════════════════ */}
        <Section title="Tailwind Tokens" subtitle="nd-* color classes">
          <div className="space-y-1 text-sm font-mono">
            {[
              ["nd-void", "#000000"],
              ["nd-carbon", "#0A0A0A"],
              ["nd-graphite", "#111111"],
              ["nd-eclipse", "#141414"],
              ["nd-meteor", "#242424"],
              ["nd-asteroid", "#303030"],
              ["nd-nova", "#FF5CA8"],
              ["nd-pulsar", "#FF85C2"],
              ["nd-purple", "#C1A5FC"],
              ["nd-ice", "#BCE7FF"],
              ["nd-orbit", "#2A4EEF"],
              ["nd-success", "#74CA3B"],
              ["nd-danger", "#FF6A6A"],
              ["nd-gold", "#DDBB63"],
            ].map(([name, hex]) => (
              <div key={name} className="flex items-center gap-2 py-1">
                <div className="w-4 h-4 rounded" style={{ background: hex }} />
                <code className="text-nd-nova">bg-{name}</code>
                <code className="text-nd-nova">text-{name}</code>
                <code className="text-nd-nova">border-{name}</code>
                <span className="text-white/40 ml-auto">{hex}</span>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="mb-16">
      <div className="mb-6">
        <p className="nd-label text-nd-nova">{title}</p>
        <h2 className="nd-h1 mt-1">{subtitle}</h2>
      </div>
      {children}
    </section>
  );
}

function Swatch({ color, name, usage, textDark }: { color: string; name: string; usage: string; textDark?: boolean }) {
  return (
    <div className="rounded-xl overflow-hidden">
      <div className="h-16 rounded-t-xl" style={{ background: color, border: color === "#000000" ? "1px solid #242424" : undefined }} />
      <div className="bg-nd-graphite p-2">
        <p className={`text-xs font-bold ${textDark ? "text-nd-void" : ""}`}>{name}</p>
        <p className="text-[10px] text-white/40 font-mono">{color}</p>
        <p className="text-[10px] text-white/30">{usage}</p>
      </div>
    </div>
  );
}

function TypoRow({ label, sample, spec, className }: { label: string; sample: string; spec: string; className: string }) {
  return (
    <div className="border-b border-nd-meteor/50 pb-4">
      <p className="nd-label text-white/40 mb-1">{label}</p>
      <p className={className}>{sample}</p>
      <p className="text-[11px] text-white/30 mt-1 font-mono">{spec}</p>
    </div>
  );
}

function SizeRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-nd-meteor/50">
      <span className="nd-body">{label}</span>
      <code className="text-nd-nova text-sm font-mono">{value}</code>
    </div>
  );
}

function TabItem({ icon, label, active }: { icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-1 py-2 ${active ? "text-nd-nova" : "text-white/55"}`}>
      {icon}
      <span className="text-[11px] font-medium">{label}</span>
    </div>
  );
}
