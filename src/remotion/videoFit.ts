/** Segundos extra de video después de la última palabra, para que el reel no corte seco. */
export const END_PADDING_SECONDS = 0.5;

const MIN_PLAYBACK_RATE = 0.5;
const MAX_PLAYBACK_RATE = 2;

/**
 * Velocidad de reproducción para que un video de fondo dure lo mismo que la narración
 * (+ colchón final). >1 acelera, <1 enfría. Se limita a [0.5, 2] para que el movimiento
 * siga viéndose natural aunque el guion y el video difieran mucho en duración.
 */
export function fitPlaybackRate(videoSeconds: number, audioSeconds: number): number {
  if (!(videoSeconds > 0) || !(audioSeconds > 0)) {
    throw new Error(
      `Duraciones inválidas: video=${videoSeconds}s, audio=${audioSeconds}s (deben ser > 0).`,
    );
  }
  const raw = videoSeconds / (audioSeconds + END_PADDING_SECONDS);
  return Math.min(MAX_PLAYBACK_RATE, Math.max(MIN_PLAYBACK_RATE, raw));
}
