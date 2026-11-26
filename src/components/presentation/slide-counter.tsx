export function SlideCounter({ slide, totalSlides }: { slide: number; totalSlides: number }) {
  return (
    <div className="inline-flex min-h-9 items-center rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-tight text-white/95 backdrop-blur-xs">
      Slide {slide} / {totalSlides}
    </div>
  );
}
