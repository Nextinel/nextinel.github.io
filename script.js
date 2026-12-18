"use strict";

const translations = {
  "en": {
    "navigation": "Navigation",
    "language": "Language",
    "navContact": "Contact",
    "contactTitle": "Contact",
    "contactMe": "Contact me",
    "copyError": "Discord username: nextinel",
    "copied": "Discord username copied.",
    "backTop": "Back to top ↑",
    "close": "Close",
    "openYoutube": "Open on YouTube ↗",
    "play": "Watch video",
    "empty": "No video demonstrations yet.",
    "role": "Roblox developer",
    "navWork": "Work",
    "workTitle": "Selected work",
    "bio": "I've been developing in Luau for over 5 years. I build gameplay systems, GUIs and tools for Roblox Studio.",
    "details": "I work with modular architecture, OOP, typing, client/server networking, optimization and exploit protection.",
    "contactIntro": "Send me a message if you'd like to discuss a project.",
    "copy": "[copy]",
    "limits": "Individual systems only. No exploits, full games or team work.",
    "pageTitle": "Nextinel — Developer",
    "watch": "YouTube ↗"
  },
  "ru": {
    "navigation": "Навигация",
    "language": "Язык",
    "navContact": "Контакты",
    "contactTitle": "Контакты",
    "contactMe": "Связаться со мной",
    "copyError": "Ник Discord: nextinel",
    "copied": "Ник Discord скопирован.",
    "backTop": "Наверх ↑",
    "close": "Закрыть",
    "openYoutube": "Открыть на YouTube ↗",
    "play": "Смотреть видео",
    "empty": "Пока нет видеодемонстраций.",
    "role": "Roblox-разработчик",
    "navWork": "Работы",
    "workTitle": "Мои работы",
    "bio": "Более 5 лет занимаюсь разработкой на Luau. Пишу игровые системы, GUI и инструменты для Roblox Studio.",
    "details": "Модульная архитектура, ООП, типизация, клиент-серверное взаимодействие, оптимизация и защита от эксплойтов.",
    "contactIntro": "Если есть задача — напишите мне.",
    "copy": "[копировать]",
    "limits": "Разрабатываю отдельные системы. Не пишу эксплойты, не делаю игры целиком и не работаю в командах.",
    "pageTitle": "Nextinel — Разработчик",
    "watch": "YouTube ↗"
  }
};
const LANGUAGE_KEY = "nextinel.language";

function preferredLanguage() {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (saved === "ru" || saved === "en") return saved;
  } catch { /* Storage may be disabled. */ }
  const browserLanguage = navigator.languages?.[0] || navigator.language || "en";
  return /^ru(?:-|$)/i.test(browserLanguage) ? "ru" : "en";
}

let language = preferredLanguage();
let activeVideo = null;
let copyState = "";
const gallery = document.getElementById("video-gallery");
const galleryStatus = document.getElementById("gallery-status");
const modal = document.getElementById("video-modal");
const videoContainer = document.getElementById("video-container");

function t(key) {
  return translations[language][key] ?? translations.en[key] ?? key;
}
function videoText(video, field) {
  return video[field + "_" + language] ?? video[field] ?? "";
}
function youtubeId(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase();
    let id = null;
    if (host === "youtu.be") id = url.pathname.split("/")[1];
    if (["www.youtube.com", "youtube.com", "m.youtube.com"].includes(host)) {
      id = url.searchParams.get("v") || (/^\/(embed|shorts)\//.test(url.pathname) ? url.pathname.split("/")[2] : null);
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(id || "") ? id : null;
  } catch { return null; }
}

const videos = (typeof portfolioVideos !== "undefined" && Array.isArray(portfolioVideos) ? portfolioVideos : [])
  .filter(video => video && youtubeId(video.youtube_url));

function updateVideoCard(card, video) {
  const title = videoText(video, "title");
  const description = videoText(video, "description");
  card.querySelector("h3").textContent = title;
  const desc = card.querySelector("p");
  desc.textContent = description;
  desc.hidden = !description;
  card.querySelector(".video-preview").setAttribute("aria-label", t("play") + ": " + title);
  card.querySelector(".video-link").textContent = t("watch");
}
function renderGallery() {
  gallery.replaceChildren();
  for (const video of videos) {
    const id = youtubeId(video.youtube_url);
    const url = "https://www.youtube.com/watch?v=" + id;
    const card = document.createElement("article");
    card.className = "video-item";
    const preview = document.createElement("a");
    preview.href = url;
    preview.target = "_blank";
    preview.rel = "noopener noreferrer";
    preview.className = "video-preview";
    const image = document.createElement("img");
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.src = video.thumbnail_url || "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
    const play = document.createElement("span");
    play.className = "play";
    play.setAttribute("aria-hidden", "true");
    preview.append(image, play);
    preview.addEventListener("click", event => {
      // YouTube embeds can fail with a file:// origin; use the original link locally.
      if (location.protocol === "file:" || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !modal.showModal) return;
      event.preventDefault();
      openVideo(video);
    });
    const info = document.createElement("div");
    info.className = "video-info";
    const labels = document.createElement("div");
    labels.append(document.createElement("h3"), document.createElement("p"));
    const directLink = document.createElement("a");
    directLink.href = url;
    directLink.target = "_blank";
    directLink.rel = "noopener noreferrer";
    directLink.className = "video-link";
    info.append(labels, directLink);
    card.append(preview, info);
    updateVideoCard(card, video);
    gallery.append(card);
  }
  galleryStatus.hidden = videos.length > 0;
  galleryStatus.textContent = t("empty");
}
function updateModalTitle() {
  if (!activeVideo) return;
  const title = videoText(activeVideo, "title");
  document.getElementById("modal-title").textContent = title;
  const frame = videoContainer.querySelector("iframe");
  if (frame) frame.title = title;
}
function openVideo(video) {
  const id = youtubeId(video.youtube_url);
  if (!id) return;
  activeVideo = video;
  const frame = document.createElement("iframe");
  frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1";
  frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  frame.allowFullscreen = true;
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  videoContainer.replaceChildren(frame);
  document.getElementById("open-youtube").href = "https://www.youtube.com/watch?v=" + id;
  updateModalTitle();
  modal.showModal();
}
function applyLanguage(next, persist = false) {
  if (!Object.hasOwn(translations, next)) return;
  language = next;
  document.documentElement.lang = next;
  document.title = t("pageTitle");
  for (const item of document.querySelectorAll("[data-i18n]")) item.textContent = t(item.dataset.i18n);
  for (const item of document.querySelectorAll("[data-i18n-label]")) item.setAttribute("aria-label", t(item.dataset.i18nLabel));
  for (const button of document.querySelectorAll("[data-language]")) button.setAttribute("aria-pressed", String(button.dataset.language === next));
  [...gallery.children].forEach((card, index) => updateVideoCard(card, videos[index]));
  galleryStatus.textContent = t("empty");
  updateModalTitle();
  document.getElementById("copy-status").textContent = copyState ? t(copyState) : "";
  if (persist) {
    try { localStorage.setItem(LANGUAGE_KEY, next); } catch { /* Storage may be disabled. */ }
  }
}

for (const button of document.querySelectorAll("[data-language]")) {
  button.addEventListener("click", () => applyLanguage(button.dataset.language, true));
}
document.getElementById("close-modal").addEventListener("click", () => modal.close());
modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });
modal.addEventListener("close", () => { videoContainer.replaceChildren(); activeVideo = null; });
document.getElementById("copy-discord").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("nextinel");
    copyState = "copied";
  } catch {
    copyState = "copyError";
  }
  document.getElementById("copy-status").textContent = t(copyState);
});

applyLanguage(language);
renderGallery();
