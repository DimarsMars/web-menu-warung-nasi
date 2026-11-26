"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { formatRupiah, type Menu } from "@/lib/types";

interface MenuDetailModalProps {
  menu: Menu;
  onClose: () => void;
}

// Ambang geser-ke-bawah untuk menutup
const AMBANG_TUTUP = 120;
// Kecepatan geser (px per ms) yang dianggap "diyelsat"
const VELOCITAS_TUTUP = 0.5;

export default function MenuDetailModal({ menu, onClose }: MenuDetailModalProps) {
  // Entry: false = panel masih di bawah layar, lalu dianimasikan naik
  const [shown, setShown] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef<number | null>(null);
  const dragLastDy = useRef(0);
  const dragStartTime = useRef(0);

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

  // Slide-up: setelah frame pertama, naikkan panel (transisi transform)
  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // ===== Geser ke bawah untuk menutup (gaya bottom sheet) =====

  function mulaiDrag(e: React.TouchEvent) {
    dragStartY.current = e.touches[0].clientY;
    dragLastDy.current = 0;
    dragStartTime.current = Date.now();
    // Matikan transisi saat dipegang agar panel mengikuti jari
    if (panelRef.current) panelRef.current.style.transition = "none";
  }

  function gerakDrag(e: React.TouchEvent) {
    if (dragStartY.current == null || !panelRef.current) return;
    const dy = Math.max(0, e.touches[0].clientY - dragStartY.current);
    dragLastDy.current = dy;
    panelRef.current.style.transform = `translateY(${dy}px)`;
  }

  function akhirDrag() {
    if (dragStartY.current == null || !panelRef.current) return;
    const dy = dragLastDy.current;
    const durasi = Math.max(1, Date.now() - dragStartTime.current);
    const diyelsat = dy / durasi > VELOCITAS_TUTUP;
    dragStartY.current = null;

    if (dy > AMBANG_TUTUP || (diyelsat && dy > 24)) {
      panelRef.current.style.transition = "transform 220ms ease-in";
      panelRef.current.style.transform = "translateY(100%)";
      window.setTimeout(onClose, 220);
    } else {
      panelRef.current.style.transition =
        "transform 250ms cubic-bezier(0.22, 1, 0.36, 1)";
      panelRef.current.style.transform = "translateY(0)";
    }
  }

  const hurufAwal = menu.nama.trim().charAt(0).toUpperCase();

  return (
    <div
      className="fixed inset-0 z-[var(--z-modal)] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${menu.nama}`}
    >
      {/* Backdrop memudar, bisa diketuk untuk menutup */}
      <div
        className="absolute inset-0 bg-[color:var(--color-warung-hijau-tua)]/70 transition-opacity duration-300 motion-reduce:transition-none"
        style={{ opacity: shown ? 1 : 0 }}
        onClick={onClose}
      />

      {/* Panel bottom sheet: menempel ke dasar layar, slide dari bawah */}
      <div
        ref={panelRef}
        className="relative flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-2xl border border-b-0 border-[color:var(--color-ink)] bg-[color:var(--color-paper)] transition-transform duration-300 ease-out motion-reduce:transition-none sm:mx-4 sm:rounded-2xl sm:border-b"
        style={{ transform: shown ? "translateY(0)" : "translateY(100%)" }}
      >
        {/* Pegangan geser: tarik ke bawah untuk menutup */}
        <div
          onTouchStart={mulaiDrag}
          onTouchMove={gerakDrag}
          onTouchEnd={akhirDrag}
          className="shrink-0 cursor-grab touch-none pb-1 pt-2.5"
          aria-hidden="true"
        >
          <div className="mx-auto h-1 w-10 rounded-full bg-[color:var(--color-rule)]" />
        </div>

        {/* Foto — ikut bisa digeser untuk menutup */}
        <div
          onTouchStart={mulaiDrag}
          onTouchMove={gerakDrag}
          onTouchEnd={akhirDrag}
          className="relative aspect-[16/10] max-h-[32vh] w-full shrink-0 touch-none bg-[color:var(--color-paper-2)]"
        >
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
            className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center border border-[color:var(--color-paper)] bg-[color:var(--color-ink)] text-xl font-bold leading-none text-[color:var(--color-paper)] transition-colors duration-[var(--dur-short)] hover:bg-[color:var(--color-warung-hijau-muda)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-focus)]"
          >
            ×
          </button>
        </div>

        {/* Isi — bisa di-scroll kalau deskripsi panjang */}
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
