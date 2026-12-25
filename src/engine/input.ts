/** Keyboard state mapped to named actions, sampled once per update. */
export class Input<A extends string> {
  private readonly keysDown = new Set<string>();
  /** Updates since each action was last pressed. Absent means "not recently, or already used". */
  private readonly age = new Map<A, number>();
  private custom = new Map<string, A>();
  private capture: ((code: string) => void) | null = null;

  /** Fixed keys can't be given to anything else. Every other action has one key, and `rebind` says which. */
  constructor(private readonly fixed: Readonly<Record<string, A>>) {
    addEventListener('keydown', (e) => this.onKeyDown(e));
    addEventListener('keyup', (e) => this.keysDown.delete(e.code));
    addEventListener('blur', () => this.releaseAll());
  }

  /** Sets the key for each action the player can choose one for. */
  rebind(keys: Readonly<Record<string, string>>): void {
    this.custom = new Map(Object.entries(keys).map(([action, code]) => [code, action as A]));
    this.releaseAll();
  }

  isFixed(code: string): boolean {
    return code in this.fixed;
  }

  /** Hands the next key press to `use` instead of treating it as an action. */
  captureKey(use: (code: string) => void): void {
    this.capture = use;
  }

  held(action: A): boolean {
    for (const code of this.keysDown) if (this.actionFor(code) === action) return true;
    return false;
  }

  pressed(action: A): boolean {
    return this.age.get(action) === 0;
  }

  /** True if the action was pressed within the last `window` updates. Uses the press up. */
  consume(action: A, window = 0): boolean {
    const age = this.age.get(action);
    if (age === undefined || age > window) return false;
    this.age.delete(action);
    return true;
  }

  /** -1, 0 or 1. When both directions are held, the most recent press wins. */
  axis(negative: A, positive: A): number {
    const neg = this.held(negative);
    const pos = this.held(positive);
    if (neg && pos) return (this.age.get(negative) ?? 0) < (this.age.get(positive) ?? 0) ? -1 : 1;
    return neg ? -1 : pos ? 1 : 0;
  }

  /** Call at the end of every update. */
  endFrame(): void {
    for (const [action, age] of this.age) this.age.set(action, age + 1);
  }

  clearPresses(): void {
    this.age.clear();
  }

  private actionFor(code: string): A | undefined {
    return this.fixed[code] ?? this.custom.get(code);
  }

  private releaseAll(): void {
    this.keysDown.clear();
    this.age.clear();
  }

  private onKeyDown(e: KeyboardEvent): void {
    // macOS never sends keyup for keys released while Cmd is held, so let everything go.
    if (e.metaKey || e.ctrlKey) return this.releaseAll();
    if (this.capture && !e.repeat) {
      e.preventDefault();
      const use = this.capture;
      this.capture = null;
      return use(e.code);
    }
    const action = this.actionFor(e.code);
    if (!action) return;
    e.preventDefault();
    if (e.repeat) return;
    this.keysDown.add(e.code);
    this.age.set(action, 0);
  }
}
