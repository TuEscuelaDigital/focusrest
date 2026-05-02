import { useEffect, useRef, useState } from "react";
import { BreakScreen } from "./components/BreakScreen";
import { BreakWarningOverlay } from "./components/BreakWarningOverlay";
import { DashboardPage } from "./pages/DashboardPage";
import { showMainWindowForBreak } from "./services/nativeWindowService";
import { SettingsPage } from "./pages/SettingsPage";
import { useAudioStore } from "./store/audioStore";
import { useSettingsStore } from "./store/settingsStore";
import { useTimerStore } from "./store/timerStore";

type AppView = "DASHBOARD" | "SETTINGS";

function App() {
  const settingsStore = useSettingsStore();
  const audioStore = useAudioStore();
  const timerStore = useTimerStore(settingsStore.settings);
  const [view, setView] = useState<AppView>("DASHBOARD");
  const currentTimerState = timerStore.snapshot.currentState;
  const previousTimerStateRef = useRef(currentTimerState);

  useEffect(() => {
    const previousTimerState = previousTimerStateRef.current;

    if (
      previousTimerState !== "BREAK_RUNNING" &&
      currentTimerState === "BREAK_RUNNING"
    ) {
      void showMainWindowForBreak();
    }

    previousTimerStateRef.current = currentTimerState;
  }, [currentTimerState]);

  const breakScreen = timerStore.snapshot.currentState === "BREAK_RUNNING" ? (
    <BreakScreen
      audioStore={audioStore}
      onEmergencyConfirm={(reason) => {
        timerStore.suspendBreakForEmergency(reason);
        setView("DASHBOARD");
      }}
      progressPercent={timerStore.breakProgressPercent}
      remainingTimeLabel={timerStore.statusView.remainingTimeLabel ?? "00:00"}
      snapshot={timerStore.snapshot}
    />
  ) : null;

  if (view === "SETTINGS") {
    return (
      <>
        <BreakWarningOverlay
          canPostpone={timerStore.snapshot.canPostpone}
          isVisible={timerStore.snapshot.currentState === "BREAK_WARNING"}
          onPostpone={timerStore.postponeCurrentBreak}
          postponeMessage={timerStore.snapshot.postponeMessage}
          remainingTimeLabel={timerStore.statusView.remainingTimeLabel ?? "00:00"}
        />
        {breakScreen ?? (
          <SettingsPage
            audioStore={audioStore}
            settings={settingsStore.settings}
            onBack={() => setView("DASHBOARD")}
            onSave={settingsStore.saveSettings}
          />
        )}
      </>
    );
  }

  return (
    <>
      <BreakWarningOverlay
        canPostpone={timerStore.snapshot.canPostpone}
        isVisible={timerStore.snapshot.currentState === "BREAK_WARNING"}
        onPostpone={timerStore.postponeCurrentBreak}
        postponeMessage={timerStore.snapshot.postponeMessage}
        remainingTimeLabel={timerStore.statusView.remainingTimeLabel ?? "00:00"}
      />
      {breakScreen ?? (
        <DashboardPage
          isJourneyActive={timerStore.isJourneyActive}
          onFinishEmergencyBreak={timerStore.finishEmergencyBreakAndReturnToWork}
          onForceBreakForDev={timerStore.forceBreakForDev}
          onOpenSettings={() => setView("SETTINGS")}
          onPostponeBreak={timerStore.postponeCurrentBreak}
          onRefreshTimer={timerStore.refreshTimer}
          onResumeEmergencyBreak={timerStore.resumeEmergencyBreak}
          onStartJourney={timerStore.startJourney}
          onStopJourney={timerStore.stopJourney}
          snapshot={timerStore.snapshot}
          statusView={timerStore.statusView}
        />
      )}
    </>
  );
}

export default App;
