// src/components/layouts/page-skeletons.jsx
export function BuatSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {/* 1. Kartu Hero Hijau (Selaras dengan Halaman Buat Invoice Baru) */}
      <section
        className="flex flex-col gap-3.5 rounded-[22px] border border-emerald-200/20 p-4"
        style={{
          background:
            "linear-gradient(155deg, #09684A 0%, #00543A 55%, #00422D 100%)",
        }}
      >
        {/* Baris Judul + Tombol Refresh & Pratinjau */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col gap-1.5">
            <div className="h-5 w-36 animate-pulse rounded-full bg-white/30" />
            <div className="h-3 w-32 animate-pulse rounded-full bg-white/20" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 animate-pulse rounded-full bg-white/15" />
            <div className="h-8 w-24 animate-pulse rounded-full bg-white/20" />
          </div>
        </div>

        {/* Kotak Estimasi Total Tagihan */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5">
          <div className="flex flex-col gap-1.5">
            <div className="h-2.5 w-36 animate-pulse rounded-full bg-white/25" />
            <div className="h-7 w-24 animate-pulse rounded-lg bg-white/35" />
          </div>
          <div className="h-6 w-14 animate-pulse rounded-full bg-white/20" />
        </div>

        {/* Segmented Tab: Jasa / Produk / Proyek */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-black/15 p-1">
          <div className="h-9 animate-pulse rounded-xl bg-white/90" />
          <div className="h-9 animate-pulse rounded-xl bg-white/10" />
          <div className="h-9 animate-pulse rounded-xl bg-white/10" />
        </div>
      </section>

      {/* 2. Kartu Informasi Penagihan */}
      <section className="flex flex-col gap-3.5 rounded-[22px] border border-white/90 bg-white/85 p-4 shadow-sm">
        <div className="h-4 w-36 animate-pulse rounded-full bg-[#DBE5DD]" />

        {/* Nomor Invoice + Auto */}
        <div className="flex flex-col gap-1.5">
          <div className="h-2.5 w-24 animate-pulse rounded-full bg-[#E9F1EC]" />
          <div className="flex items-center gap-2">
            <div className="h-11 flex-1 animate-pulse rounded-xl bg-[#F2F7F4]" />
            <div className="h-11 w-20 animate-pulse rounded-xl bg-[#E9F1EC]" />
          </div>
        </div>

        {/* Pelanggan / Klien */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <div className="h-2.5 w-28 animate-pulse rounded-full bg-[#E9F1EC]" />
            <div className="h-6 w-32 animate-pulse rounded-full bg-[#E9F1EC]" />
          </div>
          <div className="h-11 w-full animate-pulse rounded-xl bg-[#F2F7F4]" />
          <div className="h-4 w-full animate-pulse rounded-full bg-[#E9F1EC]" />
        </div>

        {/* Tanggal Terbit & Jatuh Tempo */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex flex-col gap-1.5">
            <div className="h-2.5 w-20 animate-pulse rounded-full bg-[#E9F1EC]" />
            <div className="h-11 animate-pulse rounded-xl bg-[#F2F7F4]" />
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="h-2.5 w-20 animate-pulse rounded-full bg-[#E9F1EC]" />
            <div className="h-11 animate-pulse rounded-xl bg-[#F2F7F4]" />
          </div>
        </div>

        {/* Chip Tempo */}
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4].map((chip) => (
            <div
              key={chip}
              className={`h-7 w-16 animate-pulse rounded-full ${
                chip === 3 ? "bg-[#C6E8D4]" : "bg-[#E9F1EC]"
              }`}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export function RingkasanSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-[22px] border border-white/90 bg-white/80 p-3 shadow-sm">
        <div className="flex items-center justify-between gap-3 px-1">
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="h-6 w-36 animate-pulse rounded-full bg-[#DBE5DD]" />
            <div className="h-4 w-28 animate-pulse rounded-full bg-[#E9F1EC]" />
          </div>
          <div className="h-10 w-20 shrink-0 animate-pulse rounded-full bg-[#C6E8D4]" />
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-[58px] animate-pulse rounded-2xl bg-[#E9F1EC]"
            />
          ))}
        </div>
      </div>

      <div
        className="flex flex-col gap-3 rounded-[22px] border border-emerald-200/20 p-5"
        style={{
          background:
            "linear-gradient(155deg, #09684A 0%, #00543A 55%, #00422D 100%)",
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="h-4 w-40 animate-pulse rounded-full bg-white/25" />
          <div className="h-5 w-24 animate-pulse rounded-full bg-white/20" />
        </div>
        <div className="h-8 w-32 animate-pulse rounded-lg bg-white/30" />
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5">
          <div className="h-8 animate-pulse rounded bg-white/20" />
          <div className="h-8 animate-pulse rounded bg-white/20" />
        </div>
      </div>
    </div>
  );
}

export function LacakSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-[22px] border border-white/90 bg-white/80 p-3 shadow-sm">
        <div className="flex items-start justify-between gap-3 px-1">
          <div className="flex flex-col gap-1.5">
            <div className="h-6 w-32 animate-pulse rounded-full bg-[#DBE5DD]" />
            <div className="h-3.5 w-48 animate-pulse rounded-full bg-[#E9F1EC]" />
          </div>
          <div className="h-9 w-20 animate-pulse rounded-full bg-[#C6E8D4]" />
        </div>
        <div className="h-10 w-full animate-pulse rounded-full bg-[#E9F1EC]" />
      </div>

      {[1, 2].map((n) => (
        <div
          key={n}
          className="flex flex-col gap-3 rounded-[20px] border border-white/90 bg-white/80 p-3.5 shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-[12px] bg-[#DBE5DD]" />
            <div className="flex flex-1 flex-col gap-1.5">
              <div className="h-4 w-32 animate-pulse rounded-full bg-[#DBE5DD]" />
              <div className="h-3 w-44 animate-pulse rounded-full bg-[#E9F1EC]" />
            </div>
          </div>
          <div className="h-14 w-full animate-pulse rounded-[14px] bg-[#F2F7F4]" />
        </div>
      ))}
    </div>
  );
}

export function BayarSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-[22px] border border-white/90 bg-white/80 p-3.5 shadow-sm">
        <div className="h-6 w-40 animate-pulse rounded-full bg-[#DBE5DD]" />
        <div className="grid grid-cols-2 gap-2">
          <div className="h-11 animate-pulse rounded-full bg-[#C6E8D4]" />
          <div className="h-11 animate-pulse rounded-full bg-[#E9F1EC]" />
        </div>
      </div>

      {[1, 2].map((n) => (
        <div
          key={n}
          className="flex flex-col gap-3 rounded-[20px] border border-white/90 bg-white/80 p-3.5 shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-[12px] bg-[#FEF3C7]" />
            <div className="flex flex-1 flex-col gap-1.5">
              <div className="h-4 w-32 animate-pulse rounded-full bg-[#DBE5DD]" />
              <div className="h-3 w-44 animate-pulse rounded-full bg-[#E9F1EC]" />
            </div>
          </div>
          <div className="h-14 w-full animate-pulse rounded-[14px] bg-[#F2F7F4]" />
        </div>
      ))}
    </div>
  );
}

export function FeatureSkeleton({ href }) {
  switch (href) {
    case "/":
      return <RingkasanSkeleton />;
    case "/invoices/new":
      return <BuatSkeleton />;
    case "/invoices":
      return <LacakSkeleton />;
    case "/payments":
      return <BayarSkeleton />;
    default:
      return <RingkasanSkeleton />;
  }
}
