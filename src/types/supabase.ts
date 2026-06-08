// Auto-generated placeholder — regenerate with:
// npx supabase gen types typescript --local > src/types/supabase.ts
// After running: npx supabase db push

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          age: number | null
          gender: string | null
          phone: string | null
          linkedin_url: string | null
          github_url: string | null
          target_role: string | null
          career_status: string | null
          experience_level: string | null
          college_name: string | null
          college_year: string | null
          graduation_year: number | null
          current_company: string | null
          years_experience: number
          skills: string[]
          preferred_language: string
          gemini_api_key: string | null
          onboarding_step: number
          is_onboarded: boolean
          tier: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name: string
          age?: number | null
          gender?: string | null
          phone?: string | null
          linkedin_url?: string | null
          github_url?: string | null
          target_role?: string | null
          career_status?: string | null
          experience_level?: string | null
          college_name?: string | null
          college_year?: string | null
          graduation_year?: number | null
          current_company?: string | null
          years_experience?: number
          skills?: string[]
          preferred_language?: string
          gemini_api_key?: string | null
          onboarding_step?: number
          is_onboarded?: boolean
          tier?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
        Relationships: []
      }
      resumes: {
        Row: {
          id: string
          user_id: string
          file_name: string
          file_size: number | null
          storage_path: string
          raw_text: string | null
          parsed_content: Json | null
          ats_score: number | null
          ats_breakdown: Json | null
          ats_suggestions: Json | null
          is_active: boolean
          parse_status: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          file_name: string
          file_size?: number | null
          storage_path: string
          raw_text?: string | null
          parsed_content?: Json | null
          ats_score?: number | null
          ats_breakdown?: Json | null
          ats_suggestions?: Json | null
          is_active?: boolean
          parse_status?: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['resumes']['Insert']>
        Relationships: [
          {
            foreignKeyName: 'resumes_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      interviews: {
        Row: {
          id: string
          user_id: string
          resume_id: string | null
          target_role: string
          interview_type: string
          difficulty: string
          total_questions: number
          status: string
          completed_questions: number
          current_question: number
          recording_path: string | null
          recording_url: string | null
          gemini_tokens_used: number
          started_at: string | null
          completed_at: string | null
          duration_seconds: number | null
          is_shared: boolean | null
          share_token: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          resume_id?: string | null
          target_role: string
          interview_type: string
          difficulty: string
          total_questions?: number
          status?: string
          completed_questions?: number
          current_question?: number
          recording_path?: string | null
          recording_url?: string | null
          gemini_tokens_used?: number
          started_at?: string | null
          completed_at?: string | null
          duration_seconds?: number | null
          is_shared?: boolean | null
          share_token?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['interviews']['Insert']>
        Relationships: [
          {
            foreignKeyName: 'interviews_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      interview_questions: {
        Row: {
          id: string
          interview_id: string
          user_id: string
          question_number: number
          question_text: string
          question_type: string | null
          answer_text: string | null
          answer_audio_path: string | null
          score: number | null
          score_breakdown: Json | null
          ai_feedback: string | null
          time_taken_seconds: number | null
          created_at: string
        }
        Insert: {
          id?: string
          interview_id: string
          user_id: string
          question_number: number
          question_text: string
          question_type?: string | null
          answer_text?: string | null
          answer_audio_path?: string | null
          score?: number | null
          score_breakdown?: Json | null
          ai_feedback?: string | null
          time_taken_seconds?: number | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['interview_questions']['Insert']>
        Relationships: [
          {
            foreignKeyName: 'interview_questions_interview_id_fkey'
            columns: ['interview_id']
            isOneToOne: false
            referencedRelation: 'interviews'
            referencedColumns: ['id']
          },
        ]
      }
      interview_feedback: {
        Row: {
          id: string
          interview_id: string
          user_id: string
          overall_score: number | null
          technical_score: number | null
          communication_score: number | null
          confidence_score: number | null
          problem_solving_score: number | null
          strengths: Json | null
          weaknesses: Json | null
          areas_to_focus: Json | null
          recommendations: Json | null
          summary: string | null
          hire_recommendation: string | null
          created_at: string
        }
        Insert: {
          id?: string
          interview_id: string
          user_id: string
          overall_score?: number | null
          technical_score?: number | null
          communication_score?: number | null
          confidence_score?: number | null
          problem_solving_score?: number | null
          strengths?: Json | null
          weaknesses?: Json | null
          areas_to_focus?: Json | null
          recommendations?: Json | null
          summary?: string | null
          hire_recommendation?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['interview_feedback']['Insert']>
        Relationships: [
          {
            foreignKeyName: 'interview_feedback_interview_id_fkey'
            columns: ['interview_id']
            isOneToOne: true
            referencedRelation: 'interviews'
            referencedColumns: ['id']
          },
        ]
      }
      anti_cheat_events: {
        Row: {
          id: string
          interview_id: string
          user_id: string
          event_type: string
          severity: string
          question_number: number | null
          created_at: string
        }
        Insert: {
          id?: string
          interview_id: string
          user_id: string
          event_type: string
          severity?: string
          question_number?: number | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['anti_cheat_events']['Insert']>
        Relationships: [
          {
            foreignKeyName: 'anti_cheat_events_interview_id_fkey'
            columns: ['interview_id']
            isOneToOne: false
            referencedRelation: 'interviews'
            referencedColumns: ['id']
          },
        ]
      }
      candidate_shares: {
        Row: {
          id: string
          recruiter_id: string
          interview_id: string
          candidate_name: string
          created_at: string
        }
        Insert: {
          id?: string
          recruiter_id: string
          interview_id: string
          candidate_name: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['candidate_shares']['Insert']>
        Relationships: [
          {
            foreignKeyName: 'candidate_shares_recruiter_id_fkey'
            columns: ['recruiter_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'candidate_shares_interview_id_fkey'
            columns: ['interview_id']
            isOneToOne: false
            referencedRelation: 'interviews'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: {
      user_analytics: {
        Row: {
          user_id: string | null
          total_interviews: number | null
          completed_interviews: number | null
          avg_overall_score: number | null
          avg_technical_score: number | null
          avg_communication_score: number | null
          avg_confidence_score: number | null
          total_tokens_used: number | null
          last_interview_at: string | null
        }
        Relationships: []
      }
    }
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
