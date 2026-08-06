// @section: shared-state
const WHATSAPP_NUMBER = "972548673667";
const q = (selector, root = document) => root.querySelector(selector);
const qa = (selector, root = document) => [...root.querySelectorAll(selector)];
const pad = (value) => String(value).padStart(2, "0");

// @section: navigation-and-reveals
const header = q("#siteHeader");
const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 70);
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealElements = qa(".reveal");
const staggerGroups = [
  [".editorial-gallery", ".gallery-item"],
  [".mosaic", ".gallery-item"],
  [".interior-gallery", ".interior-photo"],
  [".amenities-list", "article"],
  [".reviews-grid", ".review-card"],
  [".install-app-shell", ".install-app-visual, .install-app-copy"],
  [".booking-shell", ".booking-form, .booking-summary"]
];

staggerGroups.forEach(([groupSelector, itemSelector]) => {
  qa(groupSelector).forEach((group) => {
    qa(itemSelector, group).forEach((item, index) => {
      item.classList.add("reveal-item");
      item.style.setProperty("--stagger-delay", `${Math.min(index, 7) * 90}ms`);
    });
  });
});
q(".location-copy")?.setAttribute("data-reveal", "right");
q(".location-action")?.setAttribute("data-reveal", "left");

if (!reduceMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("motion-ready");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -7% 0px" });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

// @section: booking-summary
const bookingForm = q("#bookingForm");
const guestType = q("#guestType");
const arrival = q("#date");
const nights = q("#nights");
const adults = q("#adults");
const children = q("#children");
const stay = q("#stay");
const notes = q("#notes");
const capacityLine = q("#capacityLine");
const capacityText = q("#capacityText");
const formStatus = q("#formStatus");

const formatArabicDate = (value) => {
  if (!value) return "—";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ar", { day: "numeric", month: "short", year: "numeric" }).format(date);
};

const getDepartureDate = () => {
  if (!arrival.value) return null;
  const date = new Date(`${arrival.value}T12:00:00`);
  const nightCount = Math.max(1, Number(nights.value) || 1);
  date.setDate(date.getDate() + nightCount);
  return date;
};

const numberPhrase = (value, singular, dual, plural) => {
  if (value === 1) return singular;
  if (value === 2) return dual;
  return `${value} ${plural}`;
};

const updateBookingSummary = () => {
  const adultCount = Math.max(0, Number(adults.value) || 0);
  const childCount = Math.max(0, Number(children.value) || 0);
  const guestCount = adultCount + childCount;
  const nightCount = Math.max(1, Number(nights.value) || 1);
  const departure = getDepartureDate();

  q("#summaryArrival").textContent = formatArabicDate(arrival.value);
  q("#summaryDeparture").textContent = departure
    ? new Intl.DateTimeFormat("ar", { day: "numeric", month: "short", year: "numeric" }).format(departure)
    : "—";
  q("#summaryGuestType").textContent = guestType.value || "لم يُحدد";
  q("#summaryNights").textContent = numberPhrase(nightCount, "ليلة واحدة", "ليلتان", "ليالٍ");
  q("#summaryGuests").textContent = numberPhrase(guestCount, "ضيف واحد", "ضيفان", "ضيوف");
  q("#summaryStay").textContent = stay.value || "لم يُحدد";

  capacityText.textContent = `${guestCount} من 12 ضيفاً`;
  capacityLine.classList.toggle("is-over", guestCount > 12);
  if (guestCount > 12) capacityText.textContent = `السعة القصوى 12 ضيفاً — العدد الحالي ${guestCount}`;
};

const today = new Date();
const todayISO = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
arrival.min = todayISO;
[guestType, arrival, nights, adults, children, stay, notes].forEach((field) => {
  field.addEventListener("input", updateBookingSummary);
  field.addEventListener("change", updateBookingSummary);
});
updateBookingSummary();

const setFieldError = (field, message = "") => {
  const error = q(`[data-error-for="${field.id}"]`);
  if (error) error.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
};

const validateBooking = () => {
  let valid = true;
  formStatus.textContent = "";
  [guestType, arrival, nights, adults, children, stay].forEach((field) => setFieldError(field));

  if (!guestType.value) { setFieldError(guestType, "يرجى اختيار نوع الضيوف."); valid = false; }
  if (!arrival.value) { setFieldError(arrival, "يرجى اختيار تاريخ الوصول."); valid = false; }
  else if (arrival.value < todayISO) { setFieldError(arrival, "يرجى اختيار تاريخ اليوم أو تاريخ لاحق."); valid = false; }

  const nightCount = Number(nights.value);
  if (!Number.isInteger(nightCount) || nightCount < 1 || nightCount > 30) {
    setFieldError(nights, "عدد الليالي يجب أن يكون بين 1 و30."); valid = false;
  }

  const adultCount = Number(adults.value);
  const childCount = Number(children.value || 0);
  if (!Number.isInteger(adultCount) || adultCount < 1) {
    setFieldError(adults, "يجب إضافة شخص بالغ واحد على الأقل."); valid = false;
  }
  if (!Number.isInteger(childCount) || childCount < 0) {
    setFieldError(children, "أدخل عدداً صحيحاً للصغار."); valid = false;
  }
  if (adultCount + childCount > 12) {
    setFieldError(adults, "السعة القصوى للشاليه هي 12 ضيفاً.");
    setFieldError(children, "خفّض مجموع الكبار والصغار إلى 12 أو أقل.");
    valid = false;
  }
  if (!stay.value) { setFieldError(stay, "يرجى اختيار نوع الإقامة."); valid = false; }

  if (!valid) {
    formStatus.textContent = "يرجى مراجعة الحقول المعلّمة قبل إرسال الطلب.";
    const firstInvalid = q('[aria-invalid="true"]', bookingForm);
    firstInvalid?.focus({ preventScroll: false });
  }
  return valid;
};

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  updateBookingSummary();
  if (!validateBooking()) return;

  const departure = getDepartureDate();
  const departureISO = departure
    ? `${departure.getFullYear()}-${pad(departure.getMonth() + 1)}-${pad(departure.getDate())}`
    : "—";
  const adultCount = Number(adults.value);
  const childCount = Number(children.value || 0);
  const message = [
    "*طلب حجز جديد — الشاليه الكاريبي*",
    "",
    `نوع الضيوف: ${guestType.value}`,
    `تاريخ الوصول: ${arrival.value}`,
    `تاريخ المغادرة: ${departureISO}`,
    `عدد الليالي: ${nights.value}`,
    `عدد الكبار: ${adultCount}`,
    `عدد الصغار: ${childCount}`,
    `إجمالي الضيوف: ${adultCount + childCount}`,
    `نوع الإقامة: ${stay.value}`,
    `ملاحظات: ${notes.value.trim() || "لا يوجد"}`,
    "",
    "أرجو تأكيد التوفر والسعر."
  ].join("\n");

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  formStatus.style.color = "var(--green)";
  formStatus.textContent = "تم تجهيز الطلب، يجري فتح واتساب الآن…";
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

// @section: pwa-installation
const installAppButton = q("#installAppButton");
const installHelpButton = q("#installHelpButton");
const installGuide = q("#installGuide");
const installStatus = q("#installStatus");
let deferredInstallPrompt = null;

const isStandaloneApp = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
const isIOSDevice = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent);

const setInstallStatus = (message, state = "") => {
  if (!installStatus) return;
  installStatus.textContent = message;
  installStatus.classList.toggle("is-success", state === "success");
  installStatus.classList.toggle("is-warning", state === "warning");
};

const syncInstallExperience = () => {
  if (isStandaloneApp()) {
    document.documentElement.classList.add("pwa-installed");
    if (installAppButton) installAppButton.hidden = true;
    setInstallStatus("التطبيق مثبت على جهازك ويمكنك فتحه مباشرة من الشاشة الرئيسية.", "success");
    return;
  }
  if (isIOSDevice()) {
    if (installAppButton) installAppButton.hidden = true;
    setInstallStatus("على iPhone: افتح الموقع في Safari ثم استخدم «مشاركة ← إضافة إلى الشاشة الرئيسية».", "warning");
  }
};

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (installAppButton) installAppButton.hidden = false;
  setInstallStatus("التطبيق جاهز للتثبيت المجاني على جهازك.", "success");
});

installAppButton?.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    installGuide.hidden = false;
    installHelpButton?.setAttribute("aria-expanded", "true");
    setInstallStatus("استخدم تعليمات جهازك الظاهرة أدناه لإضافة التطبيق.", "warning");
    return;
  }
  deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installAppButton.hidden = true;
  setInstallStatus(
    choice.outcome === "accepted" ? "تم قبول التثبيت. سيظهر التطبيق على شاشتك الرئيسية خلال لحظات." : "يمكنك تثبيت التطبيق لاحقاً من قائمة المتصفح.",
    choice.outcome === "accepted" ? "success" : "warning"
  );
});

installHelpButton?.addEventListener("click", () => {
  const willOpen = installGuide.hidden;
  installGuide.hidden = !willOpen;
  installHelpButton.setAttribute("aria-expanded", String(willOpen));
  installHelpButton.textContent = willOpen ? "إخفاء التعليمات" : "طريقة التثبيت";
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  syncInstallExperience();
});
window.matchMedia("(display-mode: standalone)").addEventListener?.("change", syncInstallExperience);
syncInstallExperience();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("./sw.js");
      await registration.update();
    } catch (error) {
      console.warn("تعذر تفعيل وضع التطبيق دون اتصال:", error);
    }
  });
}

// @section: floating-whatsapp
const whatsappFloat = q("#whatsappFloat");
whatsappFloat?.addEventListener("click", () => {
  whatsappFloat.setAttribute("aria-label", "فتح واتساب للاستفسار عن توفر الشاليه");
});

// @section: lightbox
const lightbox = q("#lightbox");
const lightboxImage = q("#lightboxImage");
const lightboxClose = q("#lightboxClose");
let lastFocusedElement = null;

const openLightbox = (src, alt) => {
  lastFocusedElement = document.activeElement;
  lightboxImage.src = src;
  lightboxImage.alt = alt || "صورة مكبرة من الشاليه";
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  lightboxClose.focus();
};
const closeLightbox = () => {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  lastFocusedElement?.focus?.();
};
qa("[data-lightbox]").forEach((button) => button.addEventListener("click", () => {
  openLightbox(button.dataset.lightbox, q("img", button)?.alt);
}));
lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => { if (event.target === lightbox) closeLightbox(); });

// @section: cinematic-tour
const tour = q("#cinematicTour");
const tourSlides = qa(".tour-slide", tour);
const tourTitle = q("#tourTitle");
const tourCaption = q("#tourCaption");
const tourCurrent = q("#tourCurrent");
const tourTotal = q("#tourTotal");
const tourProgress = q("#tourProgress");
const tourClose = q("#tourClose");
const tourPause = q("#tourPause");
const tourCopy = q(".tour-copy", tour);
let tourIndex = 0;
let tourTimer = null;
let isTourPaused = false;

const updateTour = (index) => {
  tourIndex = (index + tourSlides.length) % tourSlides.length;
  tourSlides.forEach((slide, slideIndex) => slide.classList.toggle("is-active", slideIndex === tourIndex));
  const activeSlide = tourSlides[tourIndex];
  tourTitle.textContent = activeSlide.dataset.title;
  tourCaption.textContent = activeSlide.dataset.caption;
  tourCurrent.textContent = pad(tourIndex + 1);
  tourTotal.textContent = pad(tourSlides.length);
  tourProgress.style.setProperty("--tour-progress", String((tourIndex + 1) / tourSlides.length));
  if (!reduceMotion) {
    tourCopy.classList.remove("is-changing");
    void tourCopy.offsetWidth;
    tourCopy.classList.add("is-changing");
  }
};

const clearTourTimer = () => {
  if (tourTimer) window.clearInterval(tourTimer);
  tourTimer = null;
};
const startTourTimer = () => {
  clearTourTimer();
  if (!isTourPaused && !reduceMotion) {
    tourTimer = window.setInterval(() => updateTour(tourIndex + 1), 6500);
  }
};
const openTour = () => {
  lastFocusedElement = document.activeElement;
  tour.classList.add("is-open");
  tour.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  isTourPaused = false;
  tourPause.classList.remove("is-paused");
  tourPause.setAttribute("aria-label", "إيقاف العرض مؤقتاً");
  updateTour(0);
  startTourTimer();
  window.setTimeout(() => tourClose.focus(), 100);
};
const closeTour = () => {
  clearTourTimer();
  tour.classList.remove("is-open");
  tour.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  lastFocusedElement?.focus?.();
};

qa("[data-tour-open]").forEach((button) => button.addEventListener("click", openTour));
tourClose.addEventListener("click", closeTour);
q("#tourNext").addEventListener("click", () => { updateTour(tourIndex + 1); startTourTimer(); });
q("#tourPrev").addEventListener("click", () => { updateTour(tourIndex - 1); startTourTimer(); });
tourPause.addEventListener("click", () => {
  isTourPaused = !isTourPaused;
  tourPause.classList.toggle("is-paused", isTourPaused);
  tourPause.setAttribute("aria-label", isTourPaused ? "استئناف العرض" : "إيقاف العرض مؤقتاً");
  if (isTourPaused) clearTourTimer(); else startTourTimer();
});

tour.addEventListener("pointerdown", (event) => {
  tour.dataset.pointerX = String(event.clientX);
});
tour.addEventListener("pointerup", (event) => {
  const startX = Number(tour.dataset.pointerX || event.clientX);
  const delta = event.clientX - startX;
  if (Math.abs(delta) > 55) {
    updateTour(tourIndex + (delta < 0 ? 1 : -1));
    startTourTimer();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (tour.classList.contains("is-open")) closeTour();
    else if (lightbox.classList.contains("is-open")) closeLightbox();
  }
  if (tour.classList.contains("is-open") && event.key === "ArrowLeft") {
    updateTour(tourIndex + 1); startTourTimer();
  }
  if (tour.classList.contains("is-open") && event.key === "ArrowRight") {
    updateTour(tourIndex - 1); startTourTimer();
  }
});
