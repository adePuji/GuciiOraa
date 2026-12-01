// =====================================================
// script.js - JavaScript website GUCIORA
// Dihubungkan dari wisata.html lewat <script src="script.js">
// Isi: 1) pindah halaman  2) tombol buka-tutup  3) musik
//      4) muncul saat scroll + angka  5) formulir kontak
// =====================================================

// Ambil semua halaman & semua link menu
const pages = document.querySelectorAll(".page");
const menuLinks = document.querySelectorAll(".nav-menu a");

// Fungsi: tampilkan satu halaman, sembunyikan yang lain
// targetId (opsional) = id section yang mau dituju di halaman itu
function showPage(name, targetId) {

    // cek dulu: halaman tujuan sudah aktif atau belum
    const sudahAktif = document
        .getElementById("page-" + name)
        .classList.contains("active");

    pages.forEach(function (page) {
        page.classList.toggle("active", page.id === "page-" + name);
    });

    menuLinks.forEach(function (link) {
        link.classList.toggle("active", link.dataset.page === name);
    });

    // video hanya diputar di halaman yang aktif (hemat tenaga browser)
    document.querySelectorAll(".page video").forEach(function (v) {
        if (v.closest(".page").classList.contains("active")) {
            v.play().catch(function () {});
        } else {
            v.pause();
        }
    });

    // pindah halaman -> mulai dari paling atas dulu
    if (!sudahAktif) {
        window.scrollTo({ top: 0, behavior: "instant" });
    }

    // kalau ada tujuan section -> gulir halus ke section itu
    if (targetId) {
        const target = document.getElementById(targetId);
        if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    } else if (sudahAktif) {
        // klik menu halaman yang sedang dibuka -> gulir halus ke atas
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

// Semua elemen yang punya data-page="..." kalau diklik -> pindah halaman
// data-target="..." (kalau ada) -> langsung gulir ke section itu
document.querySelectorAll("[data-page]").forEach(function (item) {
    item.addEventListener("click", function (event) {
        event.preventDefault();
        showPage(item.dataset.page, item.dataset.target);
    });
});
    
// ============ FORMULIR KONTAK ============
const form = document.getElementById("form-kontak");
const hasil = document.getElementById("kontak-hasil");
const daftarHasil = document.getElementById("hasil-daftar");
const errorDestinasi = document.getElementById("error-destinasi");
const inputTanggal = document.getElementById("tanggal");

// Tanggal kunjungan tidak boleh sebelum hari ini
const sekarang = new Date();
sekarang.setMinutes(sekarang.getMinutes() - sekarang.getTimezoneOffset());
inputTanggal.min = sekarang.toISOString().slice(0, 10);

// Fungsi kecil: tambah satu baris "label : isi" ke hasil
function tambahBaris(label, isi) {
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = isi;
    daftarHasil.appendChild(dt);
    daftarHasil.appendChild(dd);
}

// ----- Kirim ke email lewat Web3Forms -----
// 1. Buka web3forms.com, isi email gucioradumy@gmail.com -> access key dikirim ke email itu
// 2. Access key-nya sudah ditempel di bawah ini (kalau diganti tulisan ISI..., form jalan mode demo)
const ACCESS_KEY = "d6c21de4-f9e9-4b7b-8c57-6fe44d6f4a8d";
const errorKontak = document.getElementById("kontak-error");

// Saat tombol "Kirim Pesan" ditekan
form.addEventListener("submit", async function (event) {
    event.preventDefault();   // jangan reload halaman

    const data = new FormData(form);
    const destinasi = data.getAll("destinasi");   // checkbox bisa lebih dari satu

    // Checkbox destinasi harus dipilih minimal satu
    if (destinasi.length === 0) {
        errorDestinasi.hidden = false;
        return;
    }
    errorDestinasi.hidden = true;
    errorKontak.hidden = true;

    // Paket data yang dikirim ke email
    const paket = {
        access_key: ACCESS_KEY,
        subject: "Pesan baru dari website GUCIORA",
        name: data.get("nama"),
        email: data.get("email"),
        telepon: data.get("telepon"),
        asal_kota: data.get("kota") || "-",
        tanggal_kunjungan: data.get("tanggal"),
        jumlah_pengunjung: data.get("jumlah"),
        kunjungan_sebagai: data.get("jenis"),
        destinasi: destinasi.join(", "),
        topik: data.get("topik"),
        message: data.get("pesan")
    };

    const tombol = form.querySelector(".form-submit");
    tombol.disabled = true;
    tombol.textContent = "Mengirim...";

    try {
        // Mode demo: access key belum diisi -> lewati pengiriman
        if (ACCESS_KEY !== "ISI_ACCESS_KEY_DI_SINI") {
            const respon = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Accept": "application/json" },
                body: JSON.stringify(paket)
            });
            const hasilKirim = await respon.json();
            if (!hasilKirim.success) throw new Error(hasilKirim.message);
        }

        // Berhasil: tulis ringkasan ke kotak hasil
        daftarHasil.innerHTML = "";
        document.getElementById("hasil-judul").textContent = "Terima kasih, " + data.get("nama") + "!";
        tambahBaris("Email", data.get("email"));
        tambahBaris("Nomor HP", data.get("telepon"));
        tambahBaris("Asal kota", data.get("kota") || "-");
        tambahBaris("Tanggal kunjungan", data.get("tanggal"));
        tambahBaris("Jumlah pengunjung", data.get("jumlah") + " orang");
        tambahBaris("Kunjungan sebagai", data.get("jenis"));
        tambahBaris("Destinasi", destinasi.join(", "));
        tambahBaris("Topik", data.get("topik"));
        tambahBaris("Pesan", data.get("pesan"));
        form.hidden = true;
        hasil.hidden = false;
        form.reset();

    } catch (err) {
        // Gagal (internet mati / key salah): tampilkan pesan
        errorKontak.textContent = "Pesan belum terkirim. Coba lagi ya.";
        errorKontak.hidden = false;
    }

    tombol.disabled = false;
    tombol.textContent = "Kirim Pesan";
});

// Pilih destinasi -> pesan error langsung hilang
document.querySelectorAll('input[name="destinasi"]').forEach(function (cb) {
    cb.addEventListener("change", function () {
        errorDestinasi.hidden = true;
    });
});

// Tombol "Kirim pesan lagi" -> balik ke form kosong
document.getElementById("kirim-lagi").addEventListener("click", function () {
    hasil.hidden = true;
    form.hidden = false;
});
    
// ============ TOMBOL BUKA-TUTUP (Lihat Detail & Pertanyaan umum) ============
// Setiap tombol punya aria-controls = id panel yang dibuka.
// Klik -> class "open" ditambah/dicopot, CSS yang membuat panelnya turun/naik.
document.querySelectorAll("button[aria-controls]").forEach(function (tombol) {
    tombol.addEventListener("click", function () {
        const panel = document.getElementById(tombol.getAttribute("aria-controls"));
        const terbuka = panel.classList.toggle("open");
        tombol.setAttribute("aria-expanded", terbuka);
        const teks = tombol.querySelector(".btn-detail-text");
        if (teks) teks.textContent = terbuka ? "Tutup Detail" : "Lihat Detail";
    });
});

// ============ MUSIK LATAR ============
// Browser melarang suara otomatis, jadi musik hanya jalan setelah tombol diklik.
const musik = document.getElementById("musik");
const tombolMusik = document.getElementById("tombol-musik");
const infoMusik = document.getElementById("musik-info");
musik.volume = 0.4;   // 0 = senyap, 1 = penuh

// kalau file mp3-nya tidak ditemukan -> beri tahu, tombol kembali "Mati"
musik.querySelector("source").addEventListener("error", function () {
    infoMusik.textContent = "File musik belum ditambahkan";
    infoMusik.classList.add("galat");
    infoMusik.hidden = false;
    tombolMusik.innerHTML = "&#9834; Musik: Mati";
    tombolMusik.setAttribute("aria-pressed", "false");
});

tombolMusik.addEventListener("click", function () {
    if (musik.paused) {
        musik.play().then(function () {
            tombolMusik.innerHTML = "&#9834; Musik: Nyala";
            tombolMusik.setAttribute("aria-pressed", "true");
            // tampilkan judul lagu yang sedang diputar
            infoMusik.textContent = "Nadin Amizah - Di Akhir Perang";
            infoMusik.classList.remove("galat");
            infoMusik.hidden = false;
        }).catch(function () {
            // file mp3 belum ada / gagal dimuat
            infoMusik.textContent = "File musik belum ditambahkan";
            infoMusik.classList.add("galat");
            infoMusik.hidden = false;
        });
    } else {
        musik.pause();
        infoMusik.hidden = true;
        tombolMusik.innerHTML = "&#9834; Musik: Mati";
        tombolMusik.setAttribute("aria-pressed", "false");
    }
});
// ============ MUSIK OTOMATIS ============
function nyalakanMusik() {
    musik.play().then(function () {
        tombolMusik.innerHTML = "&#9834; Musik: Nyala";
        tombolMusik.setAttribute("aria-pressed", "true");
        infoMusik.textContent = "Nadin Amizah - Di Akhir Perang";
        infoMusik.classList.remove("galat");
        infoMusik.hidden = false;
    }).catch(function () {
        // diblokir browser -> tunggu interaksi pertama
    });
}

// 1) coba langsung pas web dibuka
nyalakanMusik();

// 2) kalau gagal, nyalakan di interaksi pertama pengunjung
const pemicu = ["pointerdown", "keydown", "touchstart"];
function interaksiPertama() {
    if (musik.paused) nyalakanMusik();
    pemicu.forEach(function (e) {
        window.removeEventListener(e, interaksiPertama);
    });
}
pemicu.forEach(function (e) {
    window.addEventListener(e, interaksiPertama);
});
// ============ MUNCUL SAAT DI-SCROLL + ANGKA BERJALAN ============
// IntersectionObserver = "pengawas" yang memberi tahu saat elemen masuk layar.
document.documentElement.classList.add("js");

function hitungNaik(el) {
    const target = Number(el.dataset.target);
    let sekarang = 0;
    const timer = setInterval(function () {
        sekarang++;
        el.textContent = sekarang;
        if (sekarang >= target) clearInterval(timer);
    }, Math.max(30, 900 / target));   // makin besar angkanya, makin cepat per langkah
}

const pengawas = new IntersectionObserver(function (daftar) {
    daftar.forEach(function (item) {
        if (!item.isIntersecting) return;
        item.target.classList.add("show");                       // munculkan
        item.target.querySelectorAll(".angka").forEach(hitungNaik);  // jalankan angka (kalau ada)
        pengawas.unobserve(item.target);                         // cukup sekali
    });
}, { threshold: 0.15 });

document.querySelectorAll(".reveal").forEach(function (el) { pengawas.observe(el); });
    
