export type LlmProvider = "openai" | "ollama";

export interface OpenAiSettings {
  apiKeyConfigured: boolean;
  baseUrl: string;
  model: string;
  organization: string;
  project: string;
}

export interface OllamaSettings {
  baseUrl: string;
  model: string;
}

export interface LlmSettings {
  enabled: boolean;
  provider: LlmProvider;
  openai: OpenAiSettings;
  ollama: OllamaSettings;
  updatedAt: string | null;
}

export interface StoredLlmSettings {
  id: string;
  enabled: boolean;
  provider: LlmProvider;
  openaiApiKey: string | null;
  openaiBaseUrl: string;
  openaiModel: string;
  openaiOrganization: string;
  openaiProject: string;
  ollamaBaseUrl: string;
  ollamaModel: string;
  updatedAt: string | null;
}

export interface UpdateOpenAiSettingsInput {
  apiKey?: string;
  baseUrl?: string;
  clearApiKey?: boolean;
  model?: string;
  organization?: string;
  project?: string;
}

export interface UpdateOllamaSettingsInput {
  baseUrl?: string;
  model?: string;
}

export interface UpdateLlmSettingsInput {
  enabled?: boolean;
  provider?: LlmProvider;
  openai?: UpdateOpenAiSettingsInput;
  ollama?: UpdateOllamaSettingsInput;
}

export interface LlmSettingsRepository {
  get(): StoredLlmSettings;
  save(settings: StoredLlmSettings): StoredLlmSettings;
}

export interface LlmSettingsService {
  getSettings(): LlmSettings;
  updateSettings(input: UpdateLlmSettingsInput): LlmSettings;
}

export interface LlmSettingsApi {
  getLlmSettings(): Promise<LlmSettings>;
  updateLlmSettings(input: UpdateLlmSettingsInput): Promise<LlmSettings>;
}
