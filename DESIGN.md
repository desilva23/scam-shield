# Design

**Mode:** Operate. The reader came to get a job done, so the page is a working tool first. Layout and controls are standard; the visual world adds only type, palette, density and one signature move.

## World: security print

Indians learn to spot a fake banknote from RBI's "know your banknote" diagrams, where numbered callouts point at each security feature. Scam Shield borrows that: checking a message is reading a specimen for the marks of a forgery.

- **Signature move: the specimen.** The checked text is shown as a specimen, with each flagged phrase highlighted and tagged with a numbered marker. The numbers match the red-flag list, so every reason points at its evidence.
- **Palette:** a pale, cool cheque-paper ground; intaglio blue-black ink for text and the header band; one teal-blue accent for actions. Four level colours (green, amber, orange, red) are used only where they carry the verdict, always beside the level's name and its own icon shape.
- **Material:** a microprint line under the header, as on a cheque, and a fine diagonal security hatch behind the specimen. Nothing else is decorative.
- **Type:** Atkinson Hyperlegible Next for everything, and Atkinson Hyperlegible Mono for web addresses. The face was designed so that confusable characters (l, I and 1; O and 0) look different, which is the point when the reader has to see `amaz0n`. It also helps older readers.
- **Scale:** fixed rem steps at a 1.2 ratio. Body text is 1.0625rem, because many readers are checking on a phone.
- **Motion:** one moment. The marker on the risk scale slides to its score when a verdict appears. It is off under `prefers-reduced-motion`.
- **Themes:** light by default, following the reading scene. Dark follows `prefers-color-scheme`. Both support `prefers-contrast: more` and `forced-colors`.

## Layout

- **Desktop:** the checker form sits on the left and stays visible; the result sits on the right.
- **Phone:** the form comes first and the result follows. Focus moves to the verdict when it arrives.
- **Before the first check:** the result area teaches what Scam Shield looks for, rather than sitting empty.
