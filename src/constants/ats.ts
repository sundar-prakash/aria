/** ATS scoring weights and keyword configuration — single source of truth */

/** Section weight breakdown (total = 100) */
export const ATS_SECTION_WEIGHTS = {
  contact: 10,
  summary: 10,
  keywords: 25,
  experience: 20,
  education: 10,
  skills: 15,
  formatting: 10,
} as const

/** Verdict thresholds */
export const ATS_VERDICT_THRESHOLDS = {
  excellent: 85,
  good: 65,
  needs_work: 40,
  // Below 40 = poor
} as const

/** Common ATS-friendly keywords by role category */
export const ATS_ROLE_KEYWORDS: Record<string, readonly string[]> = {
  frontend: [
    'React', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Next.js', 'Redux',
    'REST API', 'GraphQL', 'Webpack', 'Vite', 'Testing', 'Git', 'CI/CD',
    'Performance', 'Accessibility', 'Responsive Design', 'Figma',
  ],
  backend: [
    'Node.js', 'Python', 'Java', 'Go', 'REST API', 'GraphQL', 'SQL',
    'PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'Kubernetes', 'AWS',
    'Microservices', 'CI/CD', 'Testing', 'Git', 'Security',
  ],
  fullstack: [
    'React', 'Node.js', 'TypeScript', 'PostgreSQL', 'REST API', 'GraphQL',
    'Docker', 'AWS', 'CI/CD', 'Testing', 'Git', 'Agile', 'System Design',
  ],
  data: [
    'Python', 'SQL', 'Machine Learning', 'TensorFlow', 'PyTorch', 'Pandas',
    'Data Pipeline', 'ETL', 'AWS', 'Statistics', 'Visualization', 'A/B Testing',
  ],
  devops: [
    'Docker', 'Kubernetes', 'Terraform', 'AWS', 'GCP', 'Azure', 'CI/CD',
    'Jenkins', 'GitHub Actions', 'Monitoring', 'Linux', 'Networking',
  ],
} as const

/** Formatting best practice checks */
export const ATS_FORMATTING_CHECKS = [
  'Uses reverse-chronological order',
  'Has clear section headings',
  'Avoids tables and columns',
  'Uses standard fonts',
  'Includes contact info at top',
  'PDF format (not image-based)',
  'Under 2 pages',
] as const
