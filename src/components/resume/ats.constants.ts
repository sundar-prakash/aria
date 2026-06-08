export const SECTION_MAX_SCORES = {
  contact: 10,
  summary: 10,
  keywords: 25,
  experience: 20,
  education: 10,
  skills: 15,
  formatting: 10,
} as const

export const SECTION_DISPLAY_NAMES: Record<string, string> = {
  contact: 'Contact Info',
  summary: 'Summary',
  keywords: 'Keywords',
  experience: 'Work Experience',
  education: 'Education',
  skills: 'Skills Relevance',
  formatting: 'Formatting',
}
