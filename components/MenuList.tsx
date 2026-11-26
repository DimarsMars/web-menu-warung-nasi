"use client";

import { useEffect, useMemo, useState } from "react";
import MenuCard from "@/components/MenuCard";
import MenuDetailModal from "@/components/MenuDetailModal";
import { createClient } from "@/lib/supabase-browser";
import type { Menu } from "@/lib/types";

export default function MenuList({ menusAwal }: { menusAwal: Menu[] }) {
  // State menus, di-update realtime oleh Supabase
  const [menus, setMenus] = useState<Menu[]>(menusAwal);
  const [kategoriAktif, setKategoriAktif] = useState<string>("Semua");
  const [cari, setCari] = useState("");
  const [menuDetail, setMenuDetail] = useState<Menu | null>(null);

  // Sinkronisasi realtime dengan database
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel("menus-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "menus" },
        (payload) => {
          setMenus((sebelumnya) => {
            switch (payload.eventType) {
              case "INSERT":
                return [payload.new as Menu, ...sebelumnya];
              case "UPDATE":
                return sebelumnya.map((m) =>
                  m.id === payload.new.id ? (payload.new as Menu) : m
                );
              case "DELETE":
                return sebelumnya.filter((m) => m.id !== payload.old.id);
              default:
                return sebelumnya;
            }
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Daftar kategori unik
  const kategoriList = useMemo(() => {
    const kategori = new Set<string>(
      menus.map((m) => m.kategori).filter((k): k is string => Boolean(k))
    );
    return ["Semua", ...Array.from(kategori).sort()];
  }, [menus]);

  // Filter kategori + pencarian
  const hasilFilter = useMemo(() => {
    let hasil = menus;

    if (kategoriAktif !== "Semua") {
      hasil = hasil.filter((m) => m.kategori === kategoriAktif);
    }

    const kataKunci = cari.trim().toLowerCase();
    if (kataKunci) {
      hasil = hasil.filter(
        (m) =>
          m.nama.toLowerCase().includes(kataKunci) ||
          (m.deskripsi?.toLowerCase().includes(kataKunci) ?? false)
      );
    }

    return [...hasil].sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  }, [menus, kategoriAktif, cari]);

  const menusReady = useMemo(
    () => hasilFilter.filter((m) => m.is_ready),
    [hasilFilter]
  );
  const menusHabis = useMemo(
    () => hasilFilter.filter((m) => !m.is_ready),
    [hasilFilter]
  );

  const jumlahReadyTotal = menus.filter((m) => m.is_ready).length;

  if (menus.length === 0) {
    return (
      <div className="border border-dashed border-[color:var(--color-rule)] py-16 text-center">
        <p className="font-bold text-[color:var(--color-ink)]">
          Menu belum tersedia
        </p>
        <p className="mt-1 text-base text-[color:var(--color-muted)]">
          Daftar menu masih disiapkan. Kembali lagi nanti.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Kepala papan: kategori + jumlah ready asli */}
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2 className="font-display text-4xl font-semibold text-[color:var(--color-ink)] sm:text-5xl">
          Papan menu
        </h2>
        <p className="text-base text-[color:var(--color-ink-2)]">
          <span className="tabular font-bold text-[color:var(--color-ready)]">
            {jumlahReadyTotal}
          </span>{" "}
          menu ready hari ini
        </p>
      </div>

      {/* Pencarian */}
      <div className="mb-4">
        <label htmlFor="cari-menu" className="sr-only">
          Cari menu
        </label>
        <input
          id="cari-menu"
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari menu, misalnya geprek"
          className="w-full rounded-[var(--radius-input)] border border-[color:var(--color-muted)] bg-[color:var(--color-paper)] px-4 py-3 text-base text-[color:var(--color-ink)] outline-none transition-colors duration-[var(--dur-short)] placeholder:text-[color:var(--color-muted)] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[color:var(--color-focus)]"
        />
      </div>

      {/* Tabs kategori: teks dengan garis bawah, digeser horizontal di ponsel */}
      {kategoriList.length > 2 && (
        <div
          role="tablist"
          aria-label="Kategori menu"
          className="scrollbar-none -mx-4 mb-10 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {kategoriList.map((kategori) => (
            <button
              key={kategori}
              type="button"
              role="tab"
              aria-selected={kategoriAktif === kategori}
              onClick={() => setKategoriAktif(kategori)}
              className="w-tab shrink-0"
            >
              {kategori}
            </button>
          ))}
        </div>
      )}

      {/* Baris menu Ready: kartu berfoto, 2 kolom di ponsel agar foto tidak memenuhi layar */}
      {menusReady.length > 0 ? (
        <ul className="mb-14 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {menusReady.map((menu) => (
            <MenuCard
              key={menu.id}
              menu={menu}
              onOpen={() => setMenuDetail(menu)}
            />
          ))}
        </ul>
      ) : (
        <p className="mb-14 text-base text-[color:var(--color-muted)]">
          Belum ada menu ready di pilihan ini.
        </p>
      )}

      {/* Daftar harga sunyi: menu habis, baris teks */}
      {menusHabis.length > 0 && (
        <section aria-label="Menu yang sedang habis">
          <div className="mb-2 flex items-baseline justify-between gap-4 border-b-2 border-[color:var(--color-habis)] pb-2">
            <h3 className="font-display text-2xl font-semibold text-[color:var(--color-ink)] sm:text-3xl">
              Habis hari ini
            </h3>
            <p className="text-sm font-bold text-[color:var(--color-habis)]">
              Kembali besok, insya Allah
            </p>
          </div>
          <ul>
            {menusHabis.map((menu) => (
              <li key={menu.id} className="border-b border-[color:var(--color-rule)]">
                <button
                  type="button"
                  onClick={() => setMenuDetail(menu)}
                  className="group flex w-full cursor-pointer items-baseline justify-between gap-4 py-3 text-left transition-colors duration-[var(--dur-short)] hover:bg-[color:var(--color-paper-2)] focus-visible:bg-[color:var(--color-paper-2)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--color-focus)] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <span className="min-w-0 break-words text-base font-bold text-[color:var(--color-ink-2)] group-hover:text-[color:var(--color-ink)]">
                    {menu.nama}
                  </span>
                  <span className="tabular shrink-0 text-base font-bold text-[color:var(--color-ink-2)]">
                    {new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    }).format(menu.harga)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Kosong setelah filter/pencarian */}
      {hasilFilter.length === 0 && menus.length > 0 && (
        <div className="border border-dashed border-[color:var(--color-rule)] py-14 text-center">
          <p className="font-bold text-[color:var(--color-ink)]">
            {cari
              ? `Tidak ada menu yang cocok dengan "${cari}"`
              : "Belum ada menu di kategori ini"}
          </p>
          {cari && (
            <button
              type="button"
              onClick={() => setCari("")}
              className="w-btn mt-4"
            >
              Hapus pencarian
            </button>
          )}
        </div>
      )}

      {/* Modal detail */}
      {menuDetail && (
        <MenuDetailModal
          menu={menuDetail}
          onClose={() => setMenuDetail(null)}
        />
      )}
    </div>
  );
}
