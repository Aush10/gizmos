// Where saved files live. The desktop app, tests and a future Android build each plug in their own.

export interface StorageAdapter {
  list(): Promise<string[]>;
  read(file: string): Promise<string | null>;
  write(file: string, text: string): Promise<void>;
  remove(file: string): Promise<void>;
}
