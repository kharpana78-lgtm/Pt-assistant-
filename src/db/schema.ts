import { pgTable, uuid, text, timestamp, jsonb, integer, doublePrecision } from "drizzle-orm/pg-core";

/**
 * DR Mahmoud PT Medical — persistence layer.
 * All chat history, study files and clinical records are stored here so the
 * app keeps full state across restarts and rebuilds.
 */

export const conversations = pgTable("conversations", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull().default("New session"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  conversationId: uuid("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(), // 'user' | 'assistant' | 'system'
  content: text("content").notNull(),
  meta: jsonb("meta").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const studyFiles = pgTable("study_files", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  kind: text("kind").notNull(), // pdf | docx | text | audio | image
  size: integer("size").notNull().default(0),
  content: text("content"), // extracted text when possible
  info: jsonb("info").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const trackers = pgTable("trackers", {
  id: uuid("id").primaryKey().defaultRandom(),
  patient: text("patient").notNull(),
  metric: text("metric").notNull(), // VAS, Berg, TUG, ROM, MMT, 6MWT…
  value: doublePrecision("value").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** Long-term memory: everything the assistant researches or is told to remember. */
export const memories = pgTable("memories", {
  id: uuid("id").primaryKey().defaultRandom(),
  topic: text("topic").notNull(),
  kind: text("kind").notNull().default("research"), // research | link | saved
  content: text("content").notNull(),
  source: text("source"),
  hits: integer("hits").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const records = pgTable("records", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: text("kind").notNull(), // 'case' | 'imaging' | 'nutrition' | 'protocol'
  title: text("title").notNull(),
  data: jsonb("data").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
