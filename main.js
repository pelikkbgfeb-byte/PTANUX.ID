// =================================================================
// 1. LOGIKA PINDAH HALAMAN (LANDING PAGE -> WORKSPACE)
// =================================================================
document.getElementById("btnStartApp").addEventListener("click", () => {
    document.getElementById("landingPage").classList.add("hidden");
    document.getElementById("toolsPage").classList.remove("hidden");
});


// =================================================================
// 2. INISIALISASI VARIABEL WORKSPACE
// =================================================================
const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const uploadContent = document.getElementById("uploadContent");
const imagePreview = document.getElementById("imagePreview");
const btnExtract = document.getElementById("btnExtract");
const loadingArea = document.getElementById("loadingArea");
const progressText = document.getElementById("progressText");
const resultArea = document.getElementById("resultArea");
const outputBox = document.getElementById("outputBox");
const btnCopy = document.getElementById("btnCopy");

// Variabel Fitur Sultan Baru
const btnTranslate = document.getElementById("btnTranslate");
const btnSpeak = document.getElementById("btnSpeak");
const btnDownloadTxt = document.getElementById("btnDownloadTxt");

let isTranslated = false;
let originalText = "";


// =================================================================
// 3. LOGIKA UPLOAD GAMBAR & PREVIEW
// =================================================================
dropZone.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            imagePreview.src = event.target.result;
            imagePreview.classList.remove("hidden");
            uploadContent.classList.add("hidden");
            btnExtract.disabled = false; // Tombol Scan menyala aktif
        }
        reader.readAsDataURL(file);
    }
});


// =================================================================
// 4. PROSES INTI OCR UTAMA (IMAGE TO TEXT)
// =================================================================
btnExtract.addEventListener("click", async () => {
    const imageSrc = imagePreview.src;
    if (!imageSrc) return;

    // Tampilkan animasi loading, sembunyikan hasil lama
    loadingArea.classList.remove("hidden");
    resultArea.classList.add("hidden");
    btnExtract.disabled = true;
    isTranslated = false;
    btnTranslate.innerHTML = '<i class="fas fa-language"></i> Terjemahkan ke Indo';

    try {
        // Panggil library Tesseract AI untuk scan Bahasa Indo + Inggris
        const result = await Tesseract.recognize(
            imageSrc,
            'ind+eng', 
            { logger: m => {
                if (m.status === 'recognizing text') {
                    progressText.innerText = `AI lagi baca teks: ${Math.round(m.progress * 100)}%`;
                }
            }}
        );

        originalText = result.data.text ? result.data.text.trim() : "";
        outputBox.value = originalText || "Teks dokumen gak terbaca jelas, cukk. Pastiin fotonya terang!";
        
        if (originalText) {
            resultArea.classList.remove("hidden"); // Boks hasil jebol otomatis
        }
    } catch (error) {
        console.error(error);
        alert("Gagal memproses dokumen korporat.");
    } finally {
        loadingArea.classList.add("hidden");
        btnExtract.disabled = false;
    }
});


// =================================================================
// 5. FITUR SULTAN: AUTO TRANSLATE (TANPA API KEY / GRATIS)
// =================================================================
btnTranslate.addEventListener("click", async () => {
    const currentText = outputBox.value;
    if (!currentText) return;

    if (!isTranslated) {
        btnTranslate.innerText = "Menerjemahkan...";
        try {
            // Menggunakan jalur API Google Translate Publik yang cepat & anti-limit
            const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=id&dt=t&q=${encodeURIComponent(currentText)}`);
            const data = await res.json();
            let translatedText = data[0].map(item => item[0]).join("");
            
            outputBox.value = translatedText;
            btnTranslate.innerHTML = '<i class="fas fa-undo"></i> Kembalikan Teks Asli';
            isTranslated = true;
        } catch (error) {
            alert("Gagal menerjemahkan teks, cukk.");
            btnTranslate.innerHTML = '<i class="fas fa-language"></i> Terjemahkan ke Indo';
        }
    } else {
        // Kembalikan ke teks sebelum diterjemahkan
        outputBox.value = originalText;
        btnTranslate.innerHTML = '<i class="fas fa-language"></i> Terjemahkan ke Indo';
        isTranslated = false;
    }
});


// =================================================================
// 6. FITUR SULTAN: TEXT TO SPEECH (AI VOICE READER)
// =================================================================
btnSpeak.addEventListener("click", () => {
    const textToRead = outputBox.value;
    if (!textToRead) return;

    if ('speechSynthesis' in window) {
        // Jika suara AI sedang jalan lalu diklik lagi, dia bakal berhenti (Toggle)
        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            btnSpeak.innerHTML = '<i class="fas fa-volume-up"></i> Dengarkan Suara';
            return;
        }

        const utterance = new SpeechSynthesisUtterance(textToRead);
        
        // Otomatis deteksi bahasa suara: Jika di-translate pakai logat Indo, jika asli pake logat Inggris
        utterance.lang = isTranslated ? 'id-ID' : 'en-US';
        
        utterance.onend = () => {
            btnSpeak.innerHTML = '<i class="fas fa-volume-up"></i> Dengarkan Suara';
        };

        btnSpeak.innerHTML = '<i class="fas fa-stop"></i> Berhentikan Suara';
        window.speechSynthesis.speak(utterance);
    } else {
        alert("Browser HP lu kagak mendukung fitur text-to-speech, cukk.");
    }
});


// =================================================================
// 7. FITUR SULTAN: DOWNLOAD DOKUMEN MENJADI FILE .TXT
// =================================================================
btnDownloadTxt.addEventListener("click", () => {
    const textData = outputBox.value;
    if (!textData) return;

    const blob = new Blob([textData], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    
    a.href = url;
    a.download = `ScanText_ANUXSTORE_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});


// =================================================================
// 8. COPAST SEKALI KLIK (COPY TO CLIPBOARD)
// =================================================================
btnCopy.addEventListener("click", () => {
    outputBox.select();
    document.execCommand("copy");
    alert("Teks berhasil disalin ke clipboard!");
});
