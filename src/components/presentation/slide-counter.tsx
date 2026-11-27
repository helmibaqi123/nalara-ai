export function SlideCounter({ slide, totalSlides }: { slide: number; totalSlides: number }) {
  return (
    <div className="inline-flex min-h-11 items-center rounded-full bg-white/10 px-5 py-2 text-base font-semibold tracking-tight text-white/95 backdrop-blur-xs">
      Slide {slide} / {totalSlides}
    </div>
  );
}
