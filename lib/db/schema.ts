import {
  boolean,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export interface TopCandidateRow {
  disease: string;
  confidence: number;
}

export const predictions = pgTable("predictions", {
  id: uuid("id").defaultRandom().primaryKey(),
  imageName: text("image_name").notNull(),
  prediction: text("prediction").notNull(),
  confidence: real("confidence").notNull(),
  topCandidates: jsonb("top_candidates").$type<TopCandidateRow[]>().notNull(),
  observations: text("observations").notNull(),
  isLeafDetected: boolean("is_leaf_detected").notNull().default(true),
  provider: text("provider").notNull(),
  modelId: text("model_id").notNull(),
  imageThumbnail: text("image_thumbnail").notNull(),
  fileSizeBytes: integer("file_size_bytes").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
