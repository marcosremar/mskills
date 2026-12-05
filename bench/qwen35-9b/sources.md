# Sources

## llama.cpp
- Prebuilt release zip: **not obtainable**. Both `gh api repos/ggml-org/llama.cpp/releases/latest` and `github.com/ggml-org/llama.cpp/releases` returned HTTP 403 ("sessions are bound to their configured repositories") in this sandbox.
- Fallback used (as allowed by the task): **built from source**, shallow clone of https://github.com/ggml-org/llama.cpp at `master`, tag-describe **b13013**, commit `489b7443e8611f256bef3bdd0d3344ec4510060d` (2026-12-05). CMake Release, `GGML_NATIVE=ON`, CPU backend only, 4 threads.

## GGUF
- The official `Qwen/Qwen3.5-9B-GGUF` repo does not exist (HF API: "Invalid username or password" = not found). Fell back to unsloth.
- Repo: https://huggingface.co/unsloth/Qwen3.5-9B-GGUF (Apache-2.0 per HF metadata, base_model Qwen/Qwen3.5-9B; repo sha 3885219b6810b007914f3a7950a8d1b469d598a5)
- File: `Qwen3.5-9B-Q4_K_M.gguf`, **5680522464 bytes** (5.29 GiB)

## Model card (https://huggingface.co/Qwen/Qwen3.5-9B/blob/main/README.md), copied verbatim
- Parameters: "Number of Parameters: 9B" (Model Overview, Language Model section). Same card: "Type: Causal Language Model with Vision Encoder".
- Context length: "Context Length: 262,144 natively and extensible up to 1,010,000 tokens."
- Licence: front-matter `license: apache-2.0`, `license_link: https://huggingface.co/Qwen/Qwen3.5-9B/blob/main/LICENSE`
- Release date: **the model card contains no release date sentence.** Only HF metadata (https://huggingface.co/api/models/Qwen/Qwen3.5-9B): `createdAt` 2026-02-27T12:58:26Z, `lastModified` 2026-03-02T00:51:43Z. The card's citation block has `year = {2026}`.
- Headline claim (card): "Early fusion training on multimodal tokens achieves cross-generational parity with Qwen3 and outperforms Qwen3-VL models across reasoning, coding, agents, and visual understanding benchmarks."
- Benchmark table (Language, card): GPQA Diamond: GPT-OSS-120B 80.1, GPT-OSS-20B 71.5, Qwen3-Next-80B-A3B-Thinking 77.2, Qwen3-30B-A3B-Thinking-2507 73.4, **Qwen3.5-9B 81.7**, Qwen3.5-4B 76.2. MMLU-Pro: Qwen3.5-9B 82.5. (These are vendor-reported, not reproduced here.)
- Default thinking: "Qwen3.5 models operate in thinking mode by default, generating thinking content signified by `<think>\n...</think>\n\n` before producing the final responses."
- Recommended sampling for thinking mode, precise coding: `temperature=0.6, top_p=0.95, top_k=20, min_p=0.0, presence_penalty=0.0, repetition_penalty=1.0`.
