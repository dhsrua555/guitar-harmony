# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary (confirmed by the owner, 2027-01-02): people just starting an instrument (guitar, bass, keyboard, drums or voice) with little or no music theory. They sit with the instrument in their hands, the phone or laptop propped up in front of them, and have ten to thirty minutes. They do not know the words (chord, scale, triad) yet.
Secondary: band members preparing songs, and players who want to understand why chords work. They can still reach everything.

## Product Purpose
A free Korean website that lets someone play music within seconds of opening it, and then explains what they just played. Success: a beginner opens it, picks an instrument, presses one button and is playing along with a real backing track on the same screen; then comes back for the next lesson.

First action (confirmed by the owner): **play something**. The first screen lets the visitor pick an instrument, press one button, and play along with chords and a backing track without leaving that screen.

## Positioning
Five instruments share one harmony engine. The same chord is shown the way each player needs it (guitar fingering, bass fret, piano keys, drum pattern, sung note), sounds with recorded instruments, and can be played over a live backing band in any key.

## Operating Context
- Used with an instrument in both hands: reading distance is longer than usual, and the next tap has to be easy to hit.
- Devices: phone upright and sideways, a foldable opened to about 690 x 700-829, laptop 1366 x 700 and up.
- Live site: GitHub Pages, plain static files, no build step, no account. Progress is stored in the browser only.

## Capabilities and Constraints
- Content to keep, all of it: beginner courses for five instruments, 143 technique exercises, 53 chord types, scales and modes, progressions, licks, reharmonisation, song analyses, glossary, ear training, rhythm and metronome, tuner, backing track, melody-to-chord, harmony stacking, chord finder, search, settings, bug report.
- Keep the theory, audio and data code (js/theory, js/audio, js/data) and every saved-progress key and every existing link address.
- In js/audio only the moment when recordings are downloaded may change (after play is pressed, during the count-in). How sounds are made, mapped and scheduled stays.
- **No page scrolls.** Every screen fits at every size above. Overflow goes into tabs or another page; text is never shrunk below comfortable reading size, nothing is clipped, and inner scroll boxes are not used.
- A control and the result it changes are always on the same screen.
- Language: Korean, with the words players really use in rehearsal rooms (코드, 스케일, 백킹 트랙), textbook words in brackets the first time.
- Solfege is fixed-do (C = 도). Sound, sheet and lyrics must always show the same note.
- No streaks or rankings. Only the listening quiz and the tapping practice show a result of the run just played. No source citations on technique exercises.
- Sheet music is drawn by VexFlow 4.

## Problems measured on the old site (2027-01-01, 75 addresses)
- 41 (laptop) and 38 (phone) first screens show nothing to look at, play or open.
- Filters for progressions and licks sit on page 1 while the results are on page 2.
- 337 screens to flip through on a phone; the home page alone is 7.
- 8 top menus, 5 of them instruments with nearly the same items, although the site already remembers the visitor's instrument.
- Five different "what to do next" devices.
- First visit downloads 3.3 MB, 2.0 MB of it recordings fetched before play is pressed.

## Brand Commitments
- Korean name: 밴드 & 화성학.
- The look is **Liquid Glass** (the owner's words, 2027-01-02: "리퀴드 글라스 스타일로 해줘").
- Nothing from the old look is binding (confirmed by the owner): colours, type, logo, drawings and layout may all change.

## Evidence on Hand
Real content in js/data and js/theory, recorded instrument samples in audio/samples. No testimonials, user numbers or reviews exist; do not invent any.

## Product Principles
1. Sound first, words after.
2. The first screen of every page already shows the thing the visitor came for.
3. One next step, never five.
4. The chosen instrument changes the page; the visitor does not have to find the right menu.
5. Everything deep stays reachable, one step further in.

## Accessibility & Inclusion
- Meaning is never carried by colour alone (intervals, difficulty).
- Keyboard use, visible focus, reduced motion, left-handed mode.
