/** Mirrors the call app's choices (BwithU-new-speed/web/src/config/companion.ts). Ids and order must match. */

/** `lead` and `more` together are the app's tagline_<id> (BwithU-new-speed/web/src/i18n/messages.ts). */
export type Face = { id: string; name: string; image: string; lead: string; more: string }

// Aiko first, as in the app's character picker.
export const FACES: Face[] = [
  { id: 'aiko', name: 'Aiko', image: '/faces/hd/aiko.webp', lead: 'The clear-headed coach.', more: 'Calm, practical, one step at a time.' },
  { id: 'maya', name: 'Maya', image: '/faces/hd/maya.webp', lead: 'The warm listener.', more: 'Kind, calm, and she remembers the little things.' },
  { id: 'elena', name: 'Elena', image: '/faces/hd/elena.webp', lead: 'The curious one.', more: 'Big questions, honest takes, a dry sense of humour.' },
  { id: 'zara', name: 'Zara', image: '/faces/hd/zara.webp', lead: 'The fun one.', more: 'Quick-witted, upbeat, great at turning a bad day around.' },
]

export type LanguageId = 'en' | 'hi' | 'es'

/** The languages a call can be in, as the app labels them. */
export const LANGUAGES: { id: LanguageId; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिंदी · Hinglish' },
  { id: 'es', label: 'Español' },
]

/**
 * Each companion's own voice introducing themselves, made with the same voices a real call uses
 * (BwithU-new-speed/server/scripts/make_voice_samples.py). Files: public/voices/characters/<id>-<lang>.mp3.
 */
export const voiceSample = (id: string, lang: LanguageId) => `/voices/characters/${id}-${lang}.mp3`

/** Rounded length of each sample in seconds (ffprobe on public/voices/characters, 6 Dec 2026: English re-recorded with the call's Pocket TTS voices). Shown before playing. */
export const SAMPLE_SECONDS: Record<string, Record<LanguageId, number>> = {
  aiko: { en: 5, hi: 6, es: 6 },
  maya: { en: 3, hi: 5, es: 5 },
  elena: { en: 5, hi: 6, es: 6 },
  zara: { en: 5, hi: 6, es: 7 },
}

/** The one-line hint under the language picker, as the app words it (hint_<id>). */
export const LANGUAGE_HINT: Record<LanguageId, string> = {
  en: 'Talk in English',
  hi: 'Hindi, with English words mixed in',
  es: 'Talk in Spanish',
}

/** What each voice sample says (same text as make_voice_samples.py), shown as the caption while it plays. */
export const GREETING: Record<string, Record<'en' | 'hi', string>> = {
  aiko: { en: 'Hi, I’m Aiko. What’s one thing you want to get done today? Let’s figure it out.', hi: 'हाय, मैं Aiko हूँ। आज कौन सा एक काम पूरा करना है? चलो, साथ में plan करते हैं।' },
  maya: { en: 'Hi, I’m Maya. I’m all ears, so tell me, how was your day?', hi: 'हाय, मैं Maya हूँ। आज का दिन कैसा रहा? आराम से बताओ, मैं सुन रही हूँ।' },
  elena: { en: 'Hey, I’m Elena. What’s been on your mind lately? I’m curious.', hi: 'हाय, मैं Elena हूँ। आजकल दिमाग में क्या चल रहा है? मुझे सच में जानना है।' },
  zara: { en: 'Hey you! I’m Zara. Okay, give me the best and worst part of your day. Go!', hi: 'अरे hello! मैं Zara हूँ। चलो, आज का best और worst moment बताओ, जल्दी!' },
}
