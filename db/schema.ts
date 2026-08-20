import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  numeric,
  jsonb,
  pgEnum,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── Enums ────────────────────────────────────────────────────────────
export const userRoleEnum = pgEnum("user_role", [
  "student",
  "college_admin",
  "admin",
]);

export const collegeTypeEnum = pgEnum("college_type", [
  "government",
  "private",
  "deemed",
]);

export const collegeStatusEnum = pgEnum("college_status", [
  "pending",
  "approved",
  "rejected",
]);

export const degreeLevelEnum = pgEnum("degree_level", [
  "undergraduate",
  "postgraduate",
  "diploma",
  "phd",
]);

// ─── Users ────────────────────────────────────────────────────────────
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified", { mode: "date", withTimezone: true }),
  passwordHash: text("password_hash"),
  image: text("image"),
  role: userRoleEnum("role").default("student").notNull(),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ─── Accounts (required by Auth.js Drizzle adapter) ───────────────────
export const accounts = pgTable(
  "accounts",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
);

// ─── Colleges ─────────────────────────────────────────────────────────
export const colleges = pgTable("colleges", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  country: text("country").default("India").notNull(),
  type: collegeTypeEnum("type").notNull(),
  establishedYear: integer("established_year").notNull(),
  affiliation: text("affiliation"),
  logoUrl: text("logo_url"),
  bannerUrl: text("banner_url"),
  description: text("description"),
  website: text("website"),
  feesMin: integer("fees_min"),
  feesMax: integer("fees_max"),
  ratingAvg: numeric("rating_avg", { precision: 2, scale: 1 }).default("0"),
  ratingCount: integer("rating_count").default(0),
  status: collegeStatusEnum("status").default("pending").notNull(),
  submittedBy: uuid("submitted_by").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ─── Courses ──────────────────────────────────────────────────────────
export const courses = pgTable("courses", {
  id: uuid("id").defaultRandom().primaryKey(),
  collegeId: uuid("college_id")
    .notNull()
    .references(() => colleges.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  degreeLevel: degreeLevelEnum("degree_level").notNull(),
  durationYears: integer("duration_years").notNull(),
  feesTotal: integer("fees_total"),
  seats: integer("seats"),
  eligibility: text("eligibility"),
});

// ─── Placements ───────────────────────────────────────────────────────
export const placements = pgTable("placements", {
  id: uuid("id").defaultRandom().primaryKey(),
  collegeId: uuid("college_id")
    .notNull()
    .references(() => colleges.id, { onDelete: "cascade" }),
  year: integer("year").notNull(),
  avgPackageLpa: numeric("avg_package_lpa", { precision: 5, scale: 2 }),
  highestPackageLpa: numeric("highest_package_lpa", { precision: 5, scale: 2 }),
  placementPercentage: numeric("placement_percentage", {
    precision: 5,
    scale: 2,
  }),
  topRecruiters: jsonb("top_recruiters").$type<string[]>(),
});

// ─── Reviews ──────────────────────────────────────────────────────────
export const reviews = pgTable("reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  collegeId: uuid("college_id")
    .notNull()
    .references(() => colleges.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  title: text("title").notNull(),
  content: text("content"),
  pros: text("pros"),
  cons: text("cons"),
  courseStudied: text("course_studied"),
  graduationYear: integer("graduation_year"),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ─── Saved Colleges ───────────────────────────────────────────────────
export const savedColleges = pgTable(
  "saved_colleges",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    collegeId: uuid("college_id")
      .notNull()
      .references(() => colleges.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { mode: "date", withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("saved_colleges_user_college_idx").on(
      table.userId,
      table.collegeId
    ),
  ]
);

// ─── Saved Comparisons ───────────────────────────────────────────────
export const savedComparisons = pgTable("saved_comparisons", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").default("Untitled comparison").notNull(),
  collegeIds: jsonb("college_ids").$type<string[]>().notNull(),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ─── Relations ────────────────────────────────────────────────────────
export const usersRelations = relations(users, ({ many }) => ({
  reviews: many(reviews),
  savedColleges: many(savedColleges),
  savedComparisons: many(savedComparisons),
  accounts: many(accounts),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

export const collegesRelations = relations(colleges, ({ many, one }) => ({
  courses: many(courses),
  placements: many(placements),
  reviews: many(reviews),
  submitter: one(users, {
    fields: [colleges.submittedBy],
    references: [users.id],
  }),
}));

export const coursesRelations = relations(courses, ({ one }) => ({
  college: one(colleges, {
    fields: [courses.collegeId],
    references: [colleges.id],
  }),
}));

export const placementsRelations = relations(placements, ({ one }) => ({
  college: one(colleges, {
    fields: [placements.collegeId],
    references: [colleges.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  college: one(colleges, {
    fields: [reviews.collegeId],
    references: [colleges.id],
  }),
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
}));

export const savedCollegesRelations = relations(savedColleges, ({ one }) => ({
  user: one(users, {
    fields: [savedColleges.userId],
    references: [users.id],
  }),
  college: one(colleges, {
    fields: [savedColleges.collegeId],
    references: [colleges.id],
  }),
}));

export const savedComparisonsRelations = relations(
  savedComparisons,
  ({ one }) => ({
    user: one(users, {
      fields: [savedComparisons.userId],
      references: [users.id],
    }),
  })
);
