-- ============================================================
-- HackFlow — demo events
-- Run after schema.sql. Dates are relative to when you run it.
-- ============================================================

insert into public.events (
  title, slug, tagline, description, theme, mode, location,
  start_date, end_date, registration_deadline,
  min_team_size, max_team_size, prize_pool, capacity, status
)
values
(
  'AI Agents Sprint',
  'ai-agents-sprint',
  'Build autonomous agents that actually ship.',
  E'A 48-hour sprint for builders who want to move beyond chatbots. Design, prototype and demo an AI agent that solves a real workflow problem.\n\nExpect workshops on tool calling, evaluation and safe deployment, plus mentor office hours and a live demo day. Bring a laptop, curiosity and a teammate or two.',
  'AI & Agents', 'online', 'Online · Global',
  now() + interval '14 days', now() + interval '16 days', now() + interval '10 days',
  2, 4, '$10,000', 300, 'published'
),
(
  'FinTech Forward Hack',
  'fintech-forward-hack',
  'Reimagine money for the next billion users.',
  E'Join product thinkers, engineers and designers to build better banking, investing and financial inclusion experiences.\n\nYou will get access to API sandboxes, a mentor lounge and a pitch clinic. Teams present to a panel of fintech founders and investors on day three.',
  'FinTech', 'offline', 'Mumbai, India',
  now() + interval '21 days', now() + interval '23 days', now() + interval '17 days',
  2, 5, '₹5,00,000', 200, 'published'
),
(
  'GreenGrid Climate Hack',
  'greengrid-climate-hack',
  'Ship technology for a cleaner, smarter grid.',
  E'A hybrid hackathon for climate tech builders working on energy efficiency, carbon tracking, sustainable mobility and resilient cities.\n\nTeams can join in person at the Bengaluru hub or remotely. The best prototypes get a fast-track conversation with climate-focused funds.',
  'Climate Tech', 'hybrid', 'Bengaluru + Remote',
  now() + interval '30 days', now() + interval '32 days', now() + interval '25 days',
  1, 4, '$7,500', 250, 'published'
),
(
  'HealthTech Build Week',
  'healthtech-build-week',
  'Turn a week into a healthier future.',
  E'A week-long build sprint focused on accessible care, clinical workflows and patient-facing tools. Start with a problem, talk to mentors, and end with a working prototype.\n\nThis event is beginner-friendly. We run daily stand-ups, design reviews and a final showcase streamed to the community.',
  'HealthTech', 'online', 'Online · Global',
  now() + interval '38 days', now() + interval '45 days', now() + interval '32 days',
  2, 4, '$8,000', 400, 'published'
),
(
  'Open Source Cloud Jam',
  'open-source-cloud-jam',
  'Contribute, ship and grow the open cloud.',
  E'A two-day jam for developers who love open source. Pick a real issue from partner projects, pair with maintainers and ship a meaningful contribution.\n\nWhether it is developer tooling, observability or infrastructure-as-code, there is a maintainer ready to help you land your first pull request.',
  'Cloud & Open Source', 'hybrid', 'Berlin + Remote',
  now() + interval '50 days', now() + interval '52 days', now() + interval '44 days',
  1, 3, '$5,000', 180, 'published'
),
(
  'CyberShield Capture the Flag',
  'cybershield-ctf',
  'Defend. Exploit. Learn. Repeat.',
  E'A hands-on security challenge for students and early-career defenders. Solve web, crypto, forensics and cloud security challenges in teams, then join a live incident-response simulation.\n\nNo prior CTF experience required — there are warm-up tracks and a beginner briefing on day one.',
  'Cybersecurity', 'offline', 'New Delhi, India',
  now() + interval '60 days', now() + interval '61 days', now() + interval '54 days',
  2, 4, '₹3,00,000', 150, 'published'
)
on conflict (slug) do update set
  title = excluded.title,
  tagline = excluded.tagline,
  description = excluded.description,
  theme = excluded.theme,
  mode = excluded.mode,
  location = excluded.location,
  start_date = excluded.start_date,
  end_date = excluded.end_date,
  registration_deadline = excluded.registration_deadline,
  min_team_size = excluded.min_team_size,
  max_team_size = excluded.max_team_size,
  prize_pool = excluded.prize_pool,
  capacity = excluded.capacity,
  status = excluded.status,
  updated_at = now();