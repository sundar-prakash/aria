'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils/cn'
import type { UserProfile } from '@/types/user'
import { ProfileSettingsForm } from './settings/ProfileSettingsForm'
import { GeminiApiKeyForm } from './settings/GeminiApiKeyForm'

interface SettingsClientProps {
  initialProfile: UserProfile
}

export default function SettingsClient({ initialProfile }: SettingsClientProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<'profile' | 'api-key'>('profile')

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex border-b border-white/5 pb-px gap-6" role="tablist">
        <button
          onClick={() => setActiveTab('profile')}
          role="tab"
          aria-selected={activeTab === 'profile'}
          aria-controls="tab-profile-panel"
          id="tab-profile"
          className={cn(
            'pb-3 text-sm font-semibold border-b-2 transition-all duration-200 focus:outline-none',
            activeTab === 'profile'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          👤 Profile Settings
        </button>
        <button
          onClick={() => setActiveTab('api-key')}
          role="tab"
          aria-selected={activeTab === 'api-key'}
          aria-controls="tab-key-panel"
          id="tab-key"
          className={cn(
            'pb-3 text-sm font-semibold border-b-2 transition-all duration-200 focus:outline-none',
            activeTab === 'api-key'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          🔑 Gemini API Key
        </button>
      </div>

      {/* Tab Panels */}
      <div className="mt-6">
        {activeTab === 'profile' && <ProfileSettingsForm initialProfile={initialProfile} />}
        {activeTab === 'api-key' && <GeminiApiKeyForm initialHasKey={!!initialProfile.gemini_api_key} />}
      </div>
    </div>
  )
}
