/** Photo shapes on the Projects page. Admin crops to exactly these, so nothing is zoomed. */
export type ProjectImageShape = 'landscape' | 'portrait';

export function projectPhotoRatio(shape?: ProjectImageShape): '7:5' | '2:3' {
  return shape === 'portrait' ? '2:3' : '7:5';
}
