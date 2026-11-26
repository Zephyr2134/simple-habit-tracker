CREATE TABLE IF NOT EXISTS questboard_profiles (
  user_id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS questboard_quests (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id text NOT NULL,
  objective text NOT NULL CHECK (char_length(objective) BETWEEN 1 AND 200),
  period text NOT NULL CHECK (period IN ('daily', 'weekly')),
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS questboard_quests_user_created_idx
  ON questboard_quests (user_id, created_at, id);
