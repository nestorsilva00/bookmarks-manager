import type {
  LlmProvider,
  LlmSettings,
  LlmSettingsRepository,
  LlmSettingsService,
  StoredLlmSettings,
  UpdateLlmSettingsInput,
} from "./types.js";

const providers = new Set<LlmProvider>(["openai", "ollama"]);

type ServiceError = Error & {
  statusCode?: number;
};

function cleanValue(value: string | undefined, fallback: string): string {
  if (typeof value !== "string") {
    return fallback;
  }

  return value.trim();
}

function cleanBaseUrl(value: string | undefined, fallback: string): string {
  const cleanedValue = cleanValue(value, fallback);

  return cleanedValue.replace(/\/+$/, "");
}

function toPublicSettings(settings: StoredLlmSettings): LlmSettings {
  return {
    enabled: settings.enabled,
    provider: settings.provider,
    openai: {
      apiKeyConfigured: Boolean(settings.openaiApiKey),
      baseUrl: settings.openaiBaseUrl,
      model: settings.openaiModel,
      organization: settings.openaiOrganization,
      project: settings.openaiProject,
    },
    ollama: {
      baseUrl: settings.ollamaBaseUrl,
      model: settings.ollamaModel,
    },
    updatedAt: settings.updatedAt,
  };
}

export function createLlmSettingsService(
  settingsRepository: LlmSettingsRepository,
): LlmSettingsService {
  return {
    getSettings() {
      return toPublicSettings(settingsRepository.get());
    },

    updateSettings(input: UpdateLlmSettingsInput) {
      const currentSettings = settingsRepository.get();
      const provider = input.provider ?? currentSettings.provider;

      if (!providers.has(provider)) {
        const error: ServiceError = new Error("LLM provider is not supported.");
        error.statusCode = 400;
        throw error;
      }

      const openaiInput = input.openai ?? {};
      const nextOpenAiApiKey = openaiInput.clearApiKey
        ? null
        : openaiInput.apiKey?.trim()
          ? openaiInput.apiKey.trim()
          : currentSettings.openaiApiKey;

      const nextSettings = settingsRepository.save({
        ...currentSettings,
        enabled: input.enabled ?? currentSettings.enabled,
        provider,
        openaiApiKey: nextOpenAiApiKey,
        openaiBaseUrl: cleanBaseUrl(openaiInput.baseUrl, currentSettings.openaiBaseUrl),
        openaiModel: cleanValue(openaiInput.model, currentSettings.openaiModel),
        openaiOrganization: cleanValue(
          openaiInput.organization,
          currentSettings.openaiOrganization,
        ),
        openaiProject: cleanValue(openaiInput.project, currentSettings.openaiProject),
        ollamaBaseUrl: cleanBaseUrl(input.ollama?.baseUrl, currentSettings.ollamaBaseUrl),
        ollamaModel: cleanValue(input.ollama?.model, currentSettings.ollamaModel),
        updatedAt: new Date().toISOString(),
      });

      return toPublicSettings(nextSettings);
    },
  };
}
