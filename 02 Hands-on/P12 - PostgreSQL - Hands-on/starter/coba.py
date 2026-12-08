from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul


def tampilkan_matkul_sks_3() -> None:
    print("=== 1. Mata kuliah SKS 3 (urut nama) ===")
    with Session(engine) as db:
        stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
        hasil = db.scalars(stmt).all()
        for mk in hasil:
            print(f"- [{mk.kode}] {mk.nama} ({mk.sks} SKS)")


def tambah_dengan_commit() -> None:
    print("\n=== 2. Tambah mata kuliah dengan db.commit() ===")
    kode_baru = "IF25-21030"
    with Session(engine) as db:
        sudah_ada = db.scalar(select(Matkul).where(Matkul.kode == kode_baru))
        if sudah_ada is None:
            baru = Matkul(kode=kode_baru, nama="Kecerdasan Buatan", sks=3)
            db.add(baru)
            db.commit()
            db.refresh(baru)
            print(f"Berhasil ditambahkan & commit: {baru}")
        else:
            print(f"Sudah tersimpan di PostgreSQL: {sudah_ada}")


def uji_tanpa_commit() -> None:
    print("\n=== 3. Percobaan tambah tanpa db.commit() ===")
    kode_uji = "IF25-21098"
    with Session(engine) as db:
        uji = Matkul(kode=kode_uji, nama="Tanpa Commit", sks=2)
        db.add(uji)
        print(f"Menambahkan {kode_uji} ke session, lalu menutup session tanpa commit...")

    with Session(engine) as db_cek:
        hasil = db_cek.scalar(select(Matkul).where(Matkul.kode == kode_uji))
        print(f"Cek di session baru untuk kode {kode_uji}: {hasil}")


def main() -> None:
    tampilkan_matkul_sks_3()
    tambah_dengan_commit()
    uji_tanpa_commit()


if __name__ == "__main__":
    main()
