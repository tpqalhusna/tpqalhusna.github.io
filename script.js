/**
 * ==========================================================================
 * UNDANGAN DIGITAL: HAUL, ISTIGHOSAH & DOA BERSAMA
 * ==========================================================================
 * Konfigurasi data terpusat dan logika interaktif (Vanilla JavaScript).
 */

// ==========================================================================
// 1. KONFIGURASI DATA ACARA (SESUAI PAMFLET RESMI)
// ==========================================================================
const invitationData = {
  eventName: "Undangan Do'a & Istighosah (Peringatan Haul)",
  personName: "Ayahanda H. Damanhury, Ibunda Hj. Armapuri, & Adinda H. Mursal Azis",
  hostName: "Dr. H. Sudirman D Hury, S.H., MM., M.Sc.",
  dateTime: "2026-09-20T08:30:00+07:00",
  displayDate: "Minggu, 20 September 2026",
  time: "08.30 WIB – Selesai",
  venue: "Masjid Jami' Al-Husna",
  address: "Admiralty Residence Blok B.23, Pondok Labu, Jakarta Selatan",
  mapsUrl: "https://maps.google.com/?q=Masjid+Jami+Al-Husna+Admiralty+Residence+Pondok+Labu+Jakarta+Selatan",
  mapsEmbedUrl: "",
  whatsappNumber: "08568861945",
  audioSource: "assets/audio/backsound.mp3"
};

// ==========================================================================
// 2. INISIALISASI SAAT DOM SIAP
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  initGuestName();
  hydrateDataContent();
  initCalendarLink();
  initCopyAddress();
  initWhatsAppRSVP();
  initCountdown();
  initCoverAndAudio();
  initScrollEffects();
});

// ==========================================================================
// 3. PERSONALISASI NAMA TAMU DARI QUERY URL (?to=...)
// ==========================================================================
let sanitizedGuestName = "Tamu Undangan";

function initGuestName() {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const rawToParam = urlParams.get("to");

    if (rawToParam && rawToParam.trim().length > 0) {
      // Potong maksimal 80 karakter untuk keamanan dan kerapian tampilan
      sanitizedGuestName = rawToParam.trim().substring(0, 80);
    }
  } catch (e) {
    console.warn("Gagal membaca query parameter URL:", e);
    sanitizedGuestName = "Tamu Undangan";
  }

  // Gunakan textContent untuk mencegah XSS injection
  const guestNameCoverEl = document.getElementById("guest-name-cover");
  if (guestNameCoverEl) {
    guestNameCoverEl.textContent = sanitizedGuestName;
  }

  const guestNameRsvpEl = document.getElementById("guest-name-rsvp");
  if (guestNameRsvpEl) {
    guestNameRsvpEl.textContent = sanitizedGuestName;
  }
}

// ==========================================================================
// 4. HIDRASI KONTEN DARI CONFIG (invitationData)
// ==========================================================================
function hydrateDataContent() {
  // Update seluruh elemen dengan atribut [data-bind]
  const bindElements = document.querySelectorAll("[data-bind]");
  bindElements.forEach((el) => {
    const key = el.getAttribute("data-bind");
    if (key && invitationData[key] !== undefined) {
      el.textContent = invitationData[key];
    }
  });

  // Tautan Google Maps
  const mapsBtn = document.getElementById("btn-open-maps");
  if (mapsBtn && invitationData.mapsUrl) {
    mapsBtn.href = invitationData.mapsUrl;
  }

  const directionsBtn = document.getElementById("btn-directions");
  if (directionsBtn && invitationData.mapsUrl) {
    directionsBtn.href = invitationData.mapsUrl;
  }

  // Peta Iframe Embed
  const mapIframe = document.getElementById("map-iframe");
  const mapPlaceholder = document.getElementById("map-placeholder");
  if (mapIframe && mapPlaceholder) {
    if (invitationData.mapsEmbedUrl && invitationData.mapsEmbedUrl.trim() !== "") {
      mapIframe.src = invitationData.mapsEmbedUrl;
      mapIframe.style.display = "block";
      mapPlaceholder.style.display = "none";
    } else {
      mapIframe.style.display = "none";
      mapPlaceholder.style.display = "flex";
    }
  }
}

// ==========================================================================
// 5. GENERATOR TAUTAN GOOGLE CALENDAR
// ==========================================================================
function initCalendarLink() {
  const calBtn = document.getElementById("btn-save-calendar");
  if (!calBtn) return;

  try {
    const startDate = new Date(invitationData.dateTime);
    if (isNaN(startDate.getTime())) {
      calBtn.style.display = "none";
      return;
    }

    // Durasi default 3 jam
    const endDate = new Date(startDate.getTime() + (3 * 60 * 60 * 1000));

    const formatGCalDate = (d) => {
      return d.toISOString().replace(/-|:|\.\d+/g, "");
    };

    const startFormatted = formatGCalDate(startDate);
    const endFormatted = formatGCalDate(endDate);

    const title = `${invitationData.eventName}`;
    const details = `Undangan Do'a & Istighosah Peringatan Haul yang diselenggarakan oleh ${invitationData.hostName}.`;
    const location = `${invitationData.venue}, ${invitationData.address}`;

    const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startFormatted}/${endFormatted}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}`;

    calBtn.href = gcalUrl;
  } catch (e) {
    console.error("Gagal membuat tautan Google Calendar:", e);
    calBtn.style.display = "none";
  }
}

// ==========================================================================
// 6. SALIN ALAMAT & NOTIFIKASI TOAST
// ==========================================================================
function initCopyAddress() {
  const copyBtn = document.getElementById("btn-copy-address");
  if (!copyBtn) return;

  copyBtn.addEventListener("click", () => {
    const textToCopy = `${invitationData.venue} - ${invitationData.address}`;

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        showToast("Alamat berhasil disalin");
      }).catch(() => {
        fallbackCopyText(textToCopy);
      });
    } else {
      fallbackCopyText(textToCopy);
    }
  });
}

function fallbackCopyText(text) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed";
  textArea.style.left = "-999999px";
  textArea.style.top = "-999999px";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();

  try {
    document.execCommand("copy");
    showToast("Alamat berhasil disalin");
  } catch (err) {
    showToast("Gagal menyalin alamat");
  } finally {
    document.body.removeChild(textArea);
  }
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-message");
  if (!toast) return;

  if (toastMsg) {
    toastMsg.textContent = message;
  }

  toast.classList.add("show");

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// ==========================================================================
// 7. HITUNG MUNDUR (COUNTDOWN TIMER)
// ==========================================================================
function initCountdown() {
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minutesEl = document.getElementById("cd-minutes");
  const secondsEl = document.getElementById("cd-seconds");
  const gridEl = document.getElementById("countdown-grid");
  const expiredEl = document.getElementById("countdown-expired-msg");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const targetDate = new Date(invitationData.dateTime);
  if (isNaN(targetDate.getTime())) {
    if (gridEl) gridEl.style.display = "none";
    return;
  }

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate.getTime() - now;

    if (distance <= 0) {
      if (gridEl) gridEl.style.display = "none";
      if (expiredEl) {
        expiredEl.style.display = "block";
        expiredEl.textContent = "Acara telah dimulai";
      }
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = String(Math.max(0, days)).padStart(2, "0");
    hoursEl.textContent = String(Math.max(0, hours)).padStart(2, "0");
    minutesEl.textContent = String(Math.max(0, minutes)).padStart(2, "0");
    secondsEl.textContent = String(Math.max(0, seconds)).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

// ==========================================================================
// 8. KONFIRMASI KEHADIRAN VIA WHATSAPP (RSVP)
// ==========================================================================
function initWhatsAppRSVP() {
  const btnHadir = document.getElementById("btn-rsvp-yes");
  const btnTidak = document.getElementById("btn-rsvp-no");

  let cleanPhone = invitationData.whatsappNumber.replace(/[^0-9]/g, "");
  if (cleanPhone.startsWith("0")) {
    cleanPhone = "62" + cleanPhone.slice(1);
  }

  if (btnHadir) {
    btnHadir.addEventListener("click", () => {
      const msg = `Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\nSaya *${sanitizedGuestName}* mengonfirmasi insyaAllah *HADIR* pada acara *${invitationData.eventName}*.\n\nTerima kasih.`;
      const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, "_blank");
    });
  }

  if (btnTidak) {
    btnTidak.addEventListener("click", () => {
      const msg = `Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\nSaya *${sanitizedGuestName}* menyampaikan permohonan maaf *BERHALANGAN HADIR* pada acara *${invitationData.eventName}*.\n\nSemoga acara berlangsung dengan lancar dan penuh keberkahan.`;
      const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, "_blank");
    });
  }
}

// ==========================================================================
// 9. COVER OVERLAY & KONTROL AUDIO BACKSOUND
// ==========================================================================
let isAudioPlaying = false;

function initCoverAndAudio() {
  const coverOverlay = document.getElementById("cover-overlay");
  const btnOpen = document.getElementById("btn-open-invitation");
  const bgAudio = document.getElementById("bg-audio");
  const btnToggleMusic = document.getElementById("btn-toggle-music");
  const iconMusicOn = document.getElementById("icon-music-on");
  const iconMusicOff = document.getElementById("icon-music-off");

  // Update source audio jika disediakan di konfigurasi
  if (bgAudio && invitationData.audioSource) {
    const audioSrc = bgAudio.querySelector("source");
    if (audioSrc) {
      audioSrc.src = invitationData.audioSource;
      bgAudio.load();
    }
  }

  function updateMusicIcons(playing) {
    if (iconMusicOn && iconMusicOff) {
      iconMusicOn.style.display = playing ? "block" : "none";
      iconMusicOff.style.display = playing ? "none" : "block";
    }
    if (btnToggleMusic) {
      if (playing) {
        btnToggleMusic.classList.add("playing");
      } else {
        btnToggleMusic.classList.remove("playing");
      }
    }
  }

  // Tombol Buka Undangan
  if (btnOpen && coverOverlay) {
    btnOpen.addEventListener("click", () => {
      coverOverlay.classList.add("unlocked");
      document.body.classList.remove("is-locked");

      // Coba putar audio secara aman setelah interaksi pengguna
      if (bgAudio) {
        bgAudio.play().then(() => {
          isAudioPlaying = true;
          updateMusicIcons(true);
        }).catch((err) => {
          // Browser memblokir atau file audio belum tersedia
          console.info("Audio belum diputar atau file audio belum tersedia:", err.message);
          isAudioPlaying = false;
          updateMusicIcons(false);
        });
      }
    });
  }

  // Tombol Floating Toggle Musik
  if (btnToggleMusic && bgAudio) {
    btnToggleMusic.addEventListener("click", () => {
      if (isAudioPlaying) {
        bgAudio.pause();
        isAudioPlaying = false;
        updateMusicIcons(false);
      } else {
        bgAudio.play().then(() => {
          isAudioPlaying = true;
          updateMusicIcons(true);
        }).catch((err) => {
          console.info("Audio tidak dapat diputar:", err.message);
          isAudioPlaying = false;
          updateMusicIcons(false);
        });
      }
    });
  }
}

// ==========================================================================
// 10. EFEK SCROLL (REVEAL & BACK TO TOP)
// ==========================================================================
function initScrollEffects() {
  // Reveal animasi dengan IntersectionObserver
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    });

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    // Fallback jika browser sangat lawas
    revealElements.forEach((el) => el.classList.add("active"));
  }

  // Tombol Back to Top
  const backToTopBtn = document.getElementById("btn-back-to-top");
  if (backToTopBtn) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 350) {
        backToTopBtn.style.opacity = "1";
        backToTopBtn.style.pointerEvents = "auto";
      } else {
        backToTopBtn.style.opacity = "0";
        backToTopBtn.style.pointerEvents = "none";
      }
    }, { passive: true });

    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }
}
