CREATE TABLE IF NOT EXISTS contact_attachment_upload_sessions (
  session_id uuid PRIMARY KEY,
  ip_hash char(64) NOT NULL,
  file_count integer NOT NULL CHECK (file_count BETWEEN 1 AND 5),
  total_bytes integer NOT NULL CHECK (total_bytes BETWEEN 1 AND 10485760),
  expires_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS contact_attachment_upload_sessions_expiry_idx
  ON contact_attachment_upload_sessions (expires_at);
