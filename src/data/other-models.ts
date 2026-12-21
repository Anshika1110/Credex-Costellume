import type { Provider } from "../lib/validation/workload";

type CatalogueProvider = Exclude<Provider, "custom">;
export type OtherModel = { provider: CatalogueProvider; label: string; id?: string; reason: string; sourceUrl: string };
const sources: Record<CatalogueProvider, string> = {
  openai: "https://developers.openai.com/api/docs/pricing",
  anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  mistral: "https://docs.mistral.ai/inference/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing/",
  groq: "https://console.groq.com/docs/models",
};

// Provider-listed services with units the text-token estimator cannot represent.
const listings: Partial<Record<CatalogueProvider, [string, string, string][]>> = {
  "openai": [
    ["GPT Image 2.5 Sunburst", "gpt-image-2.5-sunburst", "Image output pricing"],
    ["GPT Image 2.5 Flare", "gpt-image-2.5-flare", "Image output pricing"],
    ["GPT Transcribe", "gpt-transcribe", "Per-minute transcription"],
    ["GPT Realtime Whisper", "gpt-realtime-whisper", "Per-minute transcription"],
    [
      "GPT Image 2.6 Sunburst",
      "gpt-image-2.6-sunburst",
      "Image output pricing"
    ],
    [
      "GPT Image 2.6 Flare",
      "gpt-image-2.6-flare",
      "Image output pricing"
    ],
    [
      "GPT Live 1.2",
      "gpt-live-1.2",
      "Per-minute live sessions"
    ],
    [
      "GPT Realtime 2.1",
      "gpt-realtime-2.1",
      "Audio and text token pricing"
    ],
    [
      "GPT Realtime 2.1 mini",
      "gpt-realtime-2.1-mini",
      "Audio and text token pricing"
    ],
    [
      "GPT Realtime Translate",
      "gpt-realtime-translate",
      "Per-minute translation"
    ],
    [
      "GPT Live Transcribe",
      "gpt-live-transcribe",
      "Per-minute transcription"
    ],
    [
      "GPT Audio 1.5",
      "gpt-audio-1.5",
      "Audio and text token pricing"
    ],
    [
      "TTS 1",
      "tts-1",
      "Speech pricing; deprecated"
    ],
    [
      "TTS 1 HD",
      "tts-1-hd",
      "Speech pricing; deprecated"
    ],
    [
      "GPT-4o mini TTS",
      "gpt-4o-mini-tts",
      "Speech pricing; deprecated"
    ]
  ],
  "anthropic": [["Claude Mythos Preview", "claude-mythos-preview", "Deprecated; check availability and pricing with Anthropic"]],
  "google": [
    [
      "Gemini Live 1",
      "gemini-live-1",
      "Audio or real-time pricing"
    ],
    [
      "gemini-live-duplex-1",
      "gemini-live-duplex-1",
      "Audio or real-time modality pricing"
    ],
    [
      "Gemini 4 Live",
      "gemini-4-live",
      "Audio or real-time pricing"
    ],
    [
      "Gemini 4 Live Translate",
      "gemini-4-live-translate",
      "Audio or real-time pricing"
    ],
    [
      "Gemini Transcribe 1",
      "gemini-transcribe-1",
      "Audio or real-time pricing"
    ],
    [
      "Gemini Transcribe Live 1",
      "gemini-transcribe-live-1",
      "Audio or real-time pricing"
    ],
    [
      "Gemini 3.5 Transcribe",
      "gemini-3.5-transcribe",
      "Audio or real-time pricing"
    ],
    [
      "Gemini 3.5 Transcribe Live",
      "gemini-3.5-transcribe-live",
      "Audio or real-time pricing"
    ],
    [
      "Genie 4",
      "genie-4",
      "Image, video or other modality pricing"
    ],
    [
      "Gemini Omni 1.2 Flash",
      "gemini-omni-1.2-flash",
      "Image, video or other modality pricing"
    ],
    [
      "gemini-3.8-live",
      "gemini-3.8-live",
      "Audio or real-time modality pricing"
    ],
    [
      "gemini-3.8-live-extended-thinking",
      "gemini-3.8-live-extended-thinking",
      "Audio or real-time modality pricing"
    ],
    [
      "gemini-3.1-flash-live-preview",
      "gemini-3.1-flash-live-preview",
      "Audio or real-time modality pricing"
    ],
    [
      "Gemini 3.5 Live Translate",
      "gemini-3.5-live-translate-preview",
      "Audio or real-time pricing"
    ],
    [
      "Gemini Nano Banana 3",
      "gemini-nano-banana-3",
      "Image, video or other modality pricing"
    ],
    [
      "Gemini Nano Banana 2.1",
      "gemini-nano-banana-2.1",
      "Image, video or other modality pricing"
    ],
    [
      "Gemini 3.1 Flash Image (Nano Banana 2)",
      "gemini-3.1-flash-image",
      "Image, video or other modality pricing"
    ],
    [
      "Gemini 3.1 Flash Lite Image (Nano Banana 2 Lite)",
      "gemini-3.1-flash-lite-image",
      "Image, video or other modality pricing"
    ],
    [
      "Gemini 3.8 Flash TTS",
      "gemini-3.8-flash-tts",
      "Audio or real-time pricing"
    ],
    [
      "Gemini 3.8 Flash-Lite TTS",
      "gemini-3.8-flash-lite-tts",
      "Audio or real-time pricing"
    ],
    [
      "Gemini 3.1 Flash TTS Preview",
      "gemini-3.1-flash-tts-preview",
      "Audio or real-time pricing"
    ],
    [
      "Gemini 3 Pro Image (Nano Banana Pro)",
      "gemini-3-pro-image",
      "Image, video or other modality pricing"
    ],
    [
      "Gemini 2.5 Flash Native Audio (Live API)",
      "gemini-2.5-flash-native-audio-preview-12-2025",
      "Audio or real-time pricing"
    ],
    [
      "Gemini 2.5 Flash Image (Nano Banana)",
      "gemini-2.5-flash-image",
      "Image, video or other modality pricing"
    ],
    [
      "Gemini 2.5 Flash Preview TTS",
      "gemini-2.5-flash-preview-tts",
      "Audio or real-time pricing"
    ],
    [
      "Gemini 2.5 Pro Preview TTS",
      "gemini-2.5-pro-preview-tts",
      "Audio or real-time pricing"
    ],
    [
      "Lyria 4",
      "lyria-4",
      "Image, video or other modality pricing"
    ],
    [
      "Lyria 3.5",
      "lyria-3.5",
      "Image, video or other modality pricing"
    ],
    [
      "lyria-3-clip-preview",
      "lyria-3-clip-preview",
      "Audio or real-time modality pricing"
    ],
    [
      "lyria-3-pro-preview",
      "lyria-3-pro-preview",
      "Audio or real-time modality pricing"
    ],
    [
      "Gemini Robotics ER 2 Preview",
      "gemini-robotics-er-2-preview",
      "Specialized endpoint pricing"
    ],
    [
      "Gemini Robotics ER 2 Streaming Preview",
      "gemini-robotics-er-2-streaming-preview",
      "Specialized endpoint pricing"
    ],
    [
      "Gemma 4",
      "gemma-4",
      "Open-weight model; hosting costs vary"
    ]
  ],
  "mistral": [
    ["Mistral Large 3", "mistral-large-2512", "Deprecated; current rate not in the public price table"],
    ["Mistral Medium 3.5", "mistral-medium-3-5", "Deprecated; current rate not in the public price table"],
    ["Mistral 7B", "open-mistral-7b", "Retired model"],
    ["Magistral Small 1.2", "magistral-small-2509", "Retired model"],
    ["Magistral Medium 1.2", "magistral-medium-2509", "Retired model"],
    ["Mistral Next", "", "No public token price found"],
    [
      "OCR 4.1",
      "",
      "Per-page pricing"
    ],
    [
      "OCR 3",
      "",
      "Per-page pricing"
    ],
    [
      "Voxtral Mini Transcribe 3.1",
      "",
      "Per-minute audio pricing"
    ],
    [
      "Voxtral Mini Transcribe 3",
      "",
      "Per-minute audio pricing"
    ],
    [
      "Voxtral Mini Transcribe Realtime 3.1",
      "",
      "Per-minute audio pricing"
    ],
    [
      "Voxtral Mini Transcribe Realtime 3",
      "",
      "Per-minute audio pricing"
    ],
    [
      "Voxtral Small Transcribe 3.1",
      "",
      "Per-minute audio pricing"
    ],
    [
      "Voxtral Small Transcribe 3",
      "",
      "Per-minute audio pricing"
    ],
    [
      "Voxtral Mini TTS 3.1",
      "",
      "Per-character pricing"
    ],
    [
      "Voxtral Mini TTS 3",
      "",
      "Per-character pricing"
    ],
    [
      "Voxtral Small",
      "",
      "Audio and token pricing"
    ],
    [
      "Shieldstral",
      "",
      "Self-hosted pricing"
    ],
    [
      "Timestral 1.0 209M",
      "",
      "Self-hosted pricing"
    ],
    [
      "Timestral 1.0 123M",
      "",
      "Self-hosted pricing"
    ],
    [
      "Timestral 1.0 28M",
      "",
      "Self-hosted pricing"
    ],
    [
      "Timestral 1.0 5M",
      "",
      "Self-hosted pricing"
    ]
  ],
  "deepseek": [
    [
      "File parsing and OCR",
      "",
      "Per-page pricing"
    ],
    [
      "Text to Speech",
      "",
      "Per-character pricing"
    ],
    [
      "Speech to Text",
      "",
      "Per-hour pricing"
    ]
  ],
  "groq": [
    [
      "Llama 3.1 8B",
      "llama-3.1-8b-instant",
      "Enterprise quote required"
    ],
    [
      "Llama 3.3 70B",
      "llama-3.3-70b-versatile",
      "Enterprise quote required"
    ],
    [
      "Muse Spark Open",
      "meta-models/muse-spark-open",
      "Enterprise quote required"
    ],
    [
      "MiniMax M2.7",
      "minimaxai/minimax-m2.7",
      "Enterprise quote required"
    ],
    [
      "Whisper Large V3",
      "whisper-large-v3",
      "Per-hour audio pricing"
    ],
    [
      "Whisper Large V3 Turbo",
      "whisper-large-v3-turbo",
      "Per-hour audio pricing"
    ],
    [
      "Orpheus Arabic Saudi",
      "canopylabs/orpheus-arabic-saudi",
      "Per-character speech pricing"
    ],
    [
      "Orpheus V1 English",
      "canopylabs/orpheus-v1-english",
      "Per-character speech pricing"
    ]
  ]
};
export const otherModels: OtherModel[] = Object.entries(listings).flatMap(([key, rows]) => {
  const provider = key as CatalogueProvider;
  return rows.map(([label, id, reason]) => ({ provider, label, ...(id ? { id } : {}), reason, sourceUrl: sources[provider] }));
});
