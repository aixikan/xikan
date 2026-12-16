-- 001_init.sql · 喜看英语 v0.1.0 初始 schema
-- 约定：布尔 INTEGER 0/1；JSON 文本列加 json_valid 校验；时间 ISO-8601 UTC 文本。

-- 账号
CREATE TABLE users (
  id            TEXT PRIMARY KEY,
  nickname      TEXT NOT NULL,
  avatar_url    TEXT,
  is_guest      INTEGER NOT NULL DEFAULT 1,
  local_id      TEXT,
  level         TEXT NOT NULL DEFAULT 'beginner',
  goal          TEXT NOT NULL DEFAULT 'career',
  accent        TEXT NOT NULL DEFAULT 'us',
  membership    TEXT NOT NULL DEFAULT 'free',
  streak_days   INTEGER NOT NULL DEFAULT 0,
  last_active_at TEXT NOT NULL,
  deleted_at    TEXT,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  CHECK (level IN ('beginner','intermediate','advanced')),
  CHECK (goal IN ('exam','career','interest')),
  CHECK (accent IN ('uk','us')),
  CHECK (membership IN ('free','trial','pro','expired'))
);
CREATE UNIQUE INDEX ux_users_local_id ON users(local_id) WHERE local_id IS NOT NULL;

CREATE TABLE user_settings (
  user_id        TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  accent         TEXT NOT NULL DEFAULT 'us',
  default_speed  REAL NOT NULL DEFAULT 1.0,
  remind_enabled INTEGER NOT NULL DEFAULT 1,
  remind_at      TEXT NOT NULL DEFAULT '20:00',
  auto_play      INTEGER NOT NULL DEFAULT 1,
  subtitle_cn    INTEGER NOT NULL DEFAULT 1,
  minor_mode     INTEGER NOT NULL DEFAULT 0,
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL,
  CHECK (default_speed IN (0.6, 0.8, 1.0, 1.2))
);

-- 内容
CREATE TABLE wordbooks (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  level       TEXT NOT NULL,
  word_count  INTEGER NOT NULL DEFAULT 0,
  cover_url   TEXT,
  source      TEXT NOT NULL DEFAULT 'official',
  is_official INTEGER NOT NULL DEFAULT 1,
  pack_version INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  CHECK (source IN ('official','purchased','user'))
);

CREATE TABLE words (
  id             TEXT PRIMARY KEY,
  book_id        TEXT NOT NULL REFERENCES wordbooks(id) ON DELETE CASCADE,
  spelling       TEXT NOT NULL,
  phonetic_uk    TEXT,
  phonetic_us    TEXT,
  audio_uk_url   TEXT,
  audio_us_url   TEXT,
  senses_json    TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(senses_json)),
  collocations_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(collocations_json)),
  root_hint      TEXT,
  tags_json      TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(tags_json)),
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL
);
CREATE INDEX ix_words_book ON words(book_id, spelling);

CREATE TABLE lessons (
  id             TEXT PRIMARY KEY,
  book_id        TEXT REFERENCES wordbooks(id),
  title          TEXT NOT NULL,
  level          TEXT NOT NULL,
  topic          TEXT,
  accent         TEXT NOT NULL DEFAULT 'us',
  sentence_count INTEGER NOT NULL DEFAULT 0,
  duration_sec   INTEGER NOT NULL DEFAULT 0,
  cover_url      TEXT,
  tags_json      TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(tags_json)),
  is_free        INTEGER NOT NULL DEFAULT 1,
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL,
  CHECK (level IN ('starter','intermediate','advanced'))
);
CREATE INDEX ix_lessons_level ON lessons(level, topic);

CREATE TABLE sentences (
  id          TEXT PRIMARY KEY,
  lesson_id   TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  order_no    INTEGER NOT NULL,
  text_en     TEXT NOT NULL,
  text_cn     TEXT,
  audio_url   TEXT,
  duration_ms INTEGER NOT NULL DEFAULT 0,
  hints_json  TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(hints_json)),
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  CHECK (duration_ms BETWEEN 0 AND 12000)
);
CREATE UNIQUE INDEX ux_sentences_order ON sentences(lesson_id, order_no);

CREATE TABLE speaking_scenarios (
  id             TEXT PRIMARY KEY,
  title          TEXT NOT NULL,
  role           TEXT NOT NULL,
  level          TEXT NOT NULL,
  goal           TEXT NOT NULL,
  est_minutes    INTEGER NOT NULL DEFAULT 4,
  cover_url      TEXT,
  key_phrases_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(key_phrases_json)),
  is_free        INTEGER NOT NULL DEFAULT 1,
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL,
  CHECK (level IN ('starter','intermediate','free'))
);

-- 学习进度
CREATE TABLE study_plans (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  word_book_id TEXT NOT NULL REFERENCES wordbooks(id),
  goal         TEXT NOT NULL,
  level        TEXT NOT NULL,
  daily_new    INTEGER NOT NULL,
  daily_review INTEGER NOT NULL DEFAULT 60,
  accent       TEXT NOT NULL,
  remind_at    TEXT NOT NULL DEFAULT '20:00',
  queue_order  TEXT NOT NULL DEFAULT 'review_first',
  start_date   TEXT NOT NULL,
  is_active    INTEGER NOT NULL DEFAULT 1,
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL,
  CHECK (daily_new IN (20,40,60)),
  CHECK (queue_order IN ('review_first','new_first'))
);
CREATE UNIQUE INDEX ux_plans_active ON study_plans(user_id) WHERE is_active = 1;

CREATE TABLE word_progress (
  user_id          TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  word_id          TEXT NOT NULL REFERENCES words(id) ON DELETE CASCADE,
  status           TEXT NOT NULL DEFAULT 'new',
  familiarity      INTEGER NOT NULL DEFAULT 0,
  review_count     INTEGER NOT NULL DEFAULT 0,
  wrong_count      INTEGER NOT NULL DEFAULT 0,
  known_streak     INTEGER NOT NULL DEFAULT 0,
  last_result      TEXT,
  next_review_at   TEXT NOT NULL,
  last_reviewed_at TEXT,
  created_at       TEXT NOT NULL,
  updated_at       TEXT NOT NULL,
  PRIMARY KEY (user_id, word_id),
  CHECK (status IN ('new','learning','reviewing','mastered')),
  CHECK (familiarity BETWEEN 0 AND 5),
  CHECK (last_result IS NULL OR last_result IN ('known','vague','unknown'))
);
CREATE INDEX ix_wp_due ON word_progress(user_id, next_review_at);
CREATE INDEX ix_wp_status ON word_progress(user_id, status);

CREATE TABLE notebook_items (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  word_id     TEXT NOT NULL REFERENCES words(id) ON DELETE CASCADE,
  type        TEXT NOT NULL DEFAULT 'new',
  wrong_count INTEGER NOT NULL DEFAULT 0,
  added_at    TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  CHECK (type IN ('new','wrong'))
);
CREATE UNIQUE INDEX ux_notebook ON notebook_items(user_id, word_id);

CREATE TABLE daily_tasks (
  user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date            TEXT NOT NULL,
  new_target      INTEGER NOT NULL DEFAULT 0,
  new_done        INTEGER NOT NULL DEFAULT 0,
  review_target   INTEGER NOT NULL DEFAULT 0,
  review_done     INTEGER NOT NULL DEFAULT 0,
  shadow_target   INTEGER NOT NULL DEFAULT 0,
  shadow_done     INTEGER NOT NULL DEFAULT 0,
  speaking_target INTEGER NOT NULL DEFAULT 0,
  speaking_done   INTEGER NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'pending',
  minutes         INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL,
  PRIMARY KEY (user_id, date),
  CHECK (status IN ('pending','in_progress','completed','partial'))
);

CREATE TABLE study_sessions (
  id            TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type          TEXT NOT NULL,
  new_count     INTEGER NOT NULL DEFAULT 0,
  review_count  INTEGER NOT NULL DEFAULT 0,
  accuracy      REAL,
  duration_ms   INTEGER NOT NULL DEFAULT 0,
  started_at    TEXT NOT NULL,
  ended_at      TEXT,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  CHECK (type IN ('new','review','notebook','mixed'))
);

CREATE TABLE lesson_progress (
  user_id          TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id        TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  listened_count   INTEGER NOT NULL DEFAULT 0,
  read_count       INTEGER NOT NULL DEFAULT 0,
  last_sentence_id TEXT,
  created_at       TEXT NOT NULL,
  updated_at       TEXT NOT NULL,
  PRIMARY KEY (user_id, lesson_id)
);

-- 跟读
CREATE TABLE shadow_records (
  id              TEXT PRIMARY KEY,
  user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sentence_id     TEXT NOT NULL REFERENCES sentences(id),
  audio_key       TEXT,
  duration_ms     INTEGER NOT NULL,
  score_total     INTEGER,
  accuracy        INTEGER,
  fluency         INTEGER,
  completeness    INTEGER,
  prosody         INTEGER,
  level           TEXT,
  word_scores_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(word_scores_json)),
  suggestions_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(suggestions_json)),
  status          TEXT NOT NULL DEFAULT 'pending',
  retryable       INTEGER NOT NULL DEFAULT 1,
  error_code      INTEGER,
  retry_of        TEXT REFERENCES shadow_records(id),
  scored_at       TEXT,
  expires_at      TEXT NOT NULL,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL,
  CHECK (status IN ('pending','scoring','scored','failed')),
  CHECK (level IS NULL OR level IN ('excellent','good','keep_going')),
  CHECK (duration_ms BETWEEN 1000 AND 20000)
);
CREATE INDEX ix_sr_user_time ON shadow_records(user_id, created_at);
CREATE INDEX ix_sr_sentence ON shadow_records(user_id, sentence_id, created_at);
CREATE INDEX ix_sr_status ON shadow_records(status, created_at);

-- 口语
CREATE TABLE speaking_sessions (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scenario_id  TEXT NOT NULL REFERENCES speaking_scenarios(id),
  status       TEXT NOT NULL DEFAULT 'not_started',
  turn_count   INTEGER NOT NULL DEFAULT 0,
  hint_count   INTEGER NOT NULL DEFAULT 0,
  started_at   TEXT,
  ended_at     TEXT,
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL,
  CHECK (status IN ('not_started','in_progress','finishing','reporting','finished','interrupted'))
);
CREATE INDEX ix_ss_user ON speaking_sessions(user_id, created_at);

CREATE TABLE turns (
  id          TEXT PRIMARY KEY,
  session_id  TEXT NOT NULL REFERENCES speaking_sessions(id) ON DELETE CASCADE,
  role        TEXT NOT NULL,
  text        TEXT NOT NULL,
  audio_key   TEXT,
  feedback_json TEXT CHECK (feedback_json IS NULL OR json_valid(feedback_json)),
  hint_level  INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  CHECK (role IN ('ai','user'))
);
CREATE INDEX ix_turns_session ON turns(session_id, created_at);

CREATE TABLE speaking_reports (
  session_id    TEXT PRIMARY KEY REFERENCES speaking_sessions(id) ON DELETE CASCADE,
  total         INTEGER,
  goals_json    TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(goals_json)),
  highlights_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(highlights_json)),
  issues_json   TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(issues_json)),
  recommend_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(recommend_json)),
  status        TEXT NOT NULL DEFAULT 'reporting',
  retryable     INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  CHECK (status IN ('reporting','ready','failed'))
);

-- 额度与基础设施
CREATE TABLE quotas (
  user_id           TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date              TEXT NOT NULL,
  new_words_left    INTEGER NOT NULL,
  shadow_left       INTEGER NOT NULL,
  speaking_left     INTEGER NOT NULL,
  speaking_turns_left INTEGER NOT NULL DEFAULT 0,
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL,
  PRIMARY KEY (user_id, date)
);

CREATE TABLE jobs (
  id          TEXT PRIMARY KEY,
  type        TEXT NOT NULL,
  payload_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(payload_json)),
  status      TEXT NOT NULL DEFAULT 'queued',
  attempts    INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  run_at      TEXT NOT NULL,
  locked_at   TEXT,
  last_error  TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  CHECK (status IN ('queued','running','done','failed'))
);
CREATE INDEX ix_jobs_pick ON jobs(status, run_at);

CREATE TABLE idempotency_keys (
  user_id     TEXT NOT NULL,
  key         TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  response_json TEXT,
  status_code INTEGER,
  created_at  TEXT NOT NULL,
  PRIMARY KEY (user_id, key)
);

CREATE TABLE events (
  id         TEXT PRIMARY KEY,
  user_id    TEXT,
  name       TEXT NOT NULL,
  props_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(props_json)),
  session_id TEXT,
  client_ts  TEXT,
  is_unknown INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX ix_events_name_time ON events(name, created_at);
CREATE INDEX ix_events_user_time ON events(user_id, created_at);
