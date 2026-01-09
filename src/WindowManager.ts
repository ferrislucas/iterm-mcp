import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execPromise = promisify(exec);

/**
 * WindowManager handles creating and tracking a dedicated iTerm2 window
 * for MCP operations, preventing interference with other terminal sessions.
 */
class WindowManager {
  private static instance: WindowManager;
  private windowId: number | null = null;
  private initialized: boolean = false;

  private constructor() {}

  static getInstance(): WindowManager {
    if (!WindowManager.instance) {
      WindowManager.instance = new WindowManager();
    }
    return WindowManager.instance;
  }

  /**
   * Ensures a dedicated window exists for MCP operations.
   * Creates a new window if one doesn't exist.
   */
  async ensureWindow(): Promise<void> {
    if (this.initialized && this.windowId) {
      const exists = await this.windowExists();
      if (exists) return;
    }

    await this.createNewWindow();
    this.initialized = true;
  }

  private async createNewWindow(): Promise<void> {
    const script = `
      tell application "iTerm2"
        activate
        set newWindow to (create window with default profile)
        tell current session of current tab of newWindow
          set name to "Claude MCP"
        end tell
        return id of newWindow
      end tell
    `;
    try {
      const { stdout } = await execPromise(`osascript -e '${script}'`);
      const id = parseInt(stdout.trim(), 10);
      if (isNaN(id)) {
        throw new Error('No valid window ID returned');
      }
      this.windowId = id;
    } catch (error: unknown) {
      throw new Error(`Failed to create dedicated window: ${(error as Error).message}`);
    }
  }

  private async windowExists(): Promise<boolean> {
    if (!this.windowId) return false;
    const script = `
      tell application "iTerm2"
        try
          set w to (first window whose id is ${this.windowId})
          return "true"
        on error
          return "false"
        end try
      end tell
    `;
    try {
      const { stdout } = await execPromise(`osascript -e '${script}'`);
      return stdout.trim() === 'true';
    } catch {
      return false;
    }
  }

  getWindowId(): number | null {
    return this.windowId;
  }

  /**
   * Returns AppleScript fragment for targeting the dedicated window in tell blocks.
   * Falls back to front window if dedicated window is not available.
   */
  getTellTarget(): string {
    if (this.windowId) {
      return `(first window whose id is ${this.windowId})`;
    }
    return 'front window';
  }
}

export default WindowManager;
