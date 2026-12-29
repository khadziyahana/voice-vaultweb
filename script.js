const CORRECT_PIN = "1234";

// Elemen DOM
const lockScreen = document.getElementById("lockScreen");
const vaultScreen = document.getElementById("vaultScreen");
const pinInput = document.getElementById("pinInput");
const pinStatus = document.getElementById("pinStatus");

// Fungsi Text-to-Speech (Suara Otomatis Bawaan Browser)
function speakText(text) {
    window.speechSynthesis.cancel(); // Hentikan suara sebelumnya jika ada
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID"; // Bahasa Indonesia
    utterance.rate = 0.95;    // Kecepatan bicara nyaman didengar
    window.speechSynthesis.speak(utterance);
}

// 1. Kontrol Aksesibilitas (Kontras Tinggi & Perbesar Teks)
document.getElementById("toggleContrast").addEventListener("click", function() {
    document.body.classList.toggle("high-contrast");
    const isPressed = document.body.classList.contains("high-contrast");
    this.setAttribute("aria-pressed", isPressed);
    speakText(isPressed ? "Mode kontras tinggi diaktifkan" : "Mode kontras tinggi dimatikan");
});

document.getElementById("toggleFont").addEventListener("click", function() {
    document.body.classList.toggle("large-text");
    const isPressed = document.body.classList.contains("large-text");
    this.setAttribute("aria-pressed", isPressed);
    speakText(isPressed ? "Ukuran teks diperbesar" : "Ukuran teks normal");
});

// 2. Logika Kunci PIN
document.getElementById("speakHintBtn").addEventListener("click", () => {
    speakText("Selamat datang di Voice Vault. Silakan masukkan 4 digit PIN Anda, lalu tekan tombol Buka Brankas.");
});

document.getElementById("unlockBtn").addEventListener("click", checkPin);
pinInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") checkPin();
});

function checkPin() {
    if (pinInput.value === CORRECT_PIN) {
        pinStatus.textContent = "";
        pinInput.value = "";
        lockScreen.classList.add("hidden");
        vaultScreen.classList.remove("hidden");
        speakText("PIN benar. Brankas catatan terbuka.");
        renderNotes();
    } else {
        pinStatus.textContent = "❌ PIN salah! Coba lagi.";
        speakText("PIN salah. Silakan coba lagi.");
        pinInput.value = "";
        pinInput.focus();
    }
}

document.getElementById("lockBtn").addEventListener("click", () => {
    vaultScreen.classList.add("hidden");
    lockScreen.classList.remove("hidden");
    speakText("Brankas telah dikunci kembali.");
});

// 3. Simpan & Baca Catatan dari LocalStorage
let notes = JSON.parse(localStorage.getItem("voiceVaultNotes")) || [
    {
        id: 1,
        title: "Contoh: Jadwal Minum Vitamin",
        content: "Jangan lupa minum vitamin D setelah sarapan pagi pukul 07.00."
    }
];

document.getElementById("saveNoteBtn").addEventListener("click", () => {
    const title = document.getElementById("noteTitle").value.trim();
    const content = document.getElementById("noteContent").value.trim();

    if (!title || !content) {
        speakText("Harap isi judul dan pesan terlebih dahulu.");
        alert("Judul dan isi pesan tidak boleh kosong!");
        return;
    }

    notes.unshift({ id: Date.now(), title, content });
    localStorage.setItem("voiceVaultNotes", JSON.stringify(notes));

    document.getElementById("noteTitle").value = "";
    document.getElementById("noteContent").value = "";
    
    speakText("Catatan berhasil disimpan ke kapsul.");
    renderNotes();
});

function renderNotes() {
    const listContainer = document.getElementById("notesList");
    listContainer.innerHTML = "";

    notes.forEach(note => {
        const div = document.createElement("div");
        div.className = "note-item";
        div.innerHTML = `
            <h4>${note.title}</h4>
            <p>${note.content}</p>
            <div class="note-actions">
                <button class="btn-primary" onclick="readNote(${note.id})">🔊 Bacakan</button>
                <button class="btn-danger" onclick="deleteNote(${note.id})">🗑️ Hapus</button>
            </div>
        `;
        listContainer.appendChild(div);
    });
}

window.readNote = function(id) {
    const note = notes.find(n => n.id === id);
    if (note) {
        speakText(`${note.title}. Isi pesan: ${note.content}`);
    }
};

window.deleteNote = function(id) {
    notes = notes.filter(n => n.id !== id);
    localStorage.setItem("voiceVaultNotes", JSON.stringify(notes));
    speakText("Catatan telah dihapus.");
    renderNotes();
};
