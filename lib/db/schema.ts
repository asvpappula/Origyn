/**
 * Canonical Postgres/Supabase schema (Drizzle). This is the DB target.
 *
 * NOTE: The running editor currently persists locally (Zustand + localStorage)
 * through a repository interface, so this schema is not yet wired to a live
 * connection. TODO(db): add a Postgres driver + DATABASE_URL and a Drizzle
 * client, then swap the repository implementation. No UI changes required.
 */
import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";
import type {
  PageNode,
  ProjectPlan,
  ReadinessCheck,
  BrandColor,
  Persona,
} from "../types";

export const experienceLevelEnum = pgEnum("experience_level", [
  "non_technical",
  "some_technical",
  "developer",
]);

export const projectStatusEnum = pgEnum("project_status", [
  "draft",
  "planning",
  "generating",
  "ready",
  "deployed",
  "error",
]);

export const connectorStatusEnum = pgEnum("connector_status", [
  "not_connected",
  "connecting",
  "connected",
  "verified",
  "error",
]);

export const versionAuthorEnum = pgEnum("version_author", ["user", "ai", "system"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  avatarUrl: text("avatar_url"),
  experienceLevel: experienceLevelEnum("experience_level"),
  goal: text("goal"),
  building: text("building"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const projects = pgTable("projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  idea: text("idea").notNull().default(""),
  appType: text("app_type"),
  stylePackId: text("style_pack_id"),
  status: projectStatusEnum("status").notNull().default("draft"),
  readinessScore: integer("readiness_score"),
  plan: jsonb("plan").$type<ProjectPlan>(),
  currentVersionId: uuid("current_version_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const pages = pgTable("pages", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id")
    .references(() => projects.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  path: text("path").notNull(),
  order: integer("order").notNull().default(0),
  isHome: boolean("is_home").notNull().default(false),
  tree: jsonb("tree").$type<PageNode[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const versions = pgTable("versions", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id")
    .references(() => projects.id, { onDelete: "cascade" })
    .notNull(),
  label: text("label").notNull(),
  summary: text("summary").notNull().default(""),
  author: versionAuthorEnum("author").notNull().default("user"),
  parentVersionId: uuid("parent_version_id"),
  snapshot: jsonb("snapshot").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const connectors = pgTable("connectors", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id")
    .references(() => projects.id, { onDelete: "cascade" })
    .notNull(),
  type: text("type").notNull(),
  label: text("label").notNull(),
  status: connectorStatusEnum("status").notNull().default("not_connected"),
  required: boolean("required").notNull().default(false),
  // Non-secret config only. Secrets belong in a server-side vault (TODO).
  config: jsonb("config").$type<Record<string, unknown>>(),
  lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
});

export const brandKits = pgTable("brand_kits", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id")
    .references(() => projects.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  colors: jsonb("colors").$type<BrandColor[]>().notNull().default([]),
  typography: jsonb("typography").$type<{ display: string; body: string; mono: string }>(),
  radius: integer("radius").notNull().default(10),
  shadow: text("shadow").notNull().default("soft"),
  motion: text("motion").notNull().default("calm"),
  personality: jsonb("personality").$type<string[]>().notNull().default([]),
});

export const readinessReports = pgTable("readiness_reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id")
    .references(() => projects.id, { onDelete: "cascade" })
    .notNull(),
  score: integer("score").notNull().default(0),
  checks: jsonb("checks").$type<ReadinessCheck[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id")
    .references(() => projects.id, { onDelete: "cascade" })
    .notNull(),
  role: text("role").notNull(),
  kind: text("kind").notNull().default("message"),
  content: text("content").notNull(),
  targetNodeId: text("target_node_id"),
  diffSummary: text("diff_summary"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Personas are embedded in projects.plan (jsonb); exported type kept for parity.
export type { Persona };
