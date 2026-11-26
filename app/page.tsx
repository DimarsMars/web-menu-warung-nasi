import Image from "next/image";
import { Suspense } from "react";
import { supabase } from "@/lib/supabase";
import MenuList from "@/components/MenuList";
import type { Menu } from "@/lib/types";

// Komponen async yang mengambil data menu dari Supabase
async function MenuSection() {
  const { data: menus, error } = await supabase
    .from("menus")
    .select("*")
    .order("kategori", { ascending: true })
    .order("nama", { ascending: true });

  const daftarMenu: Menu[] = menus ?? [];

  if (error) {
    return (
      <div className="border border-dashed border-[color:var(--color-rule)] py-16 text-center">
        <p className="font-bold text-[color:var(--color-ink)]">
          Gagal memuat menu
        </p>
        <p className="mt-1 text-base text-[color:var(--color-muted)]">
          Terjadi kendala koneksi. Muat ulang halaman.
        </p>
      </div>
    );
  }

  return <MenuList menusAwal={daftarMenu} />;
}

// Skeleton loading: pola sama dengan papan menu, bergerak pelan
function MenuSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-6 h-11 w-64 animate-pulse bg-[color:var(--color-paper-3)] motion-reduce:animate-none" />
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b border-[color:var(--color-rule)] pb-3"
          >
            <div className="h-16 w-16 animate-pulse bg-[color:var(--color-paper-3)] motion-reduce:animate-none" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 animate-pulse bg-[color:var(--color-paper-3)] motion-reduce:animate-none" />
              <div className="h-3 w-1/3 animate-pulse bg-[color:var(--color-paper-2)] motion-reduce:animate-none" />
            </div>
            <div className="h-4 w-20 animate-pulse bg-[color:var(--color-paper-3)] motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-[color:var(--color-paper)]">
      {/* Nav satu baris: wordmark kiri, jam kanan */}
      <header className="sticky top-0 z-[var(--z-sticky-nav)] border-b border-[color:var(--color-rule)] bg-[color:var(--color-paper)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <div className="flex min-w-0 items-center gap-3">
            {/* Logo, ganti public/logo.svg dengan logo warung */}
            <Image
              src="/logo.svg"
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 shrink-0"
              priority
            />
            <p className="font-display min-w-0 truncate text-lg font-semibold text-[color:var(--color-ink)] sm:text-xl">
              Warung Nasi Solo Pak Umar
            </p>
          </div>
          <p className="hidden shrink-0 text-sm text-[color:var(--color-ink-2)] sm:block">
            Buka setiap hari, 09.00 sampai 21.00 WITA
          </p>
          <p className="shrink-0 text-sm text-[color:var(--color-ink-2)] sm:hidden">
            09.00 sampai 21.00
          </p>
        </div>
      </header>

      {/* Hero Banner: nama, satu kalimat, jumlah menu ready asli diisi MenuList */}
      <section className="border-b border-[color:var(--color-rule)] bg-[color:var(--color-paper-2)]">
        <div className="mx-auto flex min-h-[52vh] max-w-5xl flex-col justify-center px-4 py-14 sm:py-20">
          <h1 className="font-display max-w-3xl text-4xl font-semibold leading-[1.05] text-[color:var(--color-ink)] sm:text-6xl">
            Menu hari ini, ditulis ulang setiap hari.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-[color:var(--color-ink-2)]">
            Yang ready pagi ini ada di papan.
          </p>
        </div>
      </section>

      {/* Papan menu */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:py-24">
        <Suspense fallback={<MenuSkeleton />}>
          <MenuSection />
        </Suspense>
      </section>

      {/* Colophon */}
      <footer className="mx-auto max-w-5xl px-4 pb-12">
        <div className="border-t border-[color:var(--color-rule)] pt-6">
          <p className="text-sm font-bold text-[color:var(--color-ink-2)]">
            Warung Nasi Solo Pak Umar. Daftar menu diperbarui langsung dari
            dapur, realtime.
          </p>
        </div>
      </footer>
    </main>
  );
}
