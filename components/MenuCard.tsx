"use client";

import Image from "next/image";
import { formatRupiah, type Menu } from "@/lib/types";

interface MenuCardProps {
  menu: Menu;
  onOpen: () => void;
}

export default function MenuCard({ menu, onOpen }: MenuCardProps) {
  const hurufAwal = menu.nama.trim().charAt(0).toUpperCase();

  return (
    <li className="w-reveal">
      <button
        type="button"
        onClick={onOpen}
        className="group flex h-full w-full cursor-pointer flex-col border border-[color:var(--color-rule)] bg-[color:var(--color-paper)] text-left transition-colors duration-[var(--dur-short)] hover:border-[color:var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-focus)] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
      >
        {/* Foto: diam, hanya garis tepi yang berubah warna saat hover */}
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[color:var(--color-paper-2)]">
          {menu.foto_url ? (
            <Image
              src={menu.foto_url}
              alt={menu.nama}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
          ) : (
            <div className="flex aspect-[16/10] h-40 w-full items-center justify-center bg-[color:var(--color-paper-2)] sm:h-auto">
              <span className="font-display text-5xl font-semibold text-[color:var(--color-paper-3)]">
                {hurufAwal}
              </span>
            </div>
          )}
        </div>

        {/* Nama, harga, status */}
        <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
          <h3 className="min-w-0 text-sm font-bold leading-snug text-[color:var(--color-ink)] sm:text-base">
            {menu.nama}
          </h3>
          <p className="tabular mt-auto pt-2 text-lg font-bold text-[color:var(--color-ink)] sm:text-xl">
            {formatRupiah(menu.harga)}
          </p>
          <p className="text-sm font-bold text-[color:var(--color-ready)]">
            Ready
          </p>
        </div>
      </button>
    </li>
  );
}
