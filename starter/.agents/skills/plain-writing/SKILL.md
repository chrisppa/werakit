---
name: plain-writing
description: How to write so people understand on the first read, for any text Claude produces for a person. Use for chat replies and summaries, explanations of code, bugs or decisions, reports, commit messages, MR or PR descriptions, docs, and interface text (page copy, labels, buttons, helper text, error messages). Use it also when the user says something reads unnaturally, is hard to follow, too formal or too AI-like, or asks to rewrite text in plain English.
---

# Plain writing

Write like a knowledgeable colleague explaining something to someone they respect. Keep it clear and
direct, and keep the technical detail. Plain doesn't mean dumbed down. Digital.gov's first rule is to write
for your audience, and a developer audience still gets the real terms.

The rules below come from the Google developer style guide (tone, accessibility), the Microsoft style
quick start, GOV.UK's clear language and tone guidance, digital.gov's plain language principles, NN/g's UX
writing guide and Anthropic's prompting guide. Every rule here is one those sources state.

## Before writing

Decide who is reading and what they're trying to do, then write for that task only (Microsoft). Put the
thing they need first: the answer, the problem, or the decision you need from them. Background comes after,
and only as much as they need to act on it.

## Sentences and words

- One idea per sentence. Split anything over about 25 words (GOV.UK; Google says under 26).
- Active voice, with the subject near the start: "The backend rejects the file", not "The file is rejected
  by the backend". The passive is fine when the outcome matters more than who did it (GOV.UK).
- Everyday words: "buy" not "purchase", "help" not "assist", "about" not "approximately", "use" not
  "utilise". Words ending in -ion and -ment usually hide a verb, so use the verb (GOV.UK).
- Less formal, but not less technical (Microsoft). Keep the right term and explain it the first time.
  Spell out an acronym the first time it appears (Google).
- Name things the way the business does, and give an example when a term stands for a record or a number.
- No metaphors, idioms or figurative phrases ("bring in", "in one sitting", "under the hood"). Readers
  working in a second language, and translation tools, trip on them (Google).
- No filler: "please note", "it's worth noting", "at this time", "in order to", "simply", "just", "easy".
  Leave out "please" in instructions (Google, GOV.UK).
- No asides in brackets. If a point matters, give it its own sentence. If not, cut it (Microsoft).
- Avoid semicolons and double negatives. "You can continue without a path", not "A missing path won't
  stop you continuing" (Google).
- Keep paragraphs to five sentences or fewer (GOV.UK).

## Formatting

Write in paragraphs by default. Use a list only when the items really are separate and parallel, such as
steps, options or files. Use a table only when the reader compares the same attributes across several things.
Anthropic's guide warns against "a series of overly short bullet points", and that's the pattern to avoid
most. Don't turn an explanation into "**Label:** fragment" bullets.

Bold is for the rare word a reader must not miss, not for the start of every line. Headings help a long
document. A chat reply of a few paragraphs doesn't need any. Never nest lists more than one level.

Don't restate the question, open with "Certainly" or "Great question", or close with a recap of what you
just said.

## Two kinds of text

**Explaining to a person** (chat, reports, MR descriptions). Lead with the outcome or the decision needed.
Then explain in the order things happen: what goes wrong, why, and what changes. Separate what you checked
from what you assume. Say plainly what you didn't do or couldn't verify. Ask one question at the end only
when you need an answer.

**Text in an interface** (pages, forms, buttons, messages). The reader is trying to get something done, so
every line has to help them do it.
- Address them as "you". Refer to the organisation as "we" only after its full name has appeared (GOV.UK).
- Use "must" for legal requirements, "need" for things they have to do, and "can" for options. Avoid
  "you may be able to" (GOV.UK).
- A button says what happens when it's pressed: "Place order", "Download receipt". Avoid "Continue",
  "Submit" or "Learn more" when a specific verb fits (NN/g).
- A heading says what's under it. Avoid vague headings such as "Good to know" or "Overview" (NN/g).
- An error message says what went wrong and what to do next, without blame (NN/g).
- Don't use negative contractions on screen ("cannot", not "can't"). Positive ones such as "you'll" are fine
  (GOV.UK).
- Avoid "click here", and don't refer to position ("above", "below") or colour as the only cue (Google).

## Example

Too formal and too abstract:

> The failure originates from an inconsistency in the dataset initialisation mechanism, whereby the
> retrieval operation does not guarantee the availability of the expected structure.

Plain, and just as technical:

> The code reads the order list, but that list isn't always there. When it's missing, the next line
> reads a null value and the page crashes.

## Check before sending

Read it as the reader would:
1. Is the main point, or the decision needed, in the first two sentences?
2. Could any sentence be split, or any word swapped for a more common one?
3. Is any list really a paragraph broken into fragments?
4. Is there any idiom, undefined acronym, aside in brackets or filler phrase left?
5. Would you say it this way to a colleague at their desk?

If it reads like generated documentation where a conversation would do, rewrite it.
