CREATE TABLE public.candidates (
  contact_id text PRIMARY KEY,
  name text NOT NULL DEFAULT '(sem nome)',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  submitted_at timestamptz,
  answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  answers_hash text NOT NULL DEFAULT '',
  raw jsonb NOT NULL DEFAULT '{}'::jsonb,
  opp_id text,
  stage_id text,
  classification jsonb,
  classify_error text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.candidates TO service_role;
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.settings (
  key text PRIMARY KEY,
  value text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.settings TO service_role;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.login_attempts (
  ip text PRIMARY KEY,
  n integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.login_attempts TO service_role;
ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;