export async function showMainWindowForBreak(): Promise<void> {
  try {
    const { isTauri } = await import("@tauri-apps/api/core");

    if (!isTauri()) {
      return;
    }

    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    const mainWindow = getCurrentWindow();

    await mainWindow.show();
    await mainWindow.unminimize();
    await mainWindow.setFocus();
  } catch (error) {
    console.warn("No se pudo mostrar la ventana para el descanso.", error);
  }
}
