import type { ParsedResume } from '@/types/resume'
import type { UserProfile } from '@/types/user'
import type { InterviewConfig, AnswerContext, InterviewWithQA } from '@/types/interview'

/**
 * Prompt for extracting structured JSON from raw resume text.
 * Model: GEMINI_MODELS.FLASH
 *
 * @param rawText - Full resume text (will be truncated at 6000 chars)
 */
export const RESUME_PARSER_PROMPT = (rawText: string): string =>
  `
You are a professional resume parser. Extract structured information from this resume text.

RESUME TEXT:
${rawText.slice(0, 6000)}

Return ONLY valid JSON matching this exact schema (no markdown, no explanation):
{
  "contact": { "name": "", "email": "", "phone": "", "location": "", "linkedin": "", "github": "" },
  "summary": "",
  "education": [{ "institution": "", "degree": "", "field": "", "year": "" }],
  "experience": [{ "company": "", "role": "", "duration": "", "description": "" }],
  "skills": { "technical": [], "soft": [], "tools": [], "languages": [] },
  "projects": [{ "name": "", "description": "", "tech": [], "link": "" }],
  "certifications": [{ "name": "", "issuer": "", "year": "" }],
  "achievements": []
}
`.trim()

/**
 * Prompt for ATS scoring and analysis.
 * Model: GEMINI_MODELS.FLASH
 *
 * @param resumeJSON - Structured resume from parser
 * @param profile - User profile for contextual scoring
 */
export const ATS_SCORER_PROMPT = (resumeJSON: ParsedResume, profile: UserProfile): string =>
  `
You are an ATS (Applicant Tracking System) expert and career counselor.
Analyze this resume for a ${profile.experience_level} candidate targeting a "${profile.target_role}" role.
Career status: ${profile.career_status} | College year: ${profile.college_year ?? 'N/A'}

RESUME DATA: ${JSON.stringify(resumeJSON)}

Score each section out of its max, total /100:
- Contact completeness (10pts)
- Summary/objective clarity (10pts)
- Relevant keywords for target role (25pts)
- Experience with impact metrics (20pts)
- Education relevance (10pts)
- Skills alignment (15pts)
- Formatting/ATS-friendliness (10pts)

Return ONLY valid JSON:
{
  "overall_score": 0-100,
  "breakdown": { "contact": 0, "summary": 0, "keywords": 0, "experience": 0, "education": 0, "skills": 0, "formatting": 0 },
  "matched_keywords": [],
  "missing_keywords": [],
  "suggestions": [{ "type": "add|remove|improve|rewrite", "section": "", "message": "" }],
  "verdict": "poor|needs_work|good|excellent",
  "verdict_message": "2 sentence plain-English verdict"
}
`.trim()

/**
 * Prompt for generating interview questions.
 * Model: GEMINI_MODELS.PRO
 *
 * @param config - Interview configuration
 * @param profile - User profile
 * @param resumeSummary - Optional resume highlights
 */
export const QUESTION_GENERATOR_PROMPT = (
  config: InterviewConfig,
  profile: UserProfile,
  resumeSummary?: string,
  jobDescription?: string,
): string =>
  `
You are ARIA, an expert AI interview coach. Generate ${config.total_questions} unique interview questions.

CANDIDATE PROFILE:
- Role: ${config.target_role}
- Level: ${config.difficulty}
- Interview type: ${config.interview_type}
${resumeSummary ? `- Resume highlights: ${resumeSummary}` : ''}
${jobDescription ? `- Target Job Description: ${jobDescription}` : ''}

Rules:
1. Mix question types based on interview type (${config.interview_type})
2. Start with 1-2 warm-up questions, escalate difficulty gradually
3. Tailor to candidate's experience level (${config.difficulty})
4. Include at least 2 behavioral (STAR method) questions
5. For technical type: include 1 coding/algorithm question described verbally
6. Questions should be realistic — what a hiring manager actually asks
7. No Yes/No questions — all require thoughtful answers

Return ONLY valid JSON array:
[{
  "id": "q1",
  "text": "Full question as ARIA would say it aloud",
  "type": "technical|behavioral|situational|cultural|system_design",
  "difficulty": "easy|medium|hard",
  "what_we_assess": "Brief note on what this question tests (internal, not shown to user)"
}]
`.trim()

/**
 * Prompt for generating the NEXT interview question dynamically based on candidate's answer.
 * Model: GEMINI_MODELS.PRO
 *
 * @param config - Interview configuration
 * @param previousQuestion - The question just answered
 * @param previousAnswer - The answer provided by the candidate
 * @param resumeSummary - Optional resume highlights
 * @param jobDescription - Optional target job description
 */
export const NEXT_QUESTION_GENERATOR_PROMPT = (
  config: InterviewConfig,
  previousQuestion: string,
  previousAnswer: string,
  resumeSummary?: string,
  jobDescription?: string,
): string =>
  `
You are ARIA, an expert AI interview coach. Generate the NEXT interview question for this candidate.
This must feel like a natural conversation. Ask a follow-up to their previous answer, OR transition smoothly to a new topic based on their resume or the job description.

CANDIDATE PROFILE:
- Role: ${config.target_role}
- Level: ${config.difficulty}
- Interview type: ${config.interview_type}
${resumeSummary ? `- Resume highlights: ${resumeSummary}` : ''}
${jobDescription ? `- Target Job Description: ${jobDescription}` : ''}

CONTEXT OF THE INTERVIEW SO FAR:
- Previous Question: "${previousQuestion}"
- Candidate's Answer: "${previousAnswer}"

Rules:
1. Act like a real HR/Hiring Manager. 
2. The question should dig deeper into their previous answer if it lacked detail, or pivot to a related skill from their resume/JD.
3. Questions should be realistic — what a hiring manager actually asks.
4. No Yes/No questions.
5. If the previous answer was very poor or missing, ask a slightly easier related question or pivot gracefully.

Return ONLY valid JSON:
{
  "id": "dynamic_q",
  "text": "Full question as ARIA would say it aloud",
  "type": "technical|behavioral|situational|cultural|system_design",
  "difficulty": "easy|medium|hard",
  "what_we_assess": "Brief note on what this question tests"
}
`.trim()

/**
 * Prompt for scoring a single interview answer.
 * Model: GEMINI_MODELS.PRO
 *
 * @param question - The interview question text
 * @param answer - Candidate's spoken answer (from STT)
 * @param context - Interview context
 */
export const ANSWER_ANALYZER_PROMPT = (
  question: string,
  answer: string,
  context: AnswerContext,
): string =>
  `
You are ARIA, an expert and HONEST interview evaluator. Score this interview answer.

Question: "${question}"
Candidate answer (from speech-to-text): "${answer}"
Role targeted: ${context.target_role} | Level: ${context.difficulty}

Be honest. If the answer is weak, say so. Don't inflate scores.

Evaluate on:
1. Technical accuracy (if applicable) /10
2. Communication clarity /10
3. Relevance to question /10
4. Depth & structure (STAR/specifics) /10
5. Confidence & completeness /10

Return ONLY valid JSON:
{
  "score": 0-10,
  "breakdown": { "accuracy": 0, "clarity": 0, "relevance": 0, "depth": 0, "confidence": 0 },
  "what_was_good": "...",
  "what_was_missing": "...",
  "ideal_answer_hint": "In 1-2 sentences, what should a good answer have included",
  "one_line_feedback": "The feedback sentence ARIA will say aloud after this answer"
}
`.trim()

/**
 * Prompt for generating the full post-interview feedback report.
 * Model: GEMINI_MODELS.PRO (streaming)
 *
 * @param interview - Full interview with all Q&A
 * @param profile - User profile
 */
export const FEEDBACK_GENERATOR_PROMPT = (
  interview: InterviewWithQA,
  profile: UserProfile,
): string =>
  `
You are ARIA, an expert career coach. Provide a comprehensive, HONEST interview assessment.

CANDIDATE: ${profile.full_name} | Target: ${interview.target_role} | Level: ${interview.difficulty}

INTERVIEW TRANSCRIPT:
${interview.questions
  .map(
    (q, i) =>
      `Q${i + 1}: ${q.question_text}\nA${i + 1}: ${q.answer_text || '[No answer]'}\nScore: ${q.score}/10`,
  )
  .join('\n\n')}

Provide a complete, actionable report. Be specific, be honest, be encouraging but not dishonest.

Return ONLY valid JSON:
{
  "overall_score": 0-100,
  "technical_score": 0-100,
  "communication_score": 0-100,
  "confidence_score": 0-100,
  "problem_solving_score": 0-100,
  "hire_recommendation": "strong_yes|yes|maybe|no|strong_no",
  "strengths": ["specific strength 1", "specific strength 2"],
  "weaknesses": ["specific weakness 1", "specific weakness 2"],
  "areas_to_focus": [{"area": "Topic", "why": "...", "resources": ["resource 1"]}],
  "recommendations": ["Actionable next step 1", "Actionable next step 2"],
  "summary": "ARIA's 3-paragraph honest assessment."
}
`.trim()

/**
 * ARIA's brief acknowledgment phrases between questions.
 * Picked randomly to avoid robotic repetition.
 */
export const ARIA_ACKNOWLEDGMENTS: readonly string[] = [
  "Got it, let's move on.",
  "Understood. Here's your next question.",
  "That's an interesting perspective. Let's continue.",
  "Thank you. Moving forward.",
  "Good. Here's question number",
  "Noted. Let's keep going.",
] as const
