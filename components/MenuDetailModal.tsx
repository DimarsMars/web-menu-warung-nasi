"use client";

import Image from "next/image";
import { useEffect } from "react";
import { formatRupiah, type Menu } from "@/lib/types";

interface MenuDetailModalProps {
  menu: Menu;
  onClose: () => void;
}

export default function MenuDetailModal({ menu, onClose }: MenuDetailModalProps) {
  // Kunci scroll body saat modal terbuka
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Tutup dengan tombol Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const hurufAwal = menu.nama.trim().charAt(0).toUpperCase();

  return (
    <div
      className="fixed inset-0 z-[var(--z-modal)] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${menu.nama}`}
    >
      {/* Backdrop — lebih gelap agar halaman di belakang tidak menyatu */}
      <div
        className="absolute inset-0 bg-[color:var(--color-warung-hijau-tua)]/70"
        onClick={onClose}
      />

      {/* Panel: bottom sheet di ponsel, dialog di desktop; turun sedikit agar nav tetap terlihat.
          Tanpa animasi entry: animasi CSS pada elemen interaktif mengganggu hit-testing tap di iOS. */}
      <div className="relative mb-14 flex max-h-[78vh] w-full max-w-md flex-col border border-[color:var(--color-ink)] bg-[color:var(--color-paper)] sm:mb-0 sm:mx-4">
        {/* Foto */}
        <div className="relative aspect-[16/10] max-h-[32vh] w-full shrink-0 bg-[color:var(--color-paper-2)]">
          {menu.foto_url ? (
            <Image
              src={menu.foto_url}
              alt={menu.nama}
              fill
              sizes="(max-width: 640px) 100vw, 448px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="font-display text-6xl font-semibold text-[color:var(--color-paper-3)]">
                {hurufAwal}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail menu"
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center border border-[color:var(--color-paper)] bg-[color:var(--color-ink)] text-xl font-bold leading-none text-[color:var(--color-paper)] transition-colors duration-[var(--dur-short)] hover:bg-[color:var(--color-warung-hijau-muda)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-focus)]"
          >
            ×
          </button>
        </div>

        {/* Isi */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <p
            className={`text-sm font-bold ${
              menu.is_ready
                ? "text-[color:var(--color-ready)]"
                : "text-[color:var(--color-habis)]"
            }`}
          >
            {menu.is_ready ? "Ready sekarang" : "Habis, kembali besok"}
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold leading-tight text-[color:var(--color-ink)]">
            {menu.nama}
          </h2>
          <p className="tabular mt-2 text-2xl font-bold text-[color:var(--color-ink)]">
            {formatRupiah(menu.harga)}
          </p>
          {menu.kategori && (
            <p className="mt-1 text-sm text-[color:var(--color-ink-2)]">
              Kategori: {menu.kategori}
            </p>
          )}

          {menu.deskripsi && (
            <p className="mt-4 border-t border-[color:var(--color-rule)] pt-4 text-base leading-relaxed text-[color:var(--color-ink-2)]">
              {menu.deskripsi}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
