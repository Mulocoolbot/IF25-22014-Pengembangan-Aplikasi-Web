"use client";

import { useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_AI_API_URL || "http://localhost:8000";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const [kategori, setKategori] = useState("");
  const [poinTeks, setPoinTeks] = useState("");
  const [adaHasil, setAdaHasil] = useState(false);
  const kendali = useRef(null);

  async function handleRingkas(e) {
    e.preventDefault();
    if (teks.trim().length < 50) {
      setGalat("Teks pengumuman minimal 50 karakter.");
      return;
    }

    kendali.current?.abort();
    const controller = new AbortController();
    kendali.current = controller;

    setMemuat(true);
    setGalat("");
    setAdaHasil(false);

    try {
      const res = await fetch(`${API_URL}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const pesan =
          typeof body?.detail === "string"
            ? body.detail
            : "Gagal meringkas pengumuman. Silakan coba lagi.";
        setGalat(pesan);
        return;
      }

      const data = await res.json();
      setKategori(data.kategori || "lainnya");
      setPoinTeks(Array.isArray(data.poin) ? data.poin.join("\n") : "");
      setAdaHasil(true);
    } catch (err) {
      if (err?.name === "AbortError") {
        return;
      }
      setGalat(
        "Gagal meringkas pengumuman karena layanan tidak dapat dihubungi. Silakan coba lagi.",
      );
    } finally {
      if (kendali.current === controller) {
        kendali.current = null;
      }
      setMemuat(false);
    }
  }

  function handleBatal() {
    kendali.current?.abort();
  }

  return (
    <main>
      <h1>Ringkas pengumuman</h1>

      <form onSubmit={handleRingkas}>
        <div>
          <label htmlFor="teks-pengumuman">Teks pengumuman (minimal 50 karakter)</label>
          <br />
          <textarea
            id="teks-pengumuman"
            rows={6}
            cols={60}
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
            placeholder="Tempel teks pengumuman kampus di sini..."
          />
        </div>

        <div>
          <button type="submit" disabled={memuat}>
            Ringkas
          </button>
          {memuat && (
            <button type="button" onClick={handleBatal}>
              Batal
            </button>
          )}
        </div>
      </form>

      {memuat && (
        <p role="status">Meringkas, biasanya 5 sampai 15 detik...</p>
      )}

      {galat && <p role="alert">{galat}</p>}

      {adaHasil && (
        <section>
          <p>
            <strong>Dibuat AI, periksa sebelum dipakai</strong>
          </p>
          <p>Kategori: {kategori}</p>
          <div>
            <label htmlFor="hasil-ringkasan">Poin ringkasan (dapat diedit)</label>
            <br />
            <textarea
              id="hasil-ringkasan"
              rows={5}
              cols={60}
              value={poinTeks}
              onChange={(e) => setPoinTeks(e.target.value)}
            />
          </div>
        </section>
      )}
    </main>
  );
}
