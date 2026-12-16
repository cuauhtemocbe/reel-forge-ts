import { z } from "zod";

/** Modo de corrida de `pnpm generate`: `all` (default, TTS + plan + render), `audio`
 * (solo TTS, no renderiza) o `video` (reusa el TTS cacheado de una corrida anterior,
 * salta ElevenLabs y solo rehace plan de edición + render). */
export const GenerateModeSchema = z.enum(["all", "audio", "video"]);
export type GenerateMode = z.infer<typeof GenerateModeSchema>;

/** Transición de entrada de una escena hacia la siguiente imagen. */
export const TransitionTypeSchema = z.enum([
  "fade",
  "slide-left",
  "slide-right",
  "wipe-left",
  "wipe-right",
  "none",
]);
export type TransitionType = z.infer<typeof TransitionTypeSchema>;

/** Presets de Ken Burns (zoom/pan) — enum cerrado en vez de valores numéricos libres
 * para que lo que decide Claude (rango de movimiento por escena) siempre sea válido
 * y visualmente razonable al mapearse a interpolate() en el composition. */
export const KenBurnsPresetSchema = z.enum([
  "zoom-in",
  "zoom-out",
  "pan-left",
  "pan-right",
  "pan-up",
  "pan-down",
  "zoom-in-pan-left",
  "zoom-in-pan-right",
]);
export type KenBurnsPreset = z.infer<typeof KenBurnsPresetSchema>;

/** Una escena del plan de edición: una imagen, su duración y su tratamiento visual. */
export const SceneSchema = z.object({
  imageFile: z.string().min(1),
  durationInSeconds: z.number().min(1).max(15),
  transition: TransitionTypeSchema,
  kenBurns: KenBurnsPresetSchema,
});
export type Scene = z.infer<typeof SceneSchema>;

/** Salida esperada de Claude Code CLI: el plan de edición completo del reel. */
export const EditPlanSchema = z.object({
  scenes: z.array(SceneSchema).min(1),
});
export type EditPlan = z.infer<typeof EditPlanSchema>;

/** Escena de un `editPlan.json` de override manual: transición y Ken Burns fijos elegidos
 * a mano en vez de por Claude, más un peso relativo — `resolveEditPlanOverride` reparte
 * la duración real del audio entre escenas proporcionalmente a estos pesos. */
export const SceneOverrideSchema = z.object({
  imageFile: z.string().min(1),
  weight: z.number().positive(),
  transition: TransitionTypeSchema,
  kenBurns: KenBurnsPresetSchema,
});
export type SceneOverride = z.infer<typeof SceneOverrideSchema>;

/** `editPlan.json` opcional en la carpeta de input: si existe, `generate.ts` lo usa en vez
 * de invocar a Claude Code CLI para decidir el plan de edición. */
export const EditPlanOverrideSchema = z.object({
  scenes: z.array(SceneOverrideSchema).min(1),
});
export type EditPlanOverride = z.infer<typeof EditPlanOverrideSchema>;

/** Timestamp de una palabra dentro del audio de voz generado por TTS. */
export const WordTimestampSchema = z.object({
  word: z.string(),
  start: z.number().nonnegative(),
  end: z.number().nonnegative(),
});
export type WordTimestamp = z.infer<typeof WordTimestampSchema>;

/** Resultado del paso de TTS: audio generado + alineación palabra por palabra. */
export const TtsResultSchema = z.object({
  audioPath: z.string(),
  durationInSeconds: z.number().positive(),
  words: z.array(WordTimestampSchema),
});
export type TtsResult = z.infer<typeof TtsResultSchema>;

/** Escena ya resuelta a una ruta de archivo absoluta, lista para Remotion. */
export const ResolvedSceneSchema = SceneSchema.extend({
  imagePath: z.string(),
});
export type ResolvedScene = z.infer<typeof ResolvedSceneSchema>;

/** `outro.json` opcional en la carpeta de input: tarjeta final de marca (logo + bullets +
 * CTA) que se agrega después de la última escena. `logo` es el nombre de archivo dentro de
 * la carpeta del reel (no de `images/` — no es una escena, es un asset de marca aparte).
 * Este texto es puramente visual: nunca se manda a ElevenLabs ni forma parte del guion. */
export const OutroConfigSchema = z.object({
  logo: z.string().min(1),
  /** Handle/nombre de marca opcional (ej. "@elmurotex") — si está presente, se muestra
   * junto al logo como bug persistente durante las escenas principales (ver Watermark.tsx),
   * no solo en la tarjeta final. */
  handle: z.string().min(1).optional(),
  bullets: z.array(z.string().min(1)).min(1),
  cta: z.string().min(1),
  ctaUrl: z.string().min(1),
  durationInSeconds: z.number().min(1).max(15),
});
export type OutroConfig = z.infer<typeof OutroConfigSchema>;

/** `OutroConfig` ya resuelto a una ruta de archivo servible por Remotion, listo para la
 * composition. */
export const OutroSchema = OutroConfigSchema.omit({ logo: true }).extend({
  logoSrc: z.string(),
});
export type Outro = z.infer<typeof OutroSchema>;

/** Video de fondo (`video.mp4` en la carpeta de input): reemplaza a las escenas de imagen
 * con Ken Burns. Se reproduce mudo — el audio del reel es siempre la voz de TTS. La
 * composition calcula `playbackRate` (ver videoFit.ts) para que el video termine junto con
 * la narración; el pipeline solo pasa la ruta. */
export const BackgroundVideoSchema = z.object({
  src: z.string().min(1),
  playbackRate: z.number().positive().optional(),
});
export type BackgroundVideo = z.infer<typeof BackgroundVideoSchema>;

/** Input props que recibe la composition de Remotion. Necesita escenas de imagen o un
 * video de fondo (uno de los dos). */
export const ReelPropsSchema = z
  .object({
    scenes: z.array(ResolvedSceneSchema),
    audioSrc: z.string(),
    words: z.array(WordTimestampSchema),
    fps: z.number().int().positive(),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    outro: OutroSchema.optional(),
    backgroundVideo: BackgroundVideoSchema.optional(),
  })
  .refine((props) => props.scenes.length > 0 || props.backgroundVideo !== undefined, {
    message: "Se necesita al menos una escena o un video de fondo.",
    path: ["scenes"],
  });
export type ReelProps = z.infer<typeof ReelPropsSchema>;
