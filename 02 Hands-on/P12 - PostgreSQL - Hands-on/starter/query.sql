-- ============================================================================
-- Query 1 (Bagian 1 No. 2)
-- INSERT mahasiswa baru ('123140168', 'Ahmad Mulia Saputra') dan 3 mata kuliah
-- semester 3 (total 9 SKS) ke tabel krs dengan ON CONFLICT DO NOTHING.
-- ============================================================================
INSERT INTO mahasiswa (nim, nama)
VALUES ('123140168', 'Ahmad Mulia Saputra')
ON CONFLICT (nim) DO NOTHING;

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, mk.id, 3
FROM mahasiswa m
JOIN matkul mk ON mk.kode IN ('IF25-22014', 'IF25-22017', 'IF25-21012')
WHERE m.nim = '123140168'
ON CONFLICT (mahasiswa_id, matkul_id, semester) DO NOTHING;

-- Verifikasi data mahasiswa setelah INSERT
SELECT id, nim, nama
FROM mahasiswa
ORDER BY id;

-- ============================================================================
-- Query 2 (Bagian 1 No. 3)
-- KRS lengkap semester 3 menggunakan JOIN tiga tabel (mahasiswa, krs, matkul).
-- ============================================================================
SELECT
  m.nim,
  m.nama AS nama_mahasiswa,
  mk.kode,
  mk.nama AS nama_matkul,
  mk.sks,
  k.semester
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id
JOIN matkul mk ON mk.id = k.matkul_id
WHERE k.semester = 3
ORDER BY m.nim, mk.kode;

-- ============================================================================
-- Query 3 (Bagian 1 No. 4)
-- Total SKS per mahasiswa yang totalnya di atas 6 (JOIN, GROUP BY, HAVING),
-- diurutkan dari total SKS terbesar.
-- ============================================================================
SELECT
  m.nim,
  m.nama AS nama_mahasiswa,
  SUM(mk.sks) AS total_sks
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id
JOIN matkul mk ON mk.id = k.matkul_id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(mk.sks) > 6
ORDER BY total_sks DESC, m.nim ASC;
