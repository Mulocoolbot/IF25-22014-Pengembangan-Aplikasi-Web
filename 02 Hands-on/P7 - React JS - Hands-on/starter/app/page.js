"use client";

import { useCallback, useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API_URL = "http://localhost:8000/matkul";

export default function Beranda() {
  const [daftarMatkul, setDaftarMatkul] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [gagalMuat, setGagalMuat] = useState("");

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");

  const [sedangKirim, setSedangKirim] = useState(false);
  const [errorKolom, setErrorKolom] = useState({});
  const [pesanGagal, setPesanGagal] = useState("");
  const [pesanSukses, setPesanSukses] = useState("");

  const muatDaftarMatkul = useCallback(async (signal) => {
    setSedangMemuat(true);
    setGagalMuat("");
    try {
      const res = await fetch(API_URL, { signal });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const detail =
          typeof body?.detail === "string"
            ? body.detail
            : `Gagal memuat mata kuliah (status ${res.status}).`;
        throw new Error(detail);
      }
      const data = await res.json();
      setDaftarMatkul(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err?.name === "AbortError") {
        return;
      }
      setGagalMuat(
        err instanceof Error && err.message
          ? err.message
          : "Gagal memuat daftar mata kuliah dari server API."
      );
    } finally {
      if (!signal?.aborted) {
        setSedangMemuat(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    muatDaftarMatkul(controller.signal);
    return () => controller.abort();
  }, [muatDaftarMatkul]);

  function ubahKolom(kolom, nilai) {
    if (kolom === "kode") setKode(nilai);
    if (kolom === "nama") setNama(nilai);
    if (kolom === "sks") setSks(nilai);

    setErrorKolom((prev) => {
      if (!prev[kolom]) return prev;
      const salinan = { ...prev };
      delete salinan[kolom];
      return salinan;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorKolom({});
    setPesanGagal("");
    setPesanSukses("");
    setSedangKirim(true);

    const sksTrim = sks.trim();
    const sksPayload =
      sksTrim === "" || Number.isNaN(Number(sksTrim))
        ? sksTrim
        : Number(sksTrim);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode: kode.trim(),
          nama: nama.trim(),
          sks: sksPayload,
        }),
      });

      if (res.status === 422) {
        const { detail } = await res.json();
        const petaError = {};
        if (Array.isArray(detail)) {
          for (const err of detail) {
            const kolom = err.loc?.[1];
            if (kolom === "kode" || kolom === "nama" || kolom === "sks") {
              if (!petaError[kolom]) {
                petaError[kolom] = err.msg;
              }
            }
          }
          setErrorKolom(petaError);
          if (Object.keys(petaError).length === 0 && detail[0]?.msg) {
            setPesanGagal(detail[0].msg);
          }
        } else if (typeof detail === "string") {
          setPesanGagal(detail);
        }
        return;
      }

      if (res.ok) {
        const matkulBaru = await res.json();
        setDaftarMatkul((prev) => [...prev, matkulBaru]);
        setKode("");
        setNama("");
        setSks("");
        setPesanSukses("Mata kuliah berhasil tersimpan.");
        return;
      }

      const body = await res.json().catch(() => null);
      setPesanGagal(
        typeof body?.detail === "string"
          ? body.detail
          : `Gagal menyimpan mata kuliah (status ${res.status}).`
      );
    } catch {
      setPesanGagal(
        "Tidak dapat terhubung ke server API. Pastikan FastAPI berjalan di http://localhost:8000."
      );
    } finally {
      setSedangKirim(false);
    }
  }

  return (
    <main style={{ maxWidth: "48rem", margin: "0 auto" }}>
      <header style={{ marginBottom: "24px" }}>
        <h1 style={{ margin: "0 0 6px" }}>Kartu Rencana Studi</h1>
        <p style={{ margin: 0, color: "#52525b" }}>
          Daftar mata kuliah dan formulir tambah mata kuliah melalui API FastAPI lokal.
        </p>
      </header>

      <section
        aria-labelledby="judul-formulir"
        style={{
          marginBottom: "28px",
          padding: "20px",
          border: "1px solid #e4e4e7",
          borderRadius: "8px",
          background: "#ffffff",
        }}
      >
        <h2 id="judul-formulir" style={{ marginTop: 0, marginBottom: "16px", fontSize: "1.125rem" }}>
          Tambah Mata Kuliah
        </h2>

        <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: "14px" }}>
          <div style={{ display: "grid", gap: "6px" }}>
            <label htmlFor="kode" style={{ fontWeight: 600 }}>
              Kode Mata Kuliah
            </label>
            <input
              id="kode"
              name="kode"
              type="text"
              value={kode}
              onChange={(e) => ubahKolom("kode", e.target.value)}
              placeholder="Contoh: IF25-22014"
              aria-invalid={Boolean(errorKolom.kode)}
              aria-describedby={errorKolom.kode ? "error-kode" : undefined}
              style={{
                padding: "8px 10px",
                borderRadius: "6px",
                border: errorKolom.kode ? "1px solid #8C1515" : "1px solid #d4d4d8",
                fontSize: "0.95rem",
              }}
            />
            {errorKolom.kode && (
              <p id="error-kode" role="alert" style={{ margin: "4px 0 0", fontSize: "0.875rem" }}>
                {errorKolom.kode}
              </p>
            )}
          </div>

          <div style={{ display: "grid", gap: "6px" }}>
            <label htmlFor="nama" style={{ fontWeight: 600 }}>
              Nama Mata Kuliah
            </label>
            <input
              id="nama"
              name="nama"
              type="text"
              value={nama}
              onChange={(e) => ubahKolom("nama", e.target.value)}
              placeholder="Contoh: Pengembangan Aplikasi Web"
              aria-invalid={Boolean(errorKolom.nama)}
              aria-describedby={errorKolom.nama ? "error-nama" : undefined}
              style={{
                padding: "8px 10px",
                borderRadius: "6px",
                border: errorKolom.nama ? "1px solid #8C1515" : "1px solid #d4d4d8",
                fontSize: "0.95rem",
              }}
            />
            {errorKolom.nama && (
              <p id="error-nama" role="alert" style={{ margin: "4px 0 0", fontSize: "0.875rem" }}>
                {errorKolom.nama}
              </p>
            )}
          </div>

          <div style={{ display: "grid", gap: "6px" }}>
            <label htmlFor="sks" style={{ fontWeight: 600 }}>
              Jumlah SKS
            </label>
            <input
              id="sks"
              name="sks"
              type="number"
              value={sks}
              onChange={(e) => ubahKolom("sks", e.target.value)}
              placeholder="Contoh: 3"
              aria-invalid={Boolean(errorKolom.sks)}
              aria-describedby={errorKolom.sks ? "error-sks" : undefined}
              style={{
                padding: "8px 10px",
                borderRadius: "6px",
                border: errorKolom.sks ? "1px solid #8C1515" : "1px solid #d4d4d8",
                fontSize: "0.95rem",
                fontVariantNumeric: "tabular-nums",
              }}
            />
            {errorKolom.sks && (
              <p id="error-sks" role="alert" style={{ margin: "4px 0 0", fontSize: "0.875rem" }}>
                {errorKolom.sks}
              </p>
            )}
          </div>

          <div>
            <button type="submit" disabled={sedangKirim}>
              {sedangKirim ? "Menyimpan..." : "Tambah Mata Kuliah"}
            </button>
          </div>

          {pesanSukses && (
            <p role="status" style={{ margin: 0, color: "#166534", fontWeight: 500 }}>
              {pesanSukses}
            </p>
          )}
          {pesanGagal && (
            <p role="alert" style={{ margin: 0 }}>
              {pesanGagal}
            </p>
          )}
        </form>
      </section>

      <section aria-labelledby="judul-daftar">
        <h2 id="judul-daftar" style={{ marginBottom: "12px", fontSize: "1.125rem" }}>
          Daftar Mata Kuliah
        </h2>

        {sedangMemuat && <p aria-busy="true">Memuat daftar mata kuliah...</p>}

        {!sedangMemuat && gagalMuat && (
          <div role="alert" style={{ display: "grid", gap: "10px", justifyItems: "start" }}>
            <p style={{ margin: 0 }}>{gagalMuat}</p>
            <button type="button" onClick={() => muatDaftarMatkul()}>
              Coba lagi
            </button>
          </div>
        )}

        {!sedangMemuat && !gagalMuat && daftarMatkul.length === 0 && (
          <p style={{ color: "#52525b" }}>
            Belum ada mata kuliah yang tersimpan. Gunakan formulir di atas untuk menambahkan mata kuliah.
          </p>
        )}

        {!sedangMemuat && !gagalMuat && daftarMatkul.length > 0 && (
          <div>
            {daftarMatkul.map((item) => (
              <KartuMatkul
                key={item.kode}
                kode={item.kode}
                nama={item.nama}
                sks={item.sks}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
