"use client";

import * as React from "react";
import {
  Check,
  ArrowRight,
  Search,
  Star,
  Plus,
  Inbox,
  Bell,
  Command as CommandIcon,
  TrendingUp,
} from "lucide-react";
import { usePreviewTheme, densityPad, type PreviewPalette } from "@/lib/editor/preview-theme";
import type { PageNode } from "@/lib/types";

/* ── shared helpers ── */

function useTheme() {
  return usePreviewTheme();
}

function AccentButton({
  children,
  p,
  radius,
  outline,
}: {
  children: React.ReactNode;
  p: PreviewPalette;
  radius: number;
  outline?: boolean;
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium"
      style={{
        background: outline ? "transparent" : p.accent,
        color: outline ? p.text : p.accentText,
        border: outline ? `1px solid ${p.border}` : "none",
        borderRadius: radius,
      }}
    >
      {children}
    </span>
  );
}

function prop<T>(node: PageNode, key: string, fallback: T): T {
  const v = node.props?.[key];
  return (v === undefined ? fallback : v) as T;
}

/* ── blocks ── */

function Navbar({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  const links = prop<string[]>(node, "links", []);
  return (
    <div
      className="flex items-center justify-between px-7 py-4"
      style={{ borderBottom: `1px solid ${p.border}` }}
    >
      <div className="flex items-center gap-2">
        <span
          className="grid size-6 place-items-center text-xs font-bold"
          style={{ background: p.accent, color: p.accentText, borderRadius: theme.radius / 1.6 }}
        >
          {prop<string>(node, "brand", "A").charAt(0)}
        </span>
        <span className="text-sm font-semibold" style={{ color: p.text }}>
          {prop<string>(node, "brand", "Acme")}
        </span>
      </div>
      <div className="hidden items-center gap-6 md:flex">
        {links.map((l) => (
          <span key={l} className="text-sm" style={{ color: p.muted }}>
            {l}
          </span>
        ))}
      </div>
      <AccentButton p={p} radius={theme.radius}>
        {prop<string>(node, "cta", "Get started")}
      </AccentButton>
    </div>
  );
}

function Hero({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  const d = densityPad(theme.density);
  const align = node.style?.align ?? "center";
  return (
    <div
      className={`${d.section} flex flex-col ${
        align === "center" ? "items-center text-center" : "items-start text-left"
      }`}
    >
      <span
        className="mb-4 inline-flex px-3 py-1 text-xs font-medium"
        style={{
          background: `${p.accent}1a`,
          color: p.accent,
          borderRadius: 999,
        }}
      >
        {prop<string>(node, "eyebrow", "Introducing")}
      </span>
      <h1
        className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl"
        style={{
          color: p.text,
          fontFamily: theme.font === "serif" ? "var(--font-serif)" : undefined,
        }}
      >
        {prop<string>(node, "title", "Build something great")}
      </h1>
      <p className="mt-5 max-w-xl text-base" style={{ color: p.muted }}>
        {prop<string>(node, "subtitle", "")}
      </p>
      <div className={`mt-8 flex flex-wrap ${align === "center" ? "justify-center" : ""} gap-3`}>
        <AccentButton p={p} radius={theme.radius}>
          {prop<string>(node, "primaryCta", "Start free")}
          <ArrowRight className="size-4" />
        </AccentButton>
        <AccentButton p={p} radius={theme.radius} outline>
          {prop<string>(node, "secondaryCta", "Learn more")}
        </AccentButton>
      </div>
    </div>
  );
}

function FeatureCards({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  const d = densityPad(theme.density);
  const features = prop<{ title: string; body: string }[]>(node, "features", []);
  return (
    <div className={d.section}>
      <h2 className="mb-8 text-center text-2xl font-semibold" style={{ color: p.text }}>
        {prop<string>(node, "title", "Features")}
      </h2>
      <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
        {features.map((f) => (
          <div
            key={f.title}
            className="p-5"
            style={{ background: p.surface, border: `1px solid ${p.border}`, borderRadius: theme.radius }}
          >
            <div
              className="mb-3 grid size-9 place-items-center"
              style={{ background: `${p.accent}1a`, color: p.accent, borderRadius: theme.radius / 1.4 }}
            >
              <Star className="size-4" />
            </div>
            <p className="text-sm font-semibold" style={{ color: p.text }}>
              {f.title}
            </p>
            <p className="mt-1 text-sm" style={{ color: p.muted }}>
              {f.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  const items = prop<{ value: string; label: string }[]>(node, "items", []);
  return (
    <div className="grid grid-cols-2 gap-6 px-7 py-12 sm:grid-cols-4" style={{ borderBlock: `1px solid ${p.border}` }}>
      {items.map((s) => (
        <div key={s.label} className="text-center">
          <p className="text-3xl font-semibold tabular-nums" style={{ color: p.accent }}>
            {s.value}
          </p>
          <p className="mt-1 text-xs" style={{ color: p.muted }}>
            {s.label}
          </p>
        </div>
      ))}
    </div>
  );
}

function Pricing({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  const d = densityPad(theme.density);
  const tiers = prop<
    { name: string; price: number; blurb: string; features: string[]; featured?: boolean }[]
  >(node, "tiers", []);
  const showToggle = prop<boolean>(node, "toggle", false);
  return (
    <div className={d.section}>
      <div className="mb-3 text-center">
        <h2 className="text-2xl font-semibold" style={{ color: p.text }}>
          {prop<string>(node, "title", "Pricing")}
        </h2>
      </div>
      {showToggle && (
        <div className="mx-auto mb-8 flex w-fit items-center gap-1 p-1" style={{ border: `1px solid ${p.border}`, borderRadius: 999 }}>
          <span className="px-3 py-1 text-xs font-medium" style={{ background: p.accent, color: p.accentText, borderRadius: 999 }}>
            Monthly
          </span>
          <span className="px-3 py-1 text-xs" style={{ color: p.muted }}>
            Yearly
          </span>
        </div>
      )}
      <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
        {tiers.map((t) => (
          <div
            key={t.name}
            className="flex flex-col p-5"
            style={{
              background: t.featured ? p.surface : "transparent",
              border: `1px solid ${t.featured ? p.accent : p.border}`,
              borderRadius: theme.radius,
            }}
          >
            <p className="text-sm font-semibold" style={{ color: p.text }}>
              {t.name}
            </p>
            <p className="mt-2">
              <span className="text-3xl font-semibold" style={{ color: p.text }}>
                ${t.price}
              </span>
              <span className="text-sm" style={{ color: p.muted }}>
                /mo
              </span>
            </p>
            <p className="mt-1 text-xs" style={{ color: p.muted }}>
              {t.blurb}
            </p>
            <div className="mt-4 space-y-2">
              {t.features.map((f) => (
                <div key={f} className="flex items-center gap-2 text-sm" style={{ color: p.text }}>
                  <Check className="size-3.5" style={{ color: p.accent }} />
                  {f}
                </div>
              ))}
            </div>
            <div className="mt-5">
              <AccentButton p={p} radius={theme.radius} outline={!t.featured}>
                Choose {t.name}
              </AccentButton>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Cta({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  return (
    <div className="px-7 py-16 text-center" style={{ background: p.surface, borderBlock: `1px solid ${p.border}` }}>
      <h2 className="text-2xl font-semibold" style={{ color: p.text }}>
        {prop<string>(node, "title", "Ready?")}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm" style={{ color: p.muted }}>
        {prop<string>(node, "subtitle", "")}
      </p>
      <div className="mt-6 flex justify-center">
        <AccentButton p={p} radius={theme.radius}>
          {prop<string>(node, "cta", "Start free")}
          <ArrowRight className="size-4" />
        </AccentButton>
      </div>
    </div>
  );
}

function SectionBlock({ node }: { node: PageNode }) {
  const { p } = useTheme();
  const variant = prop<string>(node, "variant", "footer");
  if (variant === "footer") {
    return (
      <div className="flex flex-col items-center justify-between gap-4 px-7 py-10 sm:flex-row" style={{ borderTop: `1px solid ${p.border}` }}>
        <span className="text-sm font-semibold" style={{ color: p.text }}>
          {prop<string>(node, "brand", "Acme")}
        </span>
        <div className="flex gap-6 text-xs" style={{ color: p.muted }}>
          <span>Privacy</span>
          <span>Terms</span>
          <span>Contact</span>
        </div>
        <span className="text-xs" style={{ color: p.muted }}>
          © Acme
        </span>
      </div>
    );
  }
  return (
    <div className="px-7 py-14 text-center">
      <p className="mx-auto max-w-xl text-lg" style={{ color: p.text }}>
        {prop<string>(node, "body", "A section of content.")}
      </p>
    </div>
  );
}

function TextBlock({ node }: { node: PageNode }) {
  const { p } = useTheme();
  return (
    <div className="px-7 py-14 text-center">
      {prop<string>(node, "title", "") && (
        <h3 className="mb-3 text-lg font-semibold" style={{ color: p.text }}>
          {prop<string>(node, "title", "")}
        </h3>
      )}
      <p className="mx-auto max-w-xl text-base" style={{ color: p.muted }}>
        {prop<string>(node, "body", "Text content.")}
      </p>
    </div>
  );
}

function AppFrame({
  children,
  node,
}: {
  children: React.ReactNode;
  node: PageNode;
}) {
  const { theme, p } = useTheme();
  const items = ["Overview", "Customers", "Billing", "Settings"];
  return (
    <div className="flex min-h-[320px]">
      <div className="hidden w-44 shrink-0 p-3 sm:block" style={{ background: p.surface, borderRight: `1px solid ${p.border}` }}>
        <div className="mb-4 flex items-center gap-2 px-2">
          <span className="grid size-6 place-items-center text-xs font-bold" style={{ background: p.accent, color: p.accentText, borderRadius: theme.radius / 1.6 }}>
            A
          </span>
          <span className="text-sm font-semibold" style={{ color: p.text }}>
            Acme
          </span>
        </div>
        {items.map((it, i) => (
          <div
            key={it}
            className="mb-1 px-3 py-2 text-sm"
            style={{
              background: i === 0 ? `${p.accent}1a` : "transparent",
              color: i === 0 ? p.accent : p.muted,
              borderRadius: theme.radius / 1.4,
            }}
          >
            {it}
          </div>
        ))}
      </div>
      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}

function Dashboard({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  const stats = prop<{ label: string; value: string; delta: string }[]>(node, "stats", []);
  return (
    <AppFrame node={node}>
      <h2 className="mb-5 text-lg font-semibold" style={{ color: p.text }}>
        {prop<string>(node, "title", "Overview")}
      </h2>
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="p-4" style={{ background: p.surface, border: `1px solid ${p.border}`, borderRadius: theme.radius }}>
            <p className="text-xs" style={{ color: p.muted }}>
              {s.label}
            </p>
            <p className="mt-1 text-2xl font-semibold" style={{ color: p.text }}>
              {s.value}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs" style={{ color: p.accent }}>
              <TrendingUp className="size-3" />
              {s.delta}
            </p>
          </div>
        ))}
      </div>
      <div style={{ border: `1px solid ${p.border}`, borderRadius: theme.radius }}>
        {["Brewline · Pro · $290", "Atlas · Scale · $990", "Muse · Starter · $0"].map((row, i) => (
          <div
            key={row}
            className="flex items-center justify-between px-4 py-3 text-sm"
            style={{ borderTop: i ? `1px solid ${p.border}` : "none", color: p.text }}
          >
            <span>{row.split(" · ")[0]}</span>
            <span style={{ color: p.muted }}>{row.split(" · ").slice(1).join(" · ")}</span>
          </div>
        ))}
      </div>
    </AppFrame>
  );
}

function Table({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  const columns = prop<string[]>(node, "columns", []);
  const rows = prop<string[][]>(node, "rows", []);
  return (
    <div className="px-7 py-10">
      <div style={{ border: `1px solid ${p.border}`, borderRadius: theme.radius, overflow: "hidden" }}>
        <div className="grid px-4 py-2.5 text-xs font-medium" style={{ background: p.surface, color: p.muted, gridTemplateColumns: `repeat(${columns.length},1fr)` }}>
          {columns.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>
        {rows.map((r, i) => (
          <div
            key={i}
            className="grid px-4 py-3 text-sm"
            style={{ gridTemplateColumns: `repeat(${columns.length},1fr)`, borderTop: `1px solid ${p.border}`, color: p.text }}
          >
            {r.map((cell, j) => (
              <span key={j} style={j ? { color: p.muted } : undefined}>
                {cell}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function AnalyticsCard({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  return (
    <div className="px-7 py-10">
      <div className="mx-auto max-w-sm p-5" style={{ background: p.surface, border: `1px solid ${p.border}`, borderRadius: theme.radius }}>
        <p className="text-xs" style={{ color: p.muted }}>
          {prop<string>(node, "label", "Metric")}
        </p>
        <p className="mt-1 text-3xl font-semibold" style={{ color: p.text }}>
          {prop<string>(node, "value", "0")}
        </p>
        <p className="mt-1 text-xs" style={{ color: p.accent }}>
          {prop<string>(node, "delta", "")}
        </p>
        <div className="mt-4 flex h-16 items-end gap-1">
          {[40, 55, 35, 70, 50, 80, 65, 90].map((h, i) => (
            <div key={i} className="flex-1" style={{ height: `${h}%`, background: `${p.accent}66`, borderRadius: 3 }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function FormBlock({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  const fields = prop<string[]>(node, "fields", []);
  return (
    <div className="px-7 py-12">
      <div className="mx-auto max-w-md p-6" style={{ background: p.surface, border: `1px solid ${p.border}`, borderRadius: theme.radius }}>
        <h3 className="mb-4 text-lg font-semibold" style={{ color: p.text }}>
          {prop<string>(node, "title", "Form")}
        </h3>
        <div className="space-y-3">
          {fields.map((f) => (
            <div key={f}>
              <p className="mb-1 text-xs" style={{ color: p.muted }}>
                {f}
              </p>
              <div className="h-9" style={{ background: p.bg, border: `1px solid ${p.border}`, borderRadius: theme.radius / 1.4 }} />
            </div>
          ))}
          <div className="pt-1">
            <AccentButton p={p} radius={theme.radius}>
              {prop<string>(node, "cta", "Submit")}
            </AccentButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function Auth({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  return (
    <div className="grid min-h-[320px] place-items-center px-7 py-12">
      <div className="w-full max-w-sm p-6" style={{ background: p.surface, border: `1px solid ${p.border}`, borderRadius: theme.radius }}>
        <h3 className="text-lg font-semibold" style={{ color: p.text }}>
          {prop<string>(node, "title", "Welcome back")}
        </h3>
        <div className="mt-4 space-y-3">
          {["Email", "Password"].map((f) => (
            <div key={f} className="h-9" style={{ background: p.bg, border: `1px solid ${p.border}`, borderRadius: theme.radius / 1.4 }} />
          ))}
          <AccentButton p={p} radius={theme.radius}>
            {prop<string>(node, "cta", "Sign in")}
          </AccentButton>
        </div>
      </div>
    </div>
  );
}

function Onboarding({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  const steps = prop<string[]>(node, "steps", []);
  return (
    <div className="grid min-h-[260px] place-items-center px-7 py-12">
      <div className="w-full max-w-md text-center">
        <div className="mb-5 flex items-center justify-center gap-2">
          {steps.map((s, i) => (
            <React.Fragment key={s}>
              <span className="grid size-7 place-items-center text-xs font-semibold" style={{ background: i === 0 ? p.accent : p.surface, color: i === 0 ? p.accentText : p.muted, border: `1px solid ${p.border}`, borderRadius: 999 }}>
                {i + 1}
              </span>
              {i < steps.length - 1 && <span className="h-px w-8" style={{ background: p.border }} />}
            </React.Fragment>
          ))}
        </div>
        <h3 className="text-lg font-semibold" style={{ color: p.text }}>
          {prop<string>(node, "title", "Get started")}
        </h3>
      </div>
    </div>
  );
}

function EmptyState({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  return (
    <div className="grid min-h-[220px] place-items-center px-7 py-12 text-center">
      <div>
        <div className="mx-auto mb-3 grid size-12 place-items-center" style={{ background: p.surface, border: `1px solid ${p.border}`, borderRadius: theme.radius }}>
          <Inbox className="size-5" style={{ color: p.muted }} />
        </div>
        <p className="text-sm font-semibold" style={{ color: p.text }}>
          {prop<string>(node, "title", "Nothing here")}
        </p>
        <p className="mx-auto mt-1 max-w-xs text-sm" style={{ color: p.muted }}>
          {prop<string>(node, "body", "")}
        </p>
        <div className="mt-4 flex justify-center">
          <AccentButton p={p} radius={theme.radius}>
            <Plus className="size-4" />
            {prop<string>(node, "cta", "Create")}
          </AccentButton>
        </div>
      </div>
    </div>
  );
}

function Modal({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  return (
    <div className="grid place-items-center px-7 py-12" style={{ background: `${p.text}0d` }}>
      <div className="w-full max-w-sm p-5" style={{ background: p.surface, border: `1px solid ${p.border}`, borderRadius: theme.radius }}>
        <p className="text-sm font-semibold" style={{ color: p.text }}>
          {prop<string>(node, "title", "Confirm")}
        </p>
        <p className="mt-1 text-sm" style={{ color: p.muted }}>
          {prop<string>(node, "body", "")}
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <AccentButton p={p} radius={theme.radius} outline>
            Cancel
          </AccentButton>
          <AccentButton p={p} radius={theme.radius}>
            {prop<string>(node, "cta", "Confirm")}
          </AccentButton>
        </div>
      </div>
    </div>
  );
}

function Toast({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  return (
    <div className="px-7 py-12">
      <div className="mx-auto flex max-w-xs items-center gap-3 p-3.5" style={{ background: p.surface, border: `1px solid ${p.border}`, borderRadius: theme.radius }}>
        <span className="grid size-7 place-items-center" style={{ background: `${p.accent}1a`, color: p.accent, borderRadius: 999 }}>
          <Bell className="size-3.5" />
        </span>
        <div>
          <p className="text-sm font-medium" style={{ color: p.text }}>
            {prop<string>(node, "title", "Notification")}
          </p>
          <p className="text-xs" style={{ color: p.muted }}>
            {prop<string>(node, "body", "")}
          </p>
        </div>
      </div>
    </div>
  );
}

function CommandMenu({ node }: { node: PageNode }) {
  const { theme, p } = useTheme();
  const items = prop<string[]>(node, "items", []);
  return (
    <div className="px-7 py-12">
      <div className="mx-auto max-w-sm overflow-hidden" style={{ background: p.surface, border: `1px solid ${p.border}`, borderRadius: theme.radius }}>
        <div className="flex items-center gap-2 px-3.5 py-3" style={{ borderBottom: `1px solid ${p.border}` }}>
          <Search className="size-4" style={{ color: p.muted }} />
          <span className="text-sm" style={{ color: p.muted }}>
            Type a command…
          </span>
          <span className="ml-auto flex items-center gap-1 text-xs" style={{ color: p.muted }}>
            <CommandIcon className="size-3" />K
          </span>
        </div>
        {items.map((it) => (
          <div key={it} className="px-3.5 py-2.5 text-sm" style={{ color: p.text }}>
            {it}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Maps a node to its rendered block. Unknown types render a labeled fallback. */
export function Block({ node }: { node: PageNode }) {
  switch (node.type) {
    case "navbar":
      return <Navbar node={node} />;
    case "hero":
      return <Hero node={node} />;
    case "feature_cards":
      return <FeatureCards node={node} />;
    case "stat":
      return <Stat node={node} />;
    case "pricing":
      return <Pricing node={node} />;
    case "cta":
      return <Cta node={node} />;
    case "section":
      return <SectionBlock node={node} />;
    case "text":
      return <TextBlock node={node} />;
    case "dashboard":
      return <Dashboard node={node} />;
    case "sidebar":
      return <Dashboard node={node} />;
    case "table":
      return <Table node={node} />;
    case "analytics_card":
      return <AnalyticsCard node={node} />;
    case "settings":
      return <FormBlock node={node} />;
    case "form":
      return <FormBlock node={node} />;
    case "auth":
      return <Auth node={node} />;
    case "onboarding":
      return <Onboarding node={node} />;
    case "empty_state":
      return <EmptyState node={node} />;
    case "modal":
      return <Modal node={node} />;
    case "toast":
      return <Toast node={node} />;
    case "command_menu":
      return <CommandMenu node={node} />;
    default:
      return (
        <div className="px-7 py-10 text-center text-sm text-muted-foreground">
          {node.name}
        </div>
      );
  }
}
