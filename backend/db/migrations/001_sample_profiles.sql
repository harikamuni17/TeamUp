INSERT INTO profiles (id, name, bio, skills, tech_stack, location)
VALUES
  (
    '00000000-0000-4000-8000-000000000001',
    'Asha Rao',
    'Frontend developer looking for teammates to build a climate app.',
    ARRAY['React', 'TypeScript'],
    ARRAY['Vite', 'Tailwind CSS'],
    'Hyderabad'
  ),
  (
    '00000000-0000-4000-8000-000000000002',
    'Dev Patel',
    'Backend developer interested in civic tech projects.',
    ARRAY['Node.js', 'SQL'],
    ARRAY['Express', 'PostgreSQL'],
    'Pune'
  )
ON CONFLICT (id) DO NOTHING;