# Kuantumdan evrene

[English](README.md)

Planck ölçeğinden (10⁻³⁵ m) gözlemlenebilir evrenin kenarına (10²⁷ m) kadar kesintisiz büyüyen, etkileşimli 3B simülasyon. Tarayıcıda WebGL 2 ile çalışır.

![Gözlemlenebilir evren](gorsel/evren.jpg)

**[Simülasyonu aç](https://blgymtr.github.io/gozlemlenebilir-evren/)**

## Bilgisayarında çalıştırma

Depoyu indir ve `index.html` dosyasını aç. Derleme ya da kurulum yok. three.js ve yazı tipi CDN'den geldiği için internet bağlantısı gerekir.

## Kullanım

| İşlem | Giriş |
|---|---|
| Ölçeği değiştir | Fare tekerleği, iki parmak ya da alttaki cetvel |
| Döndür | Sürükle |
| Oynat ya da durdur | Boşluk |
| Önceki ya da sonraki durak | Sol ve sağ ok |

Dokunmazsan 28 durağın hepsini yaklaşık 2 dakika 15 saniyede gezer.

## Hesaplananlar ve temsili olanlar

Sayfada hesaplananlar:

- **Kuarklar:** sabit gerilimli hapsolma kuvvetiyle çalışan küçük, canlı bir simülasyon.
- **Karbon atomu:** Slater etkin yükleriyle 1s, 2s ve 2p elektron yoğunluklarından Monte Carlo örnekleri.
- **Gezegenler:** J2000 yörünge öğelerinden, bugünün tarihiyle başlayan konumlar.
- **Adı yazan yıldızlar ve gökadalar:** yaklaşık gerçek yön ve uzaklık.
- **Kozmik ağ:** Gauss rastgele alanından Zel'dovich yaklaşımıyla taşınan 262.144 parçacık. Son sahnede uzaklaştıkça yapı gençleşir.

Temsili olanlar:

- Kuantum köpüğü ve 10⁻¹⁹ metrenin altındaki bilinmeyen bölge tahmine dayanır, sayfada da böyle yazar.
- Kıtalar elle çizilmiş kaba hatlardır. Arazi, bulutlar ve mikrodalga artalan deseni yordamsal üretilir.
- Gezegenler ve yıldızlar görünsün diye büyütüldü. Son sahnedeki kozmik ağ da büyütülmüştür.

## Yoldaki duraklar

| | |
|---|---|
| ![Kuantum köpüğü](gorsel/kopuk.jpg)<br>Kuantum köpüğü | ![Proton](gorsel/proton.jpg)<br>Proton |
| ![DNA](gorsel/dna.jpg)<br>DNA | ![Yaprak hücresi](gorsel/hucre.jpg)<br>Yaprak hücresi |
| ![Ağaç](gorsel/agac.jpg)<br>Ağaç | ![Dünya](gorsel/dunya.jpg)<br>Dünya |
| ![Samanyolu](gorsel/samanyolu.jpg)<br>Samanyolu | ![Gözlemlenebilir evren](gorsel/evren.jpg)<br>Gözlemlenebilir evren |

## Dosyalar

| Dosya | İçerik |
|---|---|
| `ortak.js` | Gürültü, malzeme fabrikası, kıta hatları, 3B FFT |
| `katman-mikro.js` | Köpük, kuarklar, çekirdek, atom, DNA, hücre |
| `katman-dunya.js` | Yaprak, ağaç, arazi, Dünya, Ay |
| `katman-evren.js` | Güneş Sistemi, yıldızlar, Samanyolu, Yerel Grup, kozmik ağ |
| `ana.js` | Ölçek motoru, kamera, ışıma, arayüz |

Tarayıcı konsolunda `sim.git(7.2)`, log10 metre olarak verilen ölçeğe atlar.
