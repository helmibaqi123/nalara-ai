// Judul halaman aplikasi. Satu komponen agar ukuran dan jarak semua judul halaman sama.
export type PageTitleViewProps = { title: string; description?: string };

export function PageTitleView({ title, description }: PageTitleViewProps) {
  return (
    <header>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
      {description && <p className="mt-1.5 text-base text-muted">{description}</p>}
    </header>
  );
}
