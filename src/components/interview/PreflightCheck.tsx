'use client'

import { useRouter } from 'next/navigation'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/utils/cn'
import { usePreflight } from '@/hooks/usePreflight'
import { MicrophoneCheckItem } from './preflight/MicrophoneCheckItem'
import { CameraCheckItem } from './preflight/CameraCheckItem'
import { ScreenShareCheckItem } from './preflight/ScreenShareCheckItem'
import { NetworkCheckItem } from './preflight/NetworkCheckItem'

interface PreflightCheckProps {
  interviewId: string
  targetRole: string
}

export function PreflightCheck({
  interviewId,
  targetRole,
}: PreflightCheckProps): React.JSX.Element {
  const router = useRouter()

  const {
    hasMic,
    micConnected,
    hasScreen,
    volumeLevel,
    displayedPercentage,
    micLoading,
    screenLoading,
    networkChecked,
    networkLoading,
    latency,
    downloadSpeed,
    hasCamera,
    cameraConnected,
    cameraLoading,
    faceCount,
    isFaceDetectorLoaded,
    isConnectionTooSlow,
    isMockMode,
    isReady,
    videoPreviewRef,
    checkMic,
    checkScreen,
    checkNetwork,
    checkCamera,
  } = usePreflight()

  return (
    <div className="glass-card p-8 space-y-8 border border-white/10 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-500/5 to-transparent rounded-bl-full pointer-events-none" />

      {/* Target role badge */}
      <div className="flex justify-between items-center pb-4 border-b border-white/5">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Focus Role</span>
        <span className="text-sm font-bold text-primary">{targetRole}</span>
      </div>

      <div className="space-y-6">
        {/* Microphone Check */}
        <MicrophoneCheckItem
          hasMic={hasMic}
          micConnected={micConnected}
          micLoading={micLoading}
          volumeLevel={volumeLevel}
          displayedPercentage={displayedPercentage}
          checkMic={checkMic}
        />

        {/* Camera Check */}
        <CameraCheckItem
          hasCamera={hasCamera}
          cameraConnected={cameraConnected}
          cameraLoading={cameraLoading}
          isFaceDetectorLoaded={isFaceDetectorLoaded}
          isMockMode={isMockMode}
          faceCount={faceCount}
          checkCamera={checkCamera}
          videoPreviewRef={videoPreviewRef}
        />

        {/* Screen Share Check */}
        <ScreenShareCheckItem
          hasScreen={hasScreen}
          screenLoading={screenLoading}
          checkScreen={checkScreen}
        />

        {/* Network Speed Check */}
        <NetworkCheckItem
          networkChecked={networkChecked}
          networkLoading={networkLoading}
          latency={latency}
          downloadSpeed={downloadSpeed}
          isConnectionTooSlow={isConnectionTooSlow}
          checkNetwork={checkNetwork}
        />
      </div>

      {/* Begin Interview CTA */}
      <button
        onClick={() => {
          router.push(ROUTES.INTERVIEW_SESSION(interviewId))
        }}
        disabled={!isReady}
        className={cn(
          'w-full py-3.5 rounded-xl font-bold text-sm text-center transition-all duration-200 border cursor-pointer',
          isReady
            ? 'bg-gradient-to-r from-violet-600 to-purple-600 border-transparent text-white shadow-lg shadow-purple-500/30 hover:from-violet-500 hover:to-purple-500 active:scale-98'
            : 'bg-white/5 border-white/5 text-muted-foreground cursor-not-allowed'
        )}
      >
        {isReady
          ? 'Begin Interview Room →'
          : isConnectionTooSlow
          ? 'Connection Too Slow to Proceed'
          : 'Complete Setup Checks to Continue'}
      </button>
    </div>
  )
}
