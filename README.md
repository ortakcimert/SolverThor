# Solverthor

Solverthor, Chrome tarayıcısında tek bir kısayolla ekrandaki herhangi bir alanı seçip ekran görüntüsü alarak soruları yapay zeka (Gemini API) ile çözen bir uzantıdır.

## Özellikler
- **Tek Tuşla Alan Seçimi:** `Alt+S` kısayolu veya uzantı simgesi üzerinden ekranın istediğin bölgesini seç.
- **Hızlı Çözüm:** Seçilen alanın görüntüsünü Gemini API'ye gönderip adım adım çözümü ekrandaki küçük pencerede gösterir.
- **Özelleştirilebilir Ayarlar:** API anahtarı ve model adı uzantı arayüzünden kolayca değiştirilebilir.

## Kurulum
1. Bu repoyu bilgisayarınıza indirin (`Code > Download ZIP` veya `git clone`).
2. ZIP olarak indirdiyseniz dosyaları bir klasöre çıkarın.
3. Chrome'da adres çubuğuna `chrome://extensions` yazıp açın.
4. Sağ üstteki **Geliştirici modu** anahtarını açın.
5. Sol üstteki **Paketlenmemiş öğe yükle** butonuna tıklayın ve `solverthor` klasörünü seçin.

## Kullanım
1. Chrome'daki uzantı simgesine tıklayın, **Gemini API** anahtarınızı girin ve **Ayarları Kaydet**'e basın.
2. Herhangi bir web sayfasında veya tarayıcıda açık bir PDF'te `Alt+S` tuşuna basın.
3. Fareyle sorunun etrafını çizip bırakın. (`ESC` tuşu ile seçimi iptal edebilirsiniz.)

> **Not:** Chrome, güvenlik nedeniyle `chrome://` ile başlayan sistem sayfalarında ekran seçimine izin vermez. API anahtarınız yalnızca kendi tarayıcınızda (`chrome.storage.local`) saklanır.

## Kısayol Değiştirme
Kısayolu değiştirmek için `chrome://extensions/shortcuts` adresine gidebilirsiniz.

## Lisans
Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.
