CREATE TABLE owners (
  id TEXT PRIMARY KEY,
  recovery_hash TEXT NOT NULL UNIQUE
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
  expires_at BIGINT NOT NULL
);

CREATE TABLE weddings (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
  couple TEXT NOT NULL,
  style TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  events TEXT NOT NULL DEFAULT '[]',
  wedding_at TEXT NOT NULL DEFAULT '',
  album_enabled INTEGER NOT NULL DEFAULT 0,
  photo_count INTEGER NOT NULL DEFAULT 0 CHECK (photo_count BETWEEN 0 AND 40),
  sort_order BIGINT GENERATED ALWAYS AS IDENTITY
);
CREATE INDEX weddings_owner ON weddings(owner_id);

CREATE TABLE invitations (
  token TEXT PRIMARY KEY,
  wedding_id TEXT NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  household TEXT NOT NULL,
  max_guests INTEGER NOT NULL,
  visible_events TEXT NOT NULL,
  response TEXT,
  attending INTEGER,
  responded_at TEXT,
  event_counts TEXT NOT NULL DEFAULT '{}',
  guest_note TEXT NOT NULL DEFAULT '',
  sort_order BIGINT GENERATED ALWAYS AS IDENTITY
);
CREATE INDEX invitations_wedding ON invitations(wedding_id);

CREATE TABLE wedding_photos (
  id TEXT PRIMARY KEY,
  wedding_id TEXT NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  content BYTEA NOT NULL,
  sort_order BIGINT GENERATED ALWAYS AS IDENTITY
);
CREATE INDEX photos_wedding ON wedding_photos(wedding_id);
