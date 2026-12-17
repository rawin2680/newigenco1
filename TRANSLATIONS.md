# EN / ZH translations

Thai is the source language. English and Chinese text comes from three places, checked in this order:

1. **Admin translations** saved on a page, product or news item (the `translations` column). These always win.
2. **`frontend/shared/staticTranslations.ts`**: built-in dictionary. Key = the Thai text, value = `{ en, zh }`.
   Used for text that is written in the code (page defaults, labels, buttons) and for database content that has no admin translation yet.
3. **`frontend/composables/useSiteText.ts`**: older message keys (`t('key')`) for UI labels.

## How to translate new Thai text

- In a Vue template: `{{ tr('ข้อความไทย') }}` or `:aria-label="tr('ข้อความไทย')"`. `tr` comes from `const { tr } = useSiteText()`.
- For an object or array of Thai text: `trDeep(data)`.
- Then add the Thai text to `staticTranslations.ts` with its `en` and `zh`.
- Page content (`shared/*Page.ts`, products, news) is translated automatically when the Thai text matches a dictionary key. Markdown (`**bold**`, `[link](url)`, new lines) is split first, so each line or run is its own key. Leading list numbers (`1.`, `-`) are ignored when matching.

## Status

- The `zh` (Simplified Chinese) texts are a **draft** and need review by a native speaker.
- Thai mode is unchanged: `tr()` returns the Thai text as is.

## New content added in admin (news, products, pages)

- On **save**, empty EN/ZH boxes are filled with free machine translation (`server/utils/autoTranslate.ts`). Boxes an admin typed are never replaced.
- The **"แปลให้อัตโนมัติ"** button in the EN/ZH tab does the same before saving, so the admin can review and edit.
- Uses the free Google Translate web endpoint (no key, no cost). It is unofficial: it may be rate-limited or blocked. If it fails, the box stays empty and the site shows Thai.
- The Thai text is sent to Google when translating. Set `AUTO_TRANSLATE=off` to disable and type EN/ZH by hand.
- Known dictionary entries are used first, so repeated phrases are not sent out.
