import React, { useState, useEffect, useMemo } from "react";
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";
import {
  QrCode, TrendingUp, TrendingDown, Users, Bell, Palette, Gift,
  Mail, ChevronRight, Check, CheckCircle2, Clock, Sun, Cloud,
  CloudRain, ArrowLeft, Award, AlertTriangle, Send, Plus, Upload,
  BarChart3, Home, DollarSign, Smartphone, MessageSquare, Apple,
} from "lucide-react";

/* ---------------------------------- tokens ---------------------------------- */

const PLATFORM = { name: "ShiftSmart", tagline: "Loyalty infrastructure for independent cafés" };

const CHART = {
  copper: "#C15A2C",
  moss: "#4B5D3A",
  slate: "#5B6B79",
  gold: "#C9972B",
  rust: "#A4462B",
};

function hexToRgb(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "#C15A2C");
  if (!m) return [193, 90, 44];
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

/* ---------------------------------- mock data ---------------------------------- */

const revenueSplitData = [
  { name: "Loyalty members", value: 62 },
  { name: "Walk-in", value: 38 },
];

const visitFrequencyData = [
  { month: "Jan", avgVisits: 2.1 },
  { month: "Feb", avgVisits: 2.3 },
  { month: "Mar", avgVisits: 2.6 },
  { month: "Apr", avgVisits: 2.4 },
  { month: "May", avgVisits: 2.9 },
  { month: "Jun", avgVisits: 3.2 },
];

const weeklyTrafficData = [
  { day: "Mon", visits: 210 },
  { day: "Tue", visits: 198 },
  { day: "Wed", visits: 225 },
  { day: "Thu", visits: 240 },
  { day: "Fri", visits: 289 },
  { day: "Sat", visits: 312 },
  { day: "Sun", visits: 260 },
];

const HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function heatValue(dayIdx, hour) {
  const isWeekend = dayIdx >= 5;
  const morningPeak = Math.exp(-Math.pow(hour - (isWeekend ? 10 : 8), 2) / 8) * 100;
  const lunchPeak = Math.exp(-Math.pow(hour - 12.5, 2) / 3) * 70;
  const afternoonPeak = isWeekend
    ? Math.exp(-Math.pow(hour - 15, 2) / 6) * 60
    : Math.exp(-Math.pow(hour - 16, 2) / 10) * 35;
  const base = 15 + (dayIdx === 4 || dayIdx === 5 ? 10 : 0);
  return Math.round(base + morningPeak + lunchPeak + afternoonPeak);
}
const heatmapData = DAYS.map((_, di) => HOURS.map((h) => heatValue(di, h)));

const forecastData = [
  { day: "Today", date: "Jul 2", predicted: 265, weather: "sunny", temp: 24 },
  { day: "Fri", date: "Jul 3", predicted: 310, weather: "sunny", temp: 26, note: "Payday Friday — expect a bump" },
  { day: "Sat", date: "Jul 4", predicted: 295, weather: "rain", temp: 19, note: "Rain may cut walk-ins ~8%" },
  { day: "Sun", date: "Jul 5", predicted: 250, weather: "rain", temp: 18 },
  { day: "Mon", date: "Jul 6", predicted: 300, weather: "sunny", temp: 23, note: "Farmers market next door" },
  { day: "Tue", date: "Jul 7", predicted: 235, weather: "cloudy", temp: 21 },
  { day: "Wed", date: "Jul 8", predicted: 245, weather: "cloudy", temp: 22 },
];

const sleeperSeed = [
  { id: 1, name: "Marcus Chen", initials: "MC", tier: "Gold", lastVisit: 16, points: 420, lifetimeVisits: 87 },
  { id: 2, name: "Priya Patel", initials: "PP", tier: "Silver", lastVisit: 19, points: 210, lifetimeVisits: 34 },
  { id: 3, name: "Sam Okafor", initials: "SO", tier: "Bronze", lastVisit: 22, points: 95, lifetimeVisits: 12 },
  { id: 4, name: "Elena Rossi", initials: "ER", tier: "Gold", lastVisit: 15, points: 510, lifetimeVisits: 103 },
  { id: 5, name: "Devon Marsh", initials: "DM", tier: "Silver", lastVisit: 28, points: 180, lifetimeVisits: 29 },
];

const campaignSeed = [
  { id: 1, name: "Sleepy Regulars Win-back", segment: "14+ days inactive", channel: "SMS", sent: 142, sentDate: "Jun 18", openRate: 71, redemptionRate: 24 },
  { id: 2, name: "Rainy Day Double Points", segment: "All active members", channel: "Email", sent: 890, sentDate: "Jun 22", openRate: 38, redemptionRate: 12 },
  { id: 3, name: "Gold Tier Early Access", segment: "Gold tier", channel: "SMS", sent: 64, sentDate: "Jun 25", openRate: 88, redemptionRate: 41 },
  { id: 4, name: "Weekend Warm-up", segment: "New members (<30 days)", channel: "Email", sent: 56, sentDate: "Jun 28", openRate: 52, redemptionRate: 18 },
];

const tiersSeed = [
  { name: "Bronze", threshold: "0 – 149 pts", color: "#A8763E", perks: ["1 pt per $1 spent", "Birthday drink"] },
  { name: "Silver", threshold: "150 – 399 pts", color: "#9AA5B1", perks: ["1.25 pt per $1", "Free size upgrade", "Birthday drink"] },
  { name: "Gold", threshold: "400+ pts", color: "#C9972B", perks: ["1.5 pt per $1", "Free drink monthly", "Early access to drops", "Birthday drink"] },
];

const challengeSeed = [
  { id: 1, name: "Weekend Warrior", rule: "Visit 2× on Sat & Sun this month", reward: "+50 bonus pts", status: "Active" },
  { id: 2, name: "Early Bird", rule: "Order before 9am, 5 times", reward: "+30 bonus pts", status: "Active" },
  { id: 3, name: "Bring a Friend", rule: "Refer 1 friend who joins", reward: "Free drink for both", status: "Paused" },
];

const rewardsCatalog = [
  { id: 1, name: "Free drip coffee", cost: 80 },
  { id: 2, name: "Any drink, any size", cost: 150 },
  { id: 3, name: "Pastry of your choice", cost: 100 },
];

const activitySeed = [
  { id: 1, label: "Earned 12 pts", sub: "Jun 29 · Flat White", type: "earn" },
  { id: 2, label: "Redeemed Free drip coffee", sub: "Jun 24 · −80 pts", type: "redeem" },
  { id: 3, label: "Earned 9 pts", sub: "Jun 21 · Cappuccino", type: "earn" },
];

/* ---------------------------------- shared bits ---------------------------------- */

function Logomark({ color = "#C15A2C", size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <line x1="4" y1="30" x2="36" y2="30" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.35" />
      <path
        d="M14 28c-1-8 5-14 13-13 3 0.3 5 2 5 2s-2 0.5-4 0.2c3 2 4 5 3 8-1-3-3-4-3-4s1 4-2 6c-3 2-7 1.5-9-1-1-1-2-3-3 1.8z"
        fill={color}
      />
      <circle cx="25.5" cy="16.5" r="1.2" fill="#fff" />
    </svg>
  );
}

function PoweredByShiftSmart({ visible }) {
  if (!visible) return null;
  return (
    <div className="flex items-center justify-center gap-1.5 py-3 text-stone-400">
      <Logomark color="#A8A29E" size={13} />
      <span className="text-xs">Powered by {PLATFORM.name}</span>
    </div>
  );
}

function TierBadge({ tier }) {
  const colors = { Bronze: "#A8763E", Silver: "#9AA5B1", Gold: "#C9972B" };
  return (
    <span
      className="text-xs font-semibold px-2 py-0.5 rounded-full text-white"
      style={{ backgroundColor: colors[tier] || CHART.slate }}
    >
      {tier}
    </span>
  );
}

/* ================================================================== */
/* CUSTOMER EXPERIENCE (PWA SIMULATION)                                */
/* ================================================================== */

function pseudoQRGrid(seedStr, size = 7) {
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  const grid = [];
  for (let r = 0; r < size; r++) {
    const row = [];
    for (let c = 0; c < size; c++) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      row.push((seed >> 16) % 2 === 0);
    }
    grid.push(row);
  }
  return grid;
}

function VerifyCode({ brand, mode, reward, onApprove, onBack }) {
  const [display, setDisplay] = useState("qr");
  const [seed, setSeed] = useState(() => Math.random().toString(36).slice(2, 10));
  const [secondsLeft, setSecondsLeft] = useState(60);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setSeed(Math.random().toString(36).slice(2, 10));
          return 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const grid = useMemo(() => pseudoQRGrid(seed), [seed]);
  const pin = useMemo(() => {
    let s = 0;
    for (let i = 0; i < seed.length; i++) s = (s * 7 + seed.charCodeAt(i)) % 9000;
    return String(1000 + s);
  }, [seed]);

  return (
    <div className="flex-1 flex flex-col px-5 py-4">
      <button onClick={onBack} className="flex items-center gap-1 text-stone-500 text-sm mb-3 self-start">
        <ArrowLeft size={15} /> Back
      </button>
      <h2 className="font-display text-xl text-stone-900 mb-1">
        {mode === "redeem" ? `Redeem: ${reward?.name}` : "Confirm your visit"}
      </h2>
      <p className="text-sm text-stone-500 mb-4">
        {mode === "redeem"
          ? "Show this to your barista to redeem your reward."
          : "Show this to your barista to earn points on today's order."}
      </p>

      <div className="flex justify-center gap-2 mb-4">
        <button
          onClick={() => setDisplay("qr")}
          className="px-4 py-1.5 rounded-full text-xs font-medium"
          style={display === "qr" ? { backgroundColor: brand.primary, color: "white" } : { backgroundColor: "#F1EDE6", color: "#78716c" }}
        >
          QR code
        </button>
        <button
          onClick={() => setDisplay("pin")}
          className="px-4 py-1.5 rounded-full text-xs font-medium"
          style={display === "pin" ? { backgroundColor: brand.primary, color: "white" } : { backgroundColor: "#F1EDE6", color: "#78716c" }}
        >
          4-digit PIN
        </button>
      </div>

      <div className="bg-stone-50 border border-stone-200 rounded-2xl p-6 flex items-center justify-center mb-3" style={{ minHeight: 200 }}>
        {display === "qr" ? (
          <div className="grid gap-1" style={{ gridTemplateColumns: "repeat(7, 1fr)", width: 168 }}>
            {grid.flat().map((on, i) => (
              <div key={i} style={{ width: 20, height: 20, backgroundColor: on ? "#1c1917" : "transparent" }} />
            ))}
          </div>
        ) : (
          <div className="font-mono-data text-5xl tracking-widest text-stone-900">{pin}</div>
        )}
      </div>

      <div className="flex items-center gap-2 mb-6">
        <div className="flex-1 h-1.5 rounded-full bg-stone-200 overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${(secondsLeft / 60) * 100}%`, backgroundColor: brand.primary }}
          />
        </div>
        <span className="text-xs text-stone-400 font-mono-data w-16 text-right">refresh {secondsLeft}s</span>
      </div>

      <div className="border border-dashed border-stone-300 rounded-2xl p-4 mt-auto">
        <div className="flex items-center gap-2 mb-3">
          <Smartphone size={14} className="text-stone-400" />
          <span className="text-xs text-stone-400">Barista tablet (simulated)</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium text-stone-800">Code {display === "qr" ? "scanned" : pin}</div>
            <div className="text-xs text-stone-400">{mode === "redeem" ? reward?.name : "Visit verification"}</div>
          </div>
          <button
            onClick={onApprove}
            className="px-4 py-2 rounded-full text-white text-sm font-medium"
            style={{ backgroundColor: CHART.moss }}
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  );
}

function CustomerApp({ brand }) {
  const [step, setStep] = useState("entry");
  const [authLoading, setAuthLoading] = useState(false);
  const [points, setPoints] = useState(245);
  const [mode, setMode] = useState("earn");
  const [reward, setReward] = useState(null);
  const [lastGain, setLastGain] = useState(0);

  const tierInfo = points >= 400
    ? { name: "Gold", next: null, floor: 400, ceil: null }
    : points >= 150
    ? { name: "Silver", next: "Gold", floor: 150, ceil: 400 }
    : { name: "Bronze", next: "Silver", floor: 0, ceil: 150 };
  const progressPct = tierInfo.ceil ? Math.min(100, Math.round(((points - tierInfo.floor) / (tierInfo.ceil - tierInfo.floor)) * 100)) : 100;

  function login(providerLoading) {
    setAuthLoading(true);
    setTimeout(() => {
      setAuthLoading(false);
      setStep("home");
    }, 650);
  }

  function startEarn() {
    setMode("earn");
    setReward(null);
    setStep("verify");
  }
  function startRedeem(r) {
    setMode("redeem");
    setReward(r);
    setStep("verify");
  }
  function approve() {
    if (mode === "earn") {
      setLastGain(18);
      setPoints((p) => p + 18);
    } else if (mode === "redeem" && reward) {
      setLastGain(-reward.cost);
      setPoints((p) => p - reward.cost);
    }
    setStep("approved");
  }

  return (
    <div className="px-4 py-10" style={{ background: "radial-gradient(circle at 50% 0%, #F7F1E8, #EFE7D8)" }}>
      <div className="mx-auto max-w-sm">
        <div className="rounded-3xl border-8 border-stone-900 bg-white shadow-2xl overflow-hidden flex flex-col" style={{ minHeight: 700 }}>
          <div className="h-6 bg-stone-900 flex items-center justify-center shrink-0">
            <div className="w-16 h-1.5 bg-stone-700 rounded-full" />
          </div>

          {step === "entry" && (
            <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
              <div className="relative w-28 h-28 flex items-center justify-center mb-6">
                <div className="absolute inset-0 rounded-full animate-ping" style={{ backgroundColor: brand.primary, opacity: 0.2 }} />
                <div className="absolute inset-3 rounded-full animate-pulse" style={{ backgroundColor: brand.primary, opacity: 0.25 }} />
                <div className="relative w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: brand.primary }}>
                  <Smartphone size={26} className="text-white" />
                </div>
              </div>
              <h1 className="font-display text-2xl text-stone-900 mb-2">Tap the tag at the counter</h1>
              <p className="text-sm text-stone-500 mb-8">Your rewards open right in the browser — nothing to download.</p>
              <button
                onClick={() => setStep("auth")}
                className="w-full py-3 rounded-full text-white font-medium"
                style={{ backgroundColor: brand.primary }}
              >
                Simulate NFC tap
              </button>
            </div>
          )}

          {step === "auth" && (
            <div className="flex-1 flex flex-col px-6 py-8">
              <div className="flex flex-col items-center mb-8">
                <Logomark color={brand.primary} size={34} />
                <h1 className="font-display text-xl text-stone-900 mt-3">{brand.name}</h1>
                <p className="text-sm text-stone-500">Sign in to see your rewards</p>
              </div>
              <div className="flex flex-col gap-3 mt-2">
                <button onClick={() => login("google")} disabled={authLoading} className="flex items-center gap-3 border border-stone-200 rounded-full px-4 py-3 text-sm font-medium text-stone-700">
                  <span className="w-5 h-5 rounded-full bg-stone-100 flex items-center justify-center text-xs font-bold" style={{ color: "#4285F4" }}>G</span>
                  Continue with Google
                </button>
                <button onClick={() => login("apple")} disabled={authLoading} className="flex items-center gap-3 border border-stone-200 rounded-full px-4 py-3 text-sm font-medium text-stone-700">
                  <span className="w-5 h-5 rounded-full bg-stone-900 flex items-center justify-center">
                    <Apple size={11} className="text-white" fill="white" />
                  </span>
                  Continue with Apple
                </button>
                <button onClick={() => login("sms")} disabled={authLoading} className="flex items-center gap-3 border border-stone-200 rounded-full px-4 py-3 text-sm font-medium text-stone-700">
                  <MessageSquare size={16} className="text-stone-400" />
                  Continue with phone number
                </button>
              </div>
              {authLoading && <p className="text-center text-xs text-stone-400 mt-6 animate-pulse">Signing you in…</p>}
              <PoweredByPerch visible={brand.poweredBy} />
            </div>
          )}

          {step === "home" && (
            <div className="flex-1 flex flex-col overflow-y-auto">
              <div className="px-5 pt-5 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Logomark color={brand.primary} size={24} />
                  <span className="font-display text-lg text-stone-900">{brand.name}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center">
                  <Bell size={14} className="text-stone-500" />
                </div>
              </div>

              <div className="px-5">
                <div className="rounded-2xl p-5 text-white mb-4" style={{ background: `linear-gradient(135deg, ${brand.primary}, ${brand.secondary})` }}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs uppercase tracking-wide opacity-80">Your balance</span>
                    <TierBadge tier={tierInfo.name} />
                  </div>
                  <div className="font-mono-data text-4xl mb-3">{points} <span className="text-base font-sans opacity-80">pts</span></div>
                  {tierInfo.next ? (
                    <>
                      <div className="h-1.5 rounded-full bg-white/25 overflow-hidden mb-1">
                        <div className="h-full rounded-full bg-white" style={{ width: `${progressPct}%` }} />
                      </div>
                      <div className="text-xs opacity-80">{tierInfo.ceil - points} pts to {tierInfo.next}</div>
                    </>
                  ) : (
                    <div className="text-xs opacity-80">You've reached the top tier ✦</div>
                  )}
                </div>

                <button onClick={startEarn} className="w-full py-3 rounded-full text-white font-medium mb-6 flex items-center justify-center gap-2" style={{ backgroundColor: brand.primary }}>
                  <QrCode size={16} /> Get my code
                </button>

                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-base text-stone-900">Rewards</h3>
                </div>
                <div className="grid grid-cols-1 gap-2 mb-6">
                  {rewardsCatalog.map((r) => {
                    const canRedeem = points >= r.cost;
                    return (
                      <div key={r.id} className="flex items-center justify-between border border-stone-200 rounded-xl px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: `${brand.primary}1A` }}>
                            <Gift size={15} style={{ color: brand.primary }} />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-stone-800">{r.name}</div>
                            <div className="text-xs text-stone-400 font-mono-data">{r.cost} pts</div>
                          </div>
                        </div>
                        <button
                          disabled={!canRedeem}
                          onClick={() => startRedeem(r)}
                          className="text-xs font-medium px-3 py-1.5 rounded-full"
                          style={canRedeem ? { backgroundColor: brand.primary, color: "white" } : { backgroundColor: "#F1EDE6", color: "#A8A29E" }}
                        >
                          Redeem
                        </button>
                      </div>
                    );
                  })}
                </div>

                <h3 className="font-display text-base text-stone-900 mb-3">Recent activity</h3>
                <div className="flex flex-col gap-3 mb-4">
                  {activitySeed.map((a) => (
                    <div key={a.id} className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${a.type === "earn" ? "" : "bg-stone-300"}`} style={a.type === "earn" ? { backgroundColor: CHART.moss } : {}} />
                      <div>
                        <div className="text-sm text-stone-700">{a.label}</div>
                        <div className="text-xs text-stone-400">{a.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <PoweredByPerch visible={brand.poweredBy} />
            </div>
          )}

          {step === "verify" && (
            <VerifyCode brand={brand} mode={mode} reward={reward} onApprove={approve} onBack={() => setStep("home")} />
          )}

          {step === "approved" && (
            <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5" style={{ backgroundColor: `${CHART.moss}1A` }}>
                <CheckCircle2 size={40} style={{ color: CHART.moss }} />
              </div>
              <h1 className="font-display text-2xl text-stone-900 mb-1">
                {mode === "redeem" ? "Reward redeemed!" : "Points earned!"}
              </h1>
              <p className="font-mono-data text-lg mb-1" style={{ color: lastGain >= 0 ? CHART.moss : CHART.rust }}>
                {lastGain >= 0 ? "+" : ""}{lastGain} pts
              </p>
              <p className="text-sm text-stone-500 mb-8">New balance: {points} pts</p>
              <button onClick={() => setStep("home")} className="w-full py-3 rounded-full text-white font-medium" style={{ backgroundColor: brand.primary }}>
                Back to home
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* OWNER DASHBOARD                                                     */
/* ================================================================== */

function Card({ title, action, className = "", children }) {
  return (
    <div className={`bg-white rounded-2xl border border-stone-200 p-5 shadow-sm ${className}`}>
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg text-stone-900">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, delta, positive, accent }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-stone-500 uppercase tracking-wide">{label}</span>
        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: `${accent}1A` }}>
          <Icon size={15} style={{ color: accent }} />
        </div>
      </div>
      <div className="font-mono-data text-2xl text-stone-900">{value}</div>
      {delta && (
        <div className={`mt-1 text-xs font-medium flex items-center gap-1 ${positive ? "text-emerald-600" : "text-rose-600"}`}>
          {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {delta}
        </div>
      )}
    </div>
  );
}

function Heatmap({ brand }) {
  const max = Math.max(...heatmapData.flat());
  const [r, g, b] = hexToRgb(brand.primary);
  return (
    <div className="overflow-x-auto">
      <div style={{ minWidth: 620 }}>
        <div className="flex mb-1" style={{ marginLeft: 44 }}>
          {HOURS.map((h) => (
            <div key={h} className="flex-1 text-xs text-stone-400 text-center">{h}</div>
          ))}
        </div>
        {DAYS.map((day, di) => (
          <div key={day} className="flex items-center mb-1">
            <div className="text-xs text-stone-500" style={{ width: 44 }}>{day}</div>
            <div className="flex flex-1 gap-1">
              {HOURS.map((h, hi) => {
                const v = heatmapData[di][hi];
                const alpha = 0.1 + (v / max) * 0.85;
                return (
                  <div
                    key={h}
                    title={`${day} ${h}:00 — ${v} visits`}
                    className="flex-1 rounded"
                    style={{ backgroundColor: `rgba(${r},${g},${b},${alpha})`, height: 22 }}
                  />
                );
              })}
            </div>
          </div>
        ))}
        <div className="flex items-center gap-2 mt-3 text-xs text-stone-400" style={{ marginLeft: 44 }}>
          <span>Quiet</span>
          <div className="h-2 flex-1 rounded-full" style={{ background: `linear-gradient(to right, rgba(${r},${g},${b},0.1), rgba(${r},${g},${b},0.95))` }} />
          <span>Busy</span>
        </div>
      </div>
    </div>
  );
}

function ForecastRow() {
  const weeklyAvg = Math.round(forecastData.reduce((a, d) => a + d.predicted, 0) / forecastData.length);
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
      {forecastData.map((d) => {
        const WeatherIcon = d.weather === "sunny" ? Sun : d.weather === "rain" ? CloudRain : Cloud;
        const diff = Math.round(((d.predicted - weeklyAvg) / weeklyAvg) * 100);
        return (
          <div key={d.day} className="rounded-xl border border-stone-200 p-3 text-center bg-stone-50">
            <div className="text-xs font-medium text-stone-500">{d.day}</div>
            <div className="text-xs text-stone-400 mb-2">{d.date}</div>
            <WeatherIcon size={20} className="mx-auto text-stone-400 mb-2" />
            <div className="font-mono-data text-lg text-stone-900">{d.predicted}</div>
            <div className="text-xs text-stone-400 mb-1">visits · {d.temp}°</div>
            <div className={`text-xs font-medium ${diff >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
              {diff >= 0 ? "+" : ""}{diff}% vs avg
            </div>
            {d.note && <div className="text-xs mt-2 leading-snug" style={{ color: CHART.copper }}>{d.note}</div>}
          </div>
        );
      })}
    </div>
  );
}

function OverviewTab({ brand, setActiveTab }) {
  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard icon={DollarSign} label="Total revenue" value="$45,231" delta="+8.2% vs last month" positive accent={CHART.copper} />
        <StatCard icon={Users} label="Active members" value="1,284" delta="+64 this month" positive accent={CHART.slate} />
        <StatCard icon={TrendingUp} label="Avg visit frequency" value="3.2 / mo" delta="+0.3 vs last month" positive accent={CHART.moss} />
        <StatCard icon={AlertTriangle} label="Sleeper accounts" value={String(sleeperSeed.length)} delta="14+ days inactive" positive={false} accent={CHART.rust} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <Card title="Revenue split">
          <div className="flex items-center">
            <div style={{ width: 160, height: 160 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={revenueSplitData} dataKey="value" innerRadius={45} outerRadius={70} paddingAngle={2}>
                    <Cell fill={brand.primary} />
                    <Cell fill={CHART.slate} />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-3 ml-2">
              {revenueSplitData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: i === 0 ? brand.primary : CHART.slate }} />
                  <div>
                    <div className="text-sm font-medium text-stone-700">{d.value}%</div>
                    <div className="text-xs text-stone-400">{d.name}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card title="Visit frequency (avg / member)">
          <div style={{ height: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={visitFrequencyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1EDE6" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#A8A29E" }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip />
                <Line type="monotone" dataKey="avgVisits" stroke={brand.primary} strokeWidth={2.5} dot={{ r: 3, fill: brand.primary }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card title="Weekly foot traffic" className="lg:col-span-2">
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyTrafficData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1EDE6" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#A8A29E" }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip />
                <Bar dataKey="visits" radius={[6, 6, 0, 0]}>
                  {weeklyTrafficData.map((d, i) => (
                    <Cell key={i} fill={d.day === "Sat" || d.day === "Fri" ? brand.primary : CHART.slate} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Needs attention" action={<button onClick={() => setActiveTab("customers")} className="text-xs font-medium flex items-center gap-0.5" style={{ color: brand.primary }}>View all <ChevronRight size={12} /></button>}>
          <div className="flex flex-col gap-3">
            {sleeperSeed.slice(0, 3).map((c) => (
              <div key={c.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white shrink-0" style={{ backgroundColor: brand.primary }}>{c.initials}</div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-stone-700 truncate">{c.name}</div>
                  <div className="text-xs text-stone-400">{c.lastVisit} days since last visit</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function TrafficTab({ brand }) {
  return (
    <div className="flex flex-col gap-4">
      <Card title="Busy-hours heatmap" action={<span className="text-xs text-stone-400">Last 4 weeks avg</span>}>
        <Heatmap brand={brand} />
      </Card>
      <Card title="Predictive insights" action={<span className="text-xs text-stone-400">Weather & local events overlay</span>}>
        <ForecastRow />
      </Card>
    </div>
  );
}

function SegmentPill({ label, value, color }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-4">
      <div className="flex items-center gap-2 mb-1">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-xs text-stone-500">{label}</span>
      </div>
      <div className="font-mono-data text-xl text-stone-900">{value}</div>
    </div>
  );
}

function CustomersTab({ brand }) {
  const [sent, setSent] = useState([]);
  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <SegmentPill label="New (<30d)" value={38} color={CHART.slate} />
        <SegmentPill label="Regulars" value={214} color={brand.primary} />
        <SegmentPill label="VIP / Gold" value={41} color={CHART.gold} />
        <SegmentPill label="At risk (14d+)" value={sleeperSeed.length} color={CHART.rust} />
      </div>
      <Card title="Sleeper alerts" action={<span className="text-xs text-stone-400">14+ days since last visit</span>}>
        <div className="divide-y divide-stone-100">
          {sleeperSeed.map((c) => {
            const isSent = sent.includes(c.id);
            return (
              <div key={c.id} className="flex items-center justify-between py-3 gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold text-white" style={{ backgroundColor: brand.primary }}>{c.initials}</div>
                  <div>
                    <div className="text-sm font-medium text-stone-800">{c.name}</div>
                    <div className="text-xs text-stone-400">{c.tier} tier · {c.points} pts · {c.lifetimeVisits} lifetime visits</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-rose-600 flex items-center gap-1"><Clock size={12} />{c.lastVisit}d ago</span>
                  <button
                    disabled={isSent}
                    onClick={() => setSent((s) => [...s, c.id])}
                    className="text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1"
                    style={isSent ? { backgroundColor: "#EFEAE0", color: CHART.moss } : { backgroundColor: brand.primary, color: "white" }}
                  >
                    {isSent ? <><Check size={12} /> Sent</> : "Send win-back"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function CampaignsTab({ brand }) {
  const [campaigns, setCampaigns] = useState(campaignSeed);
  const [segment, setSegment] = useState("14+ days inactive");
  const [channel, setChannel] = useState("SMS");
  const [message, setMessage] = useState("");
  const [justSent, setJustSent] = useState(false);

  function send() {
    if (!message.trim()) return;
    const entry = {
      id: Date.now(),
      name: message.slice(0, 28) + (message.length > 28 ? "…" : ""),
      segment,
      channel,
      sent: Math.floor(Math.random() * 200) + 40,
      sentDate: "Just now",
      openRate: Math.floor(Math.random() * 30) + 55,
      redemptionRate: Math.floor(Math.random() * 20) + 10,
    };
    setCampaigns((c) => [entry, ...c]);
    setMessage("");
    setJustSent(true);
    setTimeout(() => setJustSent(false), 2500);
  }

  return (
    <div className="flex flex-col gap-4">
      <Card title="New campaign">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs font-medium text-stone-500 block mb-1.5">Segment</label>
            <select value={segment} onChange={(e) => setSegment(e.target.value)} className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm text-stone-700">
              <option>14+ days inactive</option>
              <option>All active members</option>
              <option>Gold tier</option>
              <option>New members (&lt;30 days)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-stone-500 block mb-1.5">Channel</label>
            <div className="flex gap-2">
              {["SMS", "Email"].map((ch) => (
                <button
                  key={ch}
                  onClick={() => setChannel(ch)}
                  className="flex-1 flex items-center justify-center gap-1.5 border rounded-lg px-3 py-2 text-sm font-medium"
                  style={channel === ch ? { backgroundColor: brand.primary, color: "white", borderColor: brand.primary } : { borderColor: "#E7E2D8", color: "#78716c" }}
                >
                  {ch === "SMS" ? <MessageSquare size={14} /> : <Mail size={14} />} {ch}
                </button>
              ))}
            </div>
          </div>
        </div>
        <label className="text-xs font-medium text-stone-500 block mb-1.5">Message</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="You've been missed! Come back this week for double points on your favorite order."
          className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm text-stone-700 mb-3"
          rows={3}
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-stone-400">{message.length} characters</span>
          <button onClick={send} className="flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-sm font-medium" style={{ backgroundColor: brand.primary }}>
            <Send size={14} /> Send campaign
          </button>
        </div>
        {justSent && <div className="text-xs mt-2 font-medium" style={{ color: CHART.moss }}>Campaign sent ✓</div>}
      </Card>

      <Card title="Past campaigns">
        <div className="flex flex-col gap-4">
          {campaigns.map((c) => (
            <div key={c.id} className="border-b border-stone-100 pb-4 last:border-0 last:pb-0">
              <div className="flex items-center justify-between mb-1 gap-2 flex-wrap">
                <div className="text-sm font-medium text-stone-800">{c.name}</div>
                <span className="text-xs text-stone-400">{c.sentDate}</span>
              </div>
              <div className="text-xs text-stone-400 mb-2">{c.segment} · {c.channel} · {c.sent} sent</div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <div className="flex justify-between text-xs text-stone-400 mb-1"><span>Opened</span><span>{c.openRate}%</span></div>
                  <div className="h-1.5 rounded-full bg-stone-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${c.openRate}%`, backgroundColor: CHART.slate }} /></div>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-xs text-stone-400 mb-1"><span>Redeemed</span><span>{c.redemptionRate}%</span></div>
                  <div className="h-1.5 rounded-full bg-stone-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${c.redemptionRate}%`, backgroundColor: brand.primary }} /></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function ProgramTab({ brand }) {
  const [challenges, setChallenges] = useState(challengeSeed);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", rule: "", reward: "" });

  function toggle(id) {
    setChallenges((cs) => cs.map((c) => (c.id === id ? { ...c, status: c.status === "Active" ? "Paused" : "Active" } : c)));
  }
  function addChallenge() {
    if (!form.name.trim() || !form.rule.trim()) return;
    setChallenges((cs) => [...cs, { id: Date.now(), name: form.name, rule: form.rule, reward: form.reward || "Bonus points", status: "Active" }]);
    setForm({ name: "", rule: "", reward: "" });
    setShowAdd(false);
  }

  return (
    <div className="flex flex-col gap-4">
      <Card title="Tiers">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {tiersSeed.map((t) => (
            <div key={t.name} className="rounded-xl border border-stone-200 overflow-hidden">
              <div className="h-1.5" style={{ backgroundColor: t.color }} />
              <div className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Award size={15} style={{ color: t.color }} />
                  <span className="font-medium text-stone-800">{t.name}</span>
                </div>
                <div className="text-xs text-stone-400 mb-3 font-mono-data">{t.threshold}</div>
                <div className="flex flex-col gap-1.5">
                  {t.perks.map((p) => (
                    <div key={p} className="flex items-center gap-1.5 text-xs text-stone-600">
                      <Check size={12} style={{ color: t.color }} /> {p}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card
        title="Gamification challenges"
        action={
          <button onClick={() => setShowAdd((v) => !v)} className="flex items-center gap-1 text-xs font-medium" style={{ color: brand.primary }}>
            <Plus size={13} /> New challenge
          </button>
        }
      >
        {showAdd && (
          <div className="border border-stone-200 rounded-xl p-4 mb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Challenge name" className="border border-stone-200 rounded-lg px-3 py-2 text-sm" />
            <input value={form.rule} onChange={(e) => setForm({ ...form, rule: e.target.value })} placeholder="Rule, e.g. Visit 3× this week" className="border border-stone-200 rounded-lg px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <input value={form.reward} onChange={(e) => setForm({ ...form, reward: e.target.value })} placeholder="Reward" className="border border-stone-200 rounded-lg px-3 py-2 text-sm flex-1" />
              <button onClick={addChallenge} className="px-3 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: brand.primary }}>Add</button>
            </div>
          </div>
        )}
        <div className="flex flex-col divide-y divide-stone-100">
          {challenges.map((c) => (
            <div key={c.id} className="flex items-center justify-between py-3 gap-3 flex-wrap">
              <div>
                <div className="text-sm font-medium text-stone-800">{c.name}</div>
                <div className="text-xs text-stone-400">{c.rule} · {c.reward}</div>
              </div>
              <button
                onClick={() => toggle(c.id)}
                className="text-xs font-medium px-3 py-1.5 rounded-full"
                style={c.status === "Active" ? { backgroundColor: `${CHART.moss}1A`, color: CHART.moss } : { backgroundColor: "#F1EDE6", color: "#A8A29E" }}
              >
                {c.status}
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function BrandingTab({ brand, setBrand }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card title="White-label customization">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-medium text-stone-500 block mb-1.5">Café name</label>
            <input value={brand.name} onChange={(e) => setBrand({ ...brand, name: e.target.value })} className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-stone-500 block mb-1.5">Primary color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={brand.primary} onChange={(e) => setBrand({ ...brand, primary: e.target.value })} className="w-9 h-9 rounded-lg border border-stone-200" />
                <input value={brand.primary} onChange={(e) => setBrand({ ...brand, primary: e.target.value })} className="flex-1 border border-stone-200 rounded-lg px-3 py-2 text-sm font-mono-data" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500 block mb-1.5">Secondary color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={brand.secondary} onChange={(e) => setBrand({ ...brand, secondary: e.target.value })} className="w-9 h-9 rounded-lg border border-stone-200" />
                <input value={brand.secondary} onChange={(e) => setBrand({ ...brand, secondary: e.target.value })} className="flex-1 border border-stone-200 rounded-lg px-3 py-2 text-sm font-mono-data" />
              </div>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-stone-500 block mb-1.5">Logo</label>
            <div className="border border-dashed border-stone-300 rounded-xl p-5 flex flex-col items-center justify-center text-center">
              <Upload size={18} className="text-stone-400 mb-2" />
              <span className="text-xs text-stone-400">Drop a logo file here, or use the mark below</span>
            </div>
          </div>
          <label className="flex items-center justify-between border border-stone-200 rounded-lg px-3 py-2.5">
            <span className="text-sm text-stone-700">Show "Powered by {PLATFORM.name}" badge</span>
            <input type="checkbox" checked={brand.poweredBy} onChange={(e) => setBrand({ ...brand, poweredBy: e.target.checked })} />
          </label>
        </div>
      </Card>

      <Card title="Live preview">
        <div className="rounded-2xl overflow-hidden border border-stone-200" style={{ maxWidth: 260, margin: "0 auto" }}>
          <div className="px-4 pt-4 pb-3 flex items-center gap-2 bg-white border-b border-stone-100">
            <Logomark color={brand.primary} size={20} />
            <span className="font-display text-sm text-stone-900">{brand.name}</span>
          </div>
          <div className="p-4" style={{ background: "#F7F1E8" }}>
            <div className="rounded-xl p-4 text-white mb-3" style={{ background: `linear-gradient(135deg, ${brand.primary}, ${brand.secondary})` }}>
              <div className="text-xs opacity-80 mb-1">Your balance</div>
              <div className="font-mono-data text-2xl">245 pts</div>
            </div>
            <div className="w-full py-2.5 rounded-full text-white text-center text-sm font-medium" style={{ backgroundColor: brand.primary }}>Get my code</div>
          </div>
          <PoweredByPerch visible={brand.poweredBy} />
        </div>
      </Card>
    </div>
  );
}

function OwnerDashboard({ brand, setBrand }) {
  const [activeTab, setActiveTab] = useState("overview");
  const nav = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "traffic", label: "Traffic & Insights", icon: TrendingUp },
    { id: "customers", label: "Customers", icon: Users },
    { id: "campaigns", label: "Campaigns", icon: Send },
    { id: "program", label: "Program", icon: Award },
    { id: "branding", label: "Branding", icon: Palette },
  ];

  return (
    <div className="flex" style={{ minHeight: "calc(100vh - 57px)" }}>
      <aside className="hidden md:flex flex-col w-56 bg-stone-900 text-stone-300 py-5 shrink-0">
        <div className="px-5 flex items-center gap-2 mb-8">
          <Logomark color={brand.primary} size={22} />
          <span className="font-display text-white text-base">{brand.name}</span>
        </div>
        <nav className="flex flex-col gap-0.5 px-2">
          {nav.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left"
                style={isActive ? { backgroundColor: "#292524", color: "white", borderLeft: `2px solid ${brand.primary}` } : { color: "#A8A29E" }}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="mt-auto px-5 pt-5 flex items-center gap-1.5 text-stone-500 text-xs">
          <Logomark color="#78716C" size={12} /> Powered by {PLATFORM.name}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="bg-white border-b border-stone-200 px-4 md:px-6 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-sm font-medium text-stone-800">{brand.name} · Downtown</div>
            <div className="text-xs text-stone-400">Open until 6:00 PM</div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs border border-stone-200 rounded-full px-3 py-1.5 text-stone-500">Last 30 days</span>
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center">
                <Bell size={15} className="text-stone-500" />
              </div>
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white text-xs flex items-center justify-center" style={{ backgroundColor: CHART.rust, fontSize: 10 }}>
                {sleeperSeed.length}
              </span>
            </div>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold" style={{ backgroundColor: brand.primary }}>O</div>
          </div>
        </div>

        <div className="md:hidden flex gap-1 overflow-x-auto px-3 py-2 bg-white border-b border-stone-200">
          {nav.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium"
              style={activeTab === item.id ? { backgroundColor: brand.primary, color: "white" } : { backgroundColor: "#F1EDE6", color: "#78716C" }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex-1 p-4 md:p-6" style={{ backgroundColor: "#FAF7F1" }}>
          {activeTab === "overview" && <OverviewTab brand={brand} setActiveTab={setActiveTab} />}
          {activeTab === "traffic" && <TrafficTab brand={brand} />}
          {activeTab === "customers" && <CustomersTab brand={brand} />}
          {activeTab === "campaigns" && <CampaignsTab brand={brand} />}
          {activeTab === "program" && <ProgramTab brand={brand} />}
          {activeTab === "branding" && <BrandingTab brand={brand} setBrand={setBrand} />}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* APP SHELL                                                           */
/* ================================================================== */

export default function PerchApp() {
  const [viewMode, setViewMode] = useState("customer");
  const [brand, setBrand] = useState({
    name: "Fernwood Coffee Roasters",
    primary: "#C15A2C",
    secondary: "#4B5D3A",
    poweredBy: true,
  });

  return (
    <div className="min-h-screen w-full bg-stone-100" style={{ fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap');
        .font-display { font-family: 'Fraunces', serif; font-weight: 600; }
        .font-mono-data { font-family: 'IBM Plex Mono', monospace; }
        input[type="color"] { padding: 0; cursor: pointer; }
      `}</style>

      <div className="sticky top-0 z-50 bg-stone-900 text-stone-100 px-4 md:px-6 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Logomark color="#E8C9AE" size={20} />
          <span className="font-display text-white text-sm">{PLATFORM.name}</span>
          <span className="hidden sm:inline text-xs text-stone-400 ml-1">{PLATFORM.tagline}</span>
        </div>
        <div className="flex items-center gap-1 bg-stone-800 rounded-full p-1">
          <button
            onClick={() => setViewMode("customer")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
            style={viewMode === "customer" ? { backgroundColor: "white", color: "#1c1917" } : { color: "#A8A29E" }}
          >
            <Smartphone size={13} /> Customer experience
          </button>
          <button
            onClick={() => setViewMode("owner")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
            style={viewMode === "owner" ? { backgroundColor: "white", color: "#1c1917" } : { color: "#A8A29E" }}
          >
            <Home size={13} /> Café owner dashboard
          </button>
        </div>
      </div>

      {viewMode === "customer" ? <CustomerApp brand={brand} /> : <OwnerDashboard brand={brand} setBrand={setBrand} />}
    </div>
  );
}
