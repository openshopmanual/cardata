/**
 * Components that Learn articles can place in their text by name, on their own line in the
 * MDX (no import): the interactive animations, and <YouTube url="…" title="…" />.
 * Add new ones here.
 */
import YouTube from "../YouTube.astro";
import JumpStart from "./JumpStart.astro";
import RegenBraking from "./RegenBraking.astro";
import RotaryEngine from "./RotaryEngine.astro";
import Transmissions from "./Transmissions.astro";

export const learnComponents = { RotaryEngine, RegenBraking, Transmissions, JumpStart, YouTube };
