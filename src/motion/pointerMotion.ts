export const pointerMotionEnabled = ({
  finePointer,
  reducedMotion,
}: {
  finePointer: boolean
  reducedMotion: boolean
}): boolean => finePointer && !reducedMotion
