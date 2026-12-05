# Qwen3.5-9B Q4_K_M on a 4-vCPU sandbox - own test

Run date 2026-12-05. CPU only, no GPU, no paid APIs. Single run per prompt (n=1), so treat numbers as indicative, not statistical.

## Machine
```
$ lscpu | head -20
Architecture:                            x86_64
CPU op-mode(s):                          32-bit, 64-bit
Address sizes:                           52 bits physical, 57 bits virtual
Byte Order:                              Little Endian
CPU(s):                                  4
On-line CPU(s) list:                     0-3
Vendor ID:                               GenuineIntel
Model name:                              Intel(R) Xeon(R) Processor @ 2.10GHz
CPU family:                              6
Model:                                   207
Thread(s) per core:                      1
Core(s) per socket:                      4
Socket(s):                               1
Stepping:                                2
BogoMIPS:                                4200.00
Flags:                                   fpu vme de pse tsc msr pae mce cx8 apic sep mtrr pge mca cmov pat pse36 clflush mmx fxsr sse sse2 ss ht syscall nx pdpe1gb rdtscp lm constant_tsc rep_good nopl xtopology nonstop_tsc cpuid tsc_known_freq pni pclmulqdq ssse3 fma cx16 pcid sse4_1 sse4_2 x2apic movbe popcnt tsc_deadline_timer aes xsave avx f16c rdrand hypervisor lahf_lm abm 3dnowprefetch cpuid_fault ssbd ibrs ibpb stibp ibrs_enhanced fsgsbase tsc_adjust bmi1 hle avx2 smep bmi2 erms invpcid rtm avx512f avx512dq rdseed adx smap avx512ifma clflushopt clwb avx512cd sha_ni avx512bw avx512vl xsaveopt xsavec xgetbv1 xsaves avx_vnni avx512_bf16 wbnoinvd arat avx512vbmi umip avx512_vbmi2 gfni vaes vpclmulqdq avx512_vnni avx512_bitalg avx512_vpopcntdq rdpid cldemote movdiri movdir64b fsrm md_clear serialize tsxldtrk amx_bf16 avx512_fp16 amx_tile amx_int8 arch_capabilities
Hypervisor vendor:                       KVM
Virtualization type:                     full
L1d cache:                               192 KiB (4 instances)
L1i cache:                               128 KiB (4 instances)
$ nproc
4
$ free -g
               total        used        free      shared  buff/cache   available
Mem:              15           0          15           0           0          15
Swap:              0           0           0
$ uname -a
Linux vm 6.18.44-fc-v1252 #1 SMP PREEMPT_DYNAMIC @0 x86_64 x86_64 x86_64 GNU/Linux
```
(`lscpu | head -20` is cut at 20 lines by the spec; the flags line shows AVX2, AVX-512, AVX-VNNI, AMX. 15 GB RAM total, 15 GB free at start, no swap. The 5.3 GB model fit, so the "does not fit" stop rule did not trigger.)

## Setup actually used
- Runtime: llama.cpp **built from source** (b13013, commit 489b744), because the prebuilt release zip was unreachable (HTTP 403). `llama-server`, 4 threads (= all), context 16384, no GPU.
- Request: `/v1/chat/completions`, streaming, `temperature=0.6`, `max_tokens=8192`, other sampling at llama.cpp defaults (the card's recommended top_p 0.95 / top_k 20 were NOT set explicitly). Server was restarted per prompt (cold start; model loads in ~4 s from page cache) so peak RSS is per prompt.
- **Thinking default = ON** (model card: "Qwen3.5 models operate in thinking mode by default"). I did not disable it. The chat template's default was used, and llama-server split the reasoning into `reasoning_content`.
- TTFT = time from sending the request until the first streamed token (thinking or answer) arrives. Note this is the first *thinking* token, not the first token of the final answer.
- tokens/s come from the server's own `timings` block. Wall = request start to stream end (excludes the ~4 s model load). Peak RSS = `ru_maxrss` of the server process (no `/usr/bin/time` in this sandbox; `wait4` rusage is the same number). Peak RSS includes the mmapped 5.3 GB model file plus KV/recurrent state and compute buffers.
- Harness: `bench.py`, screenshots: `shot.js`.

## Sources

### llama.cpp
- Prebuilt release zip: **not obtainable**. Both `gh api repos/ggml-org/llama.cpp/releases/latest` and `github.com/ggml-org/llama.cpp/releases` returned HTTP 403 ("sessions are bound to their configured repositories") in this sandbox.
- Fallback used (as allowed by the task): **built from source**, shallow clone of https://github.com/ggml-org/llama.cpp at `master`, tag-describe **b13013**, commit `489b7443e8611f256bef3bdd0d3344ec4510060d` (2026-12-05). CMake Release, `GGML_NATIVE=ON`, CPU backend only, 4 threads.

### GGUF
- The official `Qwen/Qwen3.5-9B-GGUF` repo does not exist (HF API: "Invalid username or password" = not found). Fell back to unsloth.
- Repo: https://huggingface.co/unsloth/Qwen3.5-9B-GGUF (Apache-2.0 per HF metadata, base_model Qwen/Qwen3.5-9B; repo sha 3885219b6810b007914f3a7950a8d1b469d598a5)
- File: `Qwen3.5-9B-Q4_K_M.gguf`, **5680522464 bytes** (5.29 GiB)

### Model card (https://huggingface.co/Qwen/Qwen3.5-9B/blob/main/README.md), copied verbatim
- Parameters: "Number of Parameters: 9B" (Model Overview, Language Model section). Same card: "Type: Causal Language Model with Vision Encoder".
- Context length: "Context Length: 262,144 natively and extensible up to 1,010,000 tokens."
- Licence: front-matter `license: apache-2.0`, `license_link: https://huggingface.co/Qwen/Qwen3.5-9B/blob/main/LICENSE`
- Release date: **the model card contains no release date sentence.** Only HF metadata (https://huggingface.co/api/models/Qwen/Qwen3.5-9B): `createdAt` 2026-02-27T12:58:26Z, `lastModified` 2026-03-02T00:51:43Z. The card's citation block has `year = {2026}`.
- Headline claim (card): "Early fusion training on multimodal tokens achieves cross-generational parity with Qwen3 and outperforms Qwen3-VL models across reasoning, coding, agents, and visual understanding benchmarks."
- Benchmark table (Language, card): GPQA Diamond: GPT-OSS-120B 80.1, GPT-OSS-20B 71.5, Qwen3-Next-80B-A3B-Thinking 77.2, Qwen3-30B-A3B-Thinking-2507 73.4, **Qwen3.5-9B 81.7**, Qwen3.5-4B 76.2. MMLU-Pro: Qwen3.5-9B 82.5. (These are vendor-reported, not reproduced here.)
- Default thinking: "Qwen3.5 models operate in thinking mode by default, generating thinking content signified by `<think>\n...</think>\n\n` before producing the final responses."
- Recommended sampling for thinking mode, precise coding: `temperature=0.6, top_p=0.95, top_k=20, min_p=0.0, presence_penalty=0.0, repetition_penalty=1.0`.


## Results
| Prompt | TTFT | gen tok/s | prompt tok/s | wall | out tokens (think + answer) | peak RSS | verdict |
|---|---|---|---|---|---|---|---|
| P1 code (pomodoro) | 1.71 s | 4.26 | 22.2 (38 prompt tok) | 824 s (13.7 min) | 3498 (1231 + 2263) | 10.24 GiB | Works: start/pause/reset OK, 1 minor ring bug |
| P2 reasoning | 2.34 s | 4.34 | 32.5 (76 prompt tok) | 307 s (5.1 min) | 1325 (1138 + 183) | 10.24 GiB | Both answers right |
| P3 PT->EN | 1.72 s | 3.91 | 23.9 (41 prompt tok) | 1667 s (27.8 min) | 6514 (6453 + 57) | 10.24 GiB | Translation good, explanation weak |

Out tokens: the split is from re-tokenising the thinking text and answer text with the model's tokenizer; the sum can differ from the server count by a few special tokens. All three runs finished with `finish_reason=stop` (none hit the 8192 cap). Prompt tok/s is measured on tiny prompts (38-76 tokens) so it is noisy; a cross-check run of P2 via `llama-cli` (`p2_cli_crosscheck.log`) showed 27.0 prompt tok/s and 4.0 gen tok/s, consistent.

Takeaway for the video: ~4 tokens/s on 4 vCPUs is readable-speed typing, but with thinking on the model spends far more tokens thinking than answering (P3: 6453 thinking tokens for a 57-token answer, 28 minutes for a one-line translation).

## Verdicts
**P1 pomodoro** (`pomodoro.html`, screenshots `pomodoro-0.png` before, `pomodoro-1.png` 3 s after Start, Playwright/Chromium 1280x720). The file is one self-contained HTML, no external libraries or URLs. No console errors. Clicking Start: the display went 25:00 -> 24:57 after 3 s and the button turned into Pause. Pause froze the time (24:57 stable over 1.5 s), Reset returned to 25:00. **It works.** Flaws: (1) the ring is *empty* at idle (only a dot at 12 o'clock, see `pomodoro-0.png`) and jumps to full on the first tick, then drains (offset 816.8 -> 1.6 px after 3 s); it should start full. (2) Unrequested extras: Short/Long Break tabs and a WebAudio beep. Because the ring drains 25 min in total, the 3 s screenshot looks like a full ring.

**P2 reasoning**: Ball = 5 cents ($0.05): **correct**. 100 machines / 100 widgets = 5 minutes: **correct**. Both right, with correct reasoning.

**P3 language**: Translation "I'm being serious, man, we can't wait any longer." is **good** (register, "cara" -> "man", "não dá mais pra esperar" -> "can't wait any longer" all fit). The one-sentence tone explanation is **weak**: it is in Portuguese (acceptable), but it says the translation "captures the urgency and informality" and needs "man" to match "cara" rather than describing a tone difference, and the output ends with a garbled fragment. It also did not follow "one sentence" cleanly.

## Full outputs (thinking stripped)
Thinking token counts: P1 1231, P2 1138, P3 6453 (thinking text saved in `pN.thinking.txt`).

### P1 (code) - full HTML in `pomodoro.html`; raw answer in `p1.answer.txt` (2263 tokens, 268 lines, too long to inline twice)
See `pomodoro.html`.

### P2
**Puzzle 1: The Bat and Ball**
The ball costs **5 cents (or $0.05)**.

Here is the breakdown:
*   If the ball costs 5 cents, the bat costs $1.05 (which is 1.00 more than the ball).
*   $1.05 + $0.05 = $1.10.

**Puzzle 2: The Machines and Widgets**
It takes **5 minutes**.

Here is the logic:
*   If 5 machines make 5 widgets in 5 minutes, that means **1 machine makes 1 widget in 5 minutes**.
*   Therefore, 100 machines will each make 1 widget in 5 minutes, resulting in 100 widgets in the same amount of time. They work in parallel, not sequentially.

### P3
I'm being serious, man, we can't wait any longer.

A tradução em inglês captura a urgência e informalidade do original, mas a escolha de termos como "man" é necessária para replicar a mesma intimidade e firmeza do "cara" em português.

## Failures
- Prebuilt llama.cpp release zip: **failed**. `gh api repos/ggml-org/llama.cpp/releases/latest` -> `HTTP 403 GitHub access to this repository is not enabled for this session`; `https://github.com/ggml-org/llama.cpp/releases/latest` -> 403; `releases.atom` -> `This GitHub API path is not available: sessions are bound to their configured repositories.` Worked around by building from source (git clone over the read-only proxy).
- Official `Qwen/Qwen3.5-9B-GGUF` repo does not exist (`{"error":"Invalid username or password."}`); used `unsloth/Qwen3.5-9B-GGUF`.
- `/usr/bin/time -v` not installed; used rusage via `wait4` instead.
- First attempt used `llama-cli`, which does not report TTFT; I switched to `llama-server` streaming. The P2 `llama-cli` log is kept as `p2_cli_crosscheck.log`. No model errors or crashes occurred in the final runs (server logs `pN.server.log`).
- Model-quality failures: P1 ring starts empty; P3 explanation garbled/off-task. Model card has no release-date sentence.
- Raw per-prompt logs are named `pN.log` (raw SSE stream), not llama-cli text.
- Model file and llama.cpp binaries live in `/tmp/bq/` outside the repo and are not committed.
