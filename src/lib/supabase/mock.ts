


const globalObj = globalThis as any

const defaultProfile = {
  id: 'test-user-id',
  full_name: 'Test User',
  email: 'test@example.com',
  is_onboarded: false,
  onboarding_step: 0,
  target_role: null,
  career_status: null,
  experience_level: null,
  skills: [],
  gemini_api_key: null,
  tier: 'free',
}

export function resetMockDb() {
  globalObj._mockDb = {
    profile: { ...defaultProfile },
    resumes: [],
    interviews: [],
    interview_questions: [],
    anti_cheat_events: [],
    interview_feedback: [],
    candidate_shares: [],
    storage: {},
  }
}

// Ensure database state is initialized
if (!globalObj._mockDb) {
  resetMockDb()
}

/**
 * Creates a mock Supabase client that mimics the real Supabase JS client.
 * Uses a global state store to preserve mock changes across requests.
 *
 * @param isLoggedIn - Simulated login status
 */
export function createMockSupabaseClient(isLoggedIn: boolean, isOnboarded = false) {
  const db = globalObj._mockDb
  if (isLoggedIn) {
    if (isOnboarded) {
      db.profile.is_onboarded = true
      db.profile.onboarding_step = 3
      if (!db.profile.target_role) db.profile.target_role = 'Software Engineer'
      if (!db.profile.skills || db.profile.skills.length === 0) db.profile.skills = ['React', 'Node.js', 'Playwright']
      if (!db.profile.gemini_api_key) db.profile.gemini_api_key = 'encrypted_key'
    }
  }

  return {
    storage: {
      from: (bucket: string) => ({
        upload: async (path: string, buffer: any, _options?: any) => {
          if (!db.storage) db.storage = {}
          db.storage[`${bucket}/${path}`] = buffer
          return { data: { path }, error: null }
        },
        download: async (path: string) => {
          if (!db.storage) db.storage = {}
          const item = db.storage[`${bucket}/${path}`]
          if (item) {
            const blob = new Blob([item])
            return { data: blob, error: null }
          }
          // Return a dummy PDF blob that starts with %PDF magic bytes
          const mockPdfBuffer = Buffer.concat([
            Buffer.from([0x25, 0x50, 0x44, 0x46]), // %PDF
            Buffer.from('\nDummy PDF content for mock storage'),
          ])
          const blob = new Blob([mockPdfBuffer], { type: 'application/pdf' })
          return { data: blob, error: null }
        },
        list: async (path: string) => {
          if (!db.storage) db.storage = {}
          const prefix = `${bucket}/${path ? path + '/' : ''}`
          const files = Object.keys(db.storage)
            .filter((key) => key.startsWith(prefix))
            .map((key) => {
              const filename = key.substring(prefix.length)
              return { name: filename }
            })
          return { data: files, error: null }
        },
        remove: async (paths: string[]) => {
          if (!db.storage) db.storage = {}
          paths.forEach((p) => {
            delete db.storage[`${bucket}/${p}`]
          })
          return { data: [], error: null }
        },
        createSignedUrl: async (path: string, _expiresIn: number) => {
          return {
            data: { signedUrl: `http://localhost/mock-signed-url/${bucket}/${path}` },
            error: null,
          }
        },
      }),
    },
    auth: {
      getUser: async () => {
        if (!isLoggedIn) {
          return { data: { user: null }, error: null }
        }
        return {
          data: {
            user: {
              id: 'test-user-id',
              email: 'test@example.com',
              user_metadata: { full_name: db.profile.full_name },
            },
          },
          error: null,
        }
      },
      signUp: async ({ email, password, options }: any) => {
        // Automatically log in on signup
        if (typeof document !== 'undefined') {
          document.cookie = 'mock-logged-in=true; path=/'
        }
        db.profile.email = email
        if (options?.data?.full_name) {
          db.profile.full_name = options.data.full_name
        }
        return {
          data: {
            user: {
              id: 'test-user-id',
              email,
              user_metadata: options?.data ?? {},
            },
          },
          error: null,
        }
      },
      signInWithPassword: async ({ email, password }: any) => {
        if (password === 'wrong-password') {
          return {
            data: { user: null, session: null },
            error: { message: 'Invalid login credentials' },
          }
        }
        if (typeof document !== 'undefined') {
          document.cookie = 'mock-logged-in=true; path=/'
        }
        db.profile.email = email
        return {
          data: {
            user: { id: 'test-user-id', email },
            session: { access_token: 'mock-access-token' },
          },
          error: null,
        }
      },
      signInWithOAuth: async ({ provider, options }: any) => {
        if (typeof document !== 'undefined') {
          document.cookie = 'mock-logged-in=true; path=/'
          const redirectUrl = options?.redirectTo || '/'
          const separator = redirectUrl.includes('?') ? '&' : '?'
          window.location.href = `${redirectUrl}${separator}code=mock-code`
        }
        return {
          data: {
            provider,
            url: options?.redirectTo || '/',
          },
          error: null,
        }
      },
      signOut: async () => {
        if (typeof document !== 'undefined') {
          document.cookie = 'mock-logged-in=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
        }
        resetMockDb()
        return { error: null }
      },
      resetPasswordForEmail: async () => {
        return { error: null }
      },
      exchangeCodeForSession: async () => {
        return { data: { session: {} }, error: null }
      },
    },
    from: (table: string) => {
      const filters: { [key: string]: any } = {}

      const getTableData = () => {
        if (table === 'resumes') return db.resumes
        if (table === 'interviews') return db.interviews
        if (table === 'interview_questions') return db.interview_questions
        if (table === 'anti_cheat_events') return db.anti_cheat_events
        if (table === 'interview_feedback') return db.interview_feedback
        if (table === 'profiles') return [db.profile]
        if (table === 'candidate_shares') return db.candidate_shares
        return []
      }

      const applyFilters = (data: any[]) => {
        let res = [...data]
        Object.keys(filters).forEach((key) => {
          res = res.filter((item: any) => item[key] === filters[key])
        })
        return res
      }

      const queryBuilder = {
        select: (_fields?: string) => queryBuilder,
        eq: (col: string, val: any) => {
          filters[col] = val
          return queryBuilder
        },
        gte: (col: string, val: any) => {
          filters[col] = val
          return queryBuilder
        },
        lte: (col: string, val: any) => {
          filters[col] = val
          return queryBuilder
        },
        order: (orderCol: string, _opt?: any) => {
          const data = applyFilters(getTableData())
          const sorted = [...data].sort((a, b) => {
            return new Date(b[orderCol]).getTime() - new Date(a[orderCol]).getTime()
          })

          const resultPromise = Promise.resolve({ data: sorted, error: null }) as any
          resultPromise.limit = (n: number) => {
            return Promise.resolve({ data: sorted.slice(0, n), error: null })
          }
          return resultPromise
        },
        single: async () => {
          if (table === 'profiles') {
            return { data: db.profile, error: null }
          }
          if (table === 'user_analytics') {
            const completed = db.interviews.filter((i: any) => i.status === 'completed')
            return {
              data: {
                total_interviews: db.interviews.length,
                avg_overall_score: completed.length > 0 ? 80 : 0,
                completed_interviews: completed.length,
                total_tokens_used: db.interviews.reduce((acc: number, i: any) => acc + (i.gemini_tokens_used || 0), 0),
              },
              error: null,
            }
          }
          const data = applyFilters(getTableData())
          const item = data[0]
          return { data: item || null, error: item ? null : { message: 'Not found', code: 'PGRST116' } }
        },
        then: (onfulfilled?: any) => {
          const data = applyFilters(getTableData())
          return Promise.resolve({ data, error: null }).then(onfulfilled)
        },
        update: (fields: any) => {
          const updateFilters: { [key: string]: any } = {}
          const updateBuilder = {
            eq: (col: string, val: any) => {
              updateFilters[col] = val
              return updateBuilder
            },
            then: (onfulfilled?: any) => {
              if (table === 'profiles') {
                Object.assign(db.profile, fields)
              } else {
                const list = getTableData()
                list.forEach((item: any) => {
                  let matches = true
                  Object.keys(updateFilters).forEach((key) => {
                    if (item[key] !== updateFilters[key]) {
                      matches = false
                    }
                  })
                  if (matches) {
                    Object.assign(item, fields)
                  }
                })
              }
              return Promise.resolve({ error: null }).then(onfulfilled)
            }
          }
          return updateBuilder as any
        },
        insert: (data: any) => {
          let insertedData = data
          if (table === 'resumes') {
            insertedData = {
              id: data.id || crypto.randomUUID(),
              user_id: data.user_id || 'test-user-id',
              file_name: data.file_name || 'resume.pdf',
              file_size: data.file_size || 1000,
              storage_path: data.storage_path || 'path',
              is_active: data.is_active !== undefined ? data.is_active : true,
              parse_status: data.parse_status || 'processing',
              created_at: new Date().toISOString(),
              ...data,
            }
            db.resumes.push(insertedData)
          } else if (table === 'interviews') {
            insertedData = {
              id: data.id || crypto.randomUUID(),
              user_id: data.user_id || 'test-user-id',
              resume_id: data.resume_id || null,
              target_role: data.target_role,
              interview_type: data.interview_type,
              difficulty: data.difficulty,
              total_questions: data.total_questions || 10,
              status: data.status || 'pending',
              completed_questions: data.completed_questions || 0,
              current_question: data.current_question || 0,
              recording_path: data.recording_path || null,
              recording_url: data.recording_url || null,
              gemini_tokens_used: data.gemini_tokens_used || 0,
              started_at: data.started_at || null,
              completed_at: data.completed_at || null,
              duration_seconds: data.duration_seconds || null,
              is_shared: data.is_shared !== undefined ? data.is_shared : false,
              share_token: data.share_token || crypto.randomUUID(),
              created_at: new Date().toISOString(),
              ...data,
            }
            db.interviews.push(insertedData)
          } else if (table === 'interview_questions') {
            insertedData = {
              id: data.id || crypto.randomUUID(),
              interview_id: data.interview_id,
              user_id: data.user_id || 'test-user-id',
              question_number: data.question_number,
              question_text: data.question_text,
              question_type: data.question_type || null,
              answer_text: data.answer_text || null,
              answer_audio_path: data.answer_audio_path || null,
              score: data.score || null,
              score_breakdown: data.score_breakdown || null,
              ai_feedback: data.ai_feedback || null,
              time_taken_seconds: data.time_taken_seconds || null,
              created_at: new Date().toISOString(),
              ...data,
            }
            db.interview_questions.push(insertedData)
          } else if (table === 'anti_cheat_events') {
            insertedData = {
              id: data.id || crypto.randomUUID(),
              interview_id: data.interview_id,
              user_id: data.user_id || 'test-user-id',
              event_type: data.event_type,
              severity: data.severity || 'warning',
              question_number: data.question_number || null,
              created_at: new Date().toISOString(),
              ...data,
            }
            db.anti_cheat_events.push(insertedData)
          } else if (table === 'interview_feedback') {
            insertedData = {
              id: data.id || crypto.randomUUID(),
              interview_id: data.interview_id,
              user_id: data.user_id || 'test-user-id',
              overall_score: data.overall_score || 0,
              technical_score: data.technical_score || 0,
              communication_score: data.communication_score || 0,
              confidence_score: data.confidence_score || 0,
              problem_solving_score: data.problem_solving_score || 0,
              strengths: data.strengths || [],
              weaknesses: data.weaknesses || [],
              areas_to_focus: data.areas_to_focus || [],
              recommendations: data.recommendations || [],
              summary: data.summary || '',
              hire_recommendation: data.hire_recommendation || 'maybe',
              created_at: new Date().toISOString(),
              ...data,
            }
            db.interview_feedback.push(insertedData)
          } else if (table === 'candidate_shares') {
            insertedData = {
              id: data.id || crypto.randomUUID(),
              recruiter_id: data.recruiter_id || 'test-user-id',
              interview_id: data.interview_id,
              candidate_name: data.candidate_name || 'Candidate',
              created_at: new Date().toISOString(),
              ...data,
            }
            db.candidate_shares.push(insertedData)
          }

          const selectObj = {
            select: (_fields?: string) => ({
              single: async () => {
                return { data: insertedData, error: null }
              }
            }),
            then: (onfulfilled?: any) => Promise.resolve({ data: [insertedData], error: null }).then(onfulfilled),
          }
          return selectObj as any
        },
      }
      return queryBuilder as any
    },
  }
}
