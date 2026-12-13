---
title: 'Ergo Infrastructure DAO: Mendekentralisasi Tulang Punggung Ekosistem Ergo'
date: 2025-08-13T08:00:00.000Z
slug: Ergo-Infrastructure-DAO-Decentralizing-the-Backbone-of-the-Ergo-Ecosystem
author: Ergo Platform
blogPhoto: /img/uploads/dao_4bb9b2ff23.jpg
tags:
  - DAOs
---
Misi Ergo selalu berakar pada desentralisasi, tidak hanya di lapisan konsensus, tetapi di seluruh tumpukan. Dengan peluncuran **Ergo Infrastructure DAO (InfraDAO)**, visi itu diperluas ke layanan dan infrastruktur yang mendukung ekosistem setiap hari.

InfraDAO sekarang resmi diluncurkan di [Paideia](https://app.paideia.im/ergoinfradao), setelah pemungutan suara tata kelola yang sukses. Apa yang dimulai sebagai proposal akar rumput dari dalam kelompok kontributor **Sigmanauts**—dipimpin oleh Sigmanaut favorit semua orang, **qx**, yang dikenal karena penampilannya di AMA Ergo dan di mana-mana di ekosistem—sekarang telah matang menjadi inisiatif yang dimiliki komunitas yang akan membentuk kembali cara layanan inti disampaikan dan dipelihara.

---

## Apa Itu Ergo Infrastructure DAO?

InfraDAO adalah jaringan penyedia infrastruktur yang terdesentralisasi dan dioperasikan oleh rekan-rekan yang bertanggung jawab untuk memelihara layanan kunci di ekosistem Ergo. Ini termasuk:

* Node penuh dan API
* Penjelajah blockchain
* Infrastruktur testnet dan penambangan
* Dokumentasi komunitas dan cermin
* Alat seperti SigmaSpace, ErgoDocs, dan Sigmaverse
* Hosting dan manajemen masa depan dari ergoplatform.org

DAO ini akan mengurangi ketergantungan pada Ergo Foundation dan memastikan bahwa infrastruktur tahan sensor, toleran kesalahan, dan dikelola secara transparan.

---

## Mengapa Ini Penting

Hingga saat ini, banyak infrastruktur Ergo, termasuk titik akhir publik, penjelajah blok, dan dokumentasi yang dihosting, telah dipelihara oleh **Ergo Foundation** dan kemudian **Developer DAO**. Meskipun model ini memberikan stabilitas dan keandalan awal, itu juga menciptakan titik ketergantungan pusat.

InfraDAO mengubah itu dengan mendistribusikan tanggung jawab di seluruh jaringan kontributor yang dikelola sendiri secara global yang menjalankan dan memelihara tumpukan. Ini memastikan:

* Layanan yang lebih tangguh dan terdistribusi secara geografis
* Keberlanjutan jangka panjang tanpa ketergantungan pada Foundation
* Kontrol komunitas atas tata kelola dan penyebaran
* Model operasional yang benar-benar terdesentralisasi untuk mencocokkan prinsip inti Ergo

---

## Apa yang Sudah Hidup dan Dimigrasi

InfraDAO telah membuat kemajuan. Tiga mesin berkinerja tinggi, yang seimbang beban di berbagai titik akhir, sekarang sudah hidup dan disinkronkan menggunakan backend penyimpanan **RocksDB** yang lebih cepat:

* [explorer-p2p.ergoplatform.com](https://explorer-p2p.ergoplatform.com)
* [graphql-p2p.ergoplatform.com](https://graphql-p2p.ergoplatform.com)
* [api-p2p.ergoplatform.com](https://api-p2p.ergoplatform.com)
* [node-p2p.ergoplatform.com](https://node-p2p.ergoplatform.com/panel) (kompatibel dengan HTTPS untuk dompet)

Titik akhir ini **sepenuhnya kompatibel dengan dompet berbasis mobile dan browser** dan berfungsi sebagai dasar untuk akses terdesentralisasi ke jaringan Ergo.

Anda dapat memantau waktu aktif dan ketersediaan rekan melalui dasbor publik:
[Ergo Infrastructure DAO – Dasbor Status Waktu Nyata](https://infra-p2p.ergoplatform.com/cgi-bin/dashboard.cgi)

---

## P2P, Penyeimbangan Beban, dan Operator Komunitas

Sementara “P2P” di sini merujuk secara longgar pada jaringan terdistribusi, infrastruktur ini benar-benar dijalankan oleh komunitas. Penyeimbangan beban awal akan mencakup mesin yang dioperasikan oleh:

* qx (tiga node)
* Jumei
* 2ndTL Mining
* Sheetoshi

Ini ditempatkan secara strategis untuk mendukung penyeimbangan beban berbasis geolokasi global. Lebih banyak mesin komunitas akan ditambahkan seiring dengan berkembangnya DAO, membentuk tulang punggung yang sepenuhnya terdesentralisasi dan tahan global.

Proses seleksi untuk peserta baru akan melibatkan:

1. **alamat IP statis**
2. **lebar pita unggah yang cukup**
3. **pemahaman dasar tentang infrastruktur** (atau kemampuan untuk mengikuti instruksi pengaturan baris perintah)
4. **alamat pengiriman** untuk mengirimkan node atau penjelajah yang telah dikonfigurasi sebelumnya (disediakan gratis)

---

## Dari Ide ke Eksekusi: Dibangun oleh Komunitas

InfraDAO dimulai sebagai inisiatif internal di antara Sigmanauts. Menyadari perlunya mendesentralisasi infrastruktur, **qx** mengusulkan pembentukan DAO dan memimpin penyebarannya.

Pada Juli 2025, proposal yang meminta **50,000 \$PAIDEIA** berhasil disetujui di Paideia. Dana ini mencakup biaya awal seperti persiapan mesin, pengiriman, dan onboarding kontributor. Token DAO sekarang sudah hidup, dan tata kelola aktif.

---

## Persyaratan Teknis

**Persyaratan Perangkat Keras dan Jaringan:**
* Lebar pita unggah: 50 Mbps atau lebih
* Latensi: \~100ms atau lebih rendah ke wilayah lokal Anda
* IPv4: IP statis atau dinamis jangka panjang
* Spesifikasi mesin:
  * OS Ubuntu
  * 16GB RAM (32GB disarankan)
  * 1TB SSD
  * Keterampilan akses Docker, tmux, SSH, dan pengeditan konfigurasi

Sistem ini dioptimalkan untuk ketersediaan tinggi dan saat ini melayani lalu lintas produksi melalui titik akhir yang seimbang beban.

---

## Bukan Hanya Hosting: Ekspansi Masa Depan

Sementara fase pertama InfraDAO berfokus pada hosting, ia akan berkembang untuk mendukung:

* Pemeliharaan dan pemantauan infrastruktur
* Pembaruan ketergantungan dan keamanan
* Orkestrasi Docker dan penyebaran perangkat lunak
* Manajemen CMS untuk ergoplatform.org
* Pembaruan penerbitan dan dokumentasi
* Layanan hosting seperti SigmaSpace, ErgoDocs, dan Sigmaverse

Ini membuka partisipasi untuk sysadmin, pengembang backend, pemelihara konten, dan kontributor lain di luar operator node.

---

## Status Saat Ini

* DAO hidup di Paideia
* Proposal pendanaan awal disetujui
* Token dicetak dan pemungutan suara aktif
* Gelombang pertama infrastruktur hidup dan operasional
* Dasbor pemantauan publik online
* Selanjutnya: kontributor tambahan dan ekspansi global

---

## Cara Terlibat

Jika Anda memiliki kemampuan teknis dan ingin menjalankan infrastruktur, memelihara waktu aktif, memperbarui situs, atau berpartisipasi dalam tata kelola DAO, sekarang adalah waktu yang tepat untuk terlibat.

→ Bergabunglah dengan DAO atau ikuti proposal di sini:
[https://app.paideia.im/ergoinfradao](https://app.paideia.im/ergoinfradao)

→ Pantau status infrastruktur:
[https://infra-p2p.ergoplatform.com/cgi-bin/dashboard.cgi](https://infra-p2p.ergoplatform.com/cgi-bin/dashboard.cgi)

---

## Pemikiran Akhir

Peluncuran Ergo Infrastructure DAO adalah langkah besar menuju desentralisasi tumpukan penuh, otonomi, kontrol komunitas, dan keberlanjutan ekosistem blockchain yang dipandu misi.

Dengan tata kelola di rantai, infrastruktur yang dimiliki oleh komunitas, dan kontributor global yang sudah menjalankan layanan kritis, Ergo menunjukkan seperti apa desentralisasi yang nyata.

Bantu membangun fondasi. Terlibatlah.
