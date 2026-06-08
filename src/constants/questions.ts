export interface BankQuestion {
  id: string
  text: string
  category: 'frontend' | 'backend' | 'fullstack' | 'system-design' | 'behavioral'
  difficulty: 'junior' | 'mid' | 'senior'
}

export const QUESTION_BANK: BankQuestion[] = [
  // Front-End
  {
    id: 'fe-1',
    text: 'What are the main differences between Server Components and Client Components in React/Next.js?',
    category: 'frontend',
    difficulty: 'mid',
  },
  {
    id: 'fe-2',
    text: 'How does the browser event loop work, and how do microtasks differ from macrotasks?',
    category: 'frontend',
    difficulty: 'senior',
  },
  {
    id: 'fe-3',
    text: 'Explain CSS specificity and how the cascade determines which styles are applied to an element.',
    category: 'frontend',
    difficulty: 'junior',
  },
  
  // Back-End
  {
    id: 'be-1',
    text: 'How would you handle race conditions or concurrency issues when writing to a database in a high-traffic app?',
    category: 'backend',
    difficulty: 'senior',
  },
  {
    id: 'be-2',
    text: 'What is the purpose of connection pooling in database drivers, and how do you size a connection pool?',
    category: 'backend',
    difficulty: 'mid',
  },
  {
    id: 'be-3',
    text: 'Explain the difference between SQL and NoSQL databases. When would you choose one over the other?',
    category: 'backend',
    difficulty: 'junior',
  },

  // System Design
  {
    id: 'sd-1',
    text: 'Design a distributed rate limiter that can handle millions of requests per minute across a cluster of servers.',
    category: 'system-design',
    difficulty: 'senior',
  },
  {
    id: 'sd-2',
    text: 'How would you design a real-time notifications service for a social media platform?',
    category: 'system-design',
    difficulty: 'mid',
  },

  // Behavioral
  {
    id: 'bh-1',
    text: 'Tell me about a time you had a technical disagreement with a peer or supervisor. How did you resolve it?',
    category: 'behavioral',
    difficulty: 'mid',
  },
  {
    id: 'bh-2',
    text: 'Describe a project that you worked on that failed. What went wrong, and what did you learn from it?',
    category: 'behavioral',
    difficulty: 'senior',
  },
  {
    id: 'bh-3',
    text: 'Why do you want to join our company, and what do you hope to get out of this role?',
    category: 'behavioral',
    difficulty: 'junior',
  },
]
