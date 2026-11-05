---
name: iara-learning-experience
description: Use when building or changing the student learning experience of IARA EDU — the Central de Estudos (/Study), quiz/activity screens (PlayActivity, ChallengeModal), accessibility (Leitura fácil, áudio, teclado), or study progress. Loads when editing src/lib/study.js, src/lib/speech.js, src/pages/StudyHub.jsx, or when the user mentions "Central de Estudos", "desafio do dia", "leitura fácil", "acessibilidade", "áudio", "quiz" or "explicação". Synthesizes patterns from anthropics/skills (frontend-design, webapp-testing) and education MCP servers.
---

# IARA Learning Experience

Design rules for the student-facing learning layer. The goal is a study flow that a 10-year-old can use alone: one clear action per screen, immediate feedback, a way to *understand* the answer (not just see the score), and no dead ends.

## Sources this skill distills

- `anthropics/skills` → `frontend-design`: intentional visual hierarchy, expressive but readable type, motion with purpose.
- `anthropics/skills` → `webapp-testing`: test the real rendered page, not only units; verify keyboard and empty states.
- `punkpeye/awesome-mcp-servers` Education/Knowledge sections: content is fetched from a curated bank; explanations and mastery tracking beat random trivia.
- Context7/Playwright MCPs (see `opencode.json`): up-to-date library docs and real browser verification.

## Non-negotiables

1. **Question bank is the single source of truth.** Content lives in `src/game/worldContent.js` (`QUESTIONS`, `SUBJECT_QUESTIONS`, `SUBJECT_STATIONS`). Never duplicate question text in a page.
2. **Always filter by the student's grade.** Use `poolForLevel(pool, user.grade_level, min)` from `worldContent.js` (levels: `SERIE_LEVEL`). A 6º ano student must never receive a 3ª série EM question. Fallback level: `6_ano_fund`.
3. **Question shape is fixed:** `{ cat, q, opts: [string x4], a: number, explica?: string }`. `a` is the 0-based correct index. Shuffle only at runtime.
4. **Rewards go through the economy.** XP/coins via `awardReward(email, 'WORLD_COLLECT', { extraXp, extraCoins })`; missions via `trackMissionProgress`; never mutate `user` directly. Call `refreshUser()` after awarding.
5. **Local progress never blocks the lesson.** Study stats persist in `localStorage` under `iara_study_stats_<email>` via `src/lib/study.js`. If storage throws, continue silently.
6. **Every quiz answer is explainable.** On a wrong answer show the correct option text plus `tipFor(question, subjectId)` (`question.explica` → `TIPS[cat]` → `TIPS[subjectId]` → generic). Never show only "errou".

## The Central de Estudos (/Study)

`src/pages/StudyHub.jsx` + `src/lib/study.js`. Three phases: `home` → `playing` → `summary`.

- **Home:** grade badge, overall accuracy, Desafio do dia (5 mixed questions, deterministic per student+day via `dailyQuestions(email, level)`), size selector (5/10/15), subject cards with per-subject mastery.
- **Playing:** progress + streak, question with `🔊 Ouvir` (`speakQuestion`), options A–D, feedback block with correct answer + tip, `🔊 Leitura automática` opt-in (persisted as `iara_study_autoread`).
- **Summary:** score ring, XP/coins, level-up badge, "Revisar o que errou" list with the correct answer and tip, actions (treinar de novo / trocar matéria / relatório).

Keep `start()`, `answer()`, `finish()` and `reset()` as the only state transitions. `finish()` must record the session once and award once.

## Accessibility contract

- **Audio:** `src/lib/speech.js` (Web Speech API, pt-BR, no key/server). Always guard with `speechSupported()`. Provide an explicit button because browsers require a user gesture. Call `stopSpeaking()` when changing question, leaving the page, or unmounting.
- **Keyboard:** `1–4` pick an option, `Enter` confirms/advances. Ignore events from `INPUT/TEXTAREA/SELECT`. Show the shortcut hint under the card.
- **Leitura fácil:** the global toggle in `src/components/AppLayout.jsx` sets `html.easy-read` and persists `iara_easy_read`. Styles live in `src/index.css` (larger base font, spacing, stronger muted text, bigger tap targets). New UI must not break at 18px base.
- **Reduced motion:** respect `prefers-reduced-motion` (already handled globally in `index.css`). Do not reintroduce long mandatory animations.
- **Touch targets:** buttons at least ~40px tall; option cards are full-width on mobile.
- **`aria-live="polite"`** on the feedback region; `aria-pressed` on toggles; `aria-label` on icon-only buttons.

## Visual language

- Playful but calm: rounded-2xl/3xl cards (`card-playful`), gradient only for the primary action or subject identity, never behind body text.
- One dominant call to action per screen. Secondary actions use outline/secondary variants.
- Color carries meaning consistently: emerald = correct, rose = wrong, amber = attention/reward, primary violet = navigation.
- Copy is short, second person, Portuguese (pt-BR), no jargon. Numbers and units always visible (e.g. "5 questões", "+10 XP").
- Never block the student on a modal to explain a basic action; put the explanation inline.

## Implementing a new study screen — checklist

- [ ] Pool built with `buildPool(subjectId, level)` / `poolForLevel`.
- [ ] Empty pool handled with a friendly state (não "tela branca").
- [ ] Every answer reveals correctness + correct text + tip.
- [ ] Audio button + `stopSpeaking()` on transition/unmount.
- [ ] Keyboard 1–4 / Enter (when there are options).
- [ ] Progress persisted locally (and cloud reward only through the economy).
- [ ] Works with Leitura fácil ON and with keyboard only.
- [ ] `npm run build` passes; hard refresh when testing production.

## Verification

1. `npm run build` (Vite) — no import or JSX errors.
2. Open `/Study` in the preview/production build:
   - start Desafio do dia, answer with keys `1–4`, advance with `Enter`;
   - deliberately answer wrong and confirm the correct answer + tip appear;
   - toggle `🔊 Leitura automática` and reload (persists);
   - toggle Leitura fácil and confirm text/spacing change and survive reload;
   - finish and confirm XP/coins change once and "Revisar o que errou" is populated.
3. Use Playwright MCP when available for the same flow; capture console errors.

## Pitfalls

- `speechSynthesis` voices load asynchronously; `pickVoice()` may return null on the first call — that is fine, the browser uses the default pt-BR voice.
- Do not set `autoRead` default ON: autoplay policies and classroom noise make it hostile.
- Deterministic daily challenge must not depend on `Math.random`; use the seeded shuffle in `study.js`.
- `PlayActivity` options are objects `{ id, text }`, while world bank options are strings. Keep the two normalizers (`isQuestionCorrect`, `speakQuestion`) aware of both shapes.
- Do not rename `SUBJECT_QUESTIONS` keys: they are used by `SUBJECT_STATIONS`, the arena and study metadata.
