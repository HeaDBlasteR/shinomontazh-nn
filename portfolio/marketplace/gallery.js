"use strict";

const thumbnails = [...document.querySelectorAll(".thumbnail")];
const preview = document.querySelector("#slide-preview");
const mainImage = document.querySelector("#preview-image");
const caption = document.querySelector("#current-slide");
const download = document.querySelector("#download");
const enlarge = document.querySelector("#enlarge");
const lightbox = document.querySelector("#lightbox");
const lightboxTitle = document.querySelector("#lightbox-title");
const lightboxImage = document.querySelector("#lightbox-image");
let activeSlide = 0;

function showLightboxSlide() {
  lightboxTitle.textContent = caption.textContent;
  lightboxImage.src = mainImage.src;
  lightboxImage.alt = mainImage.alt;
}

function selectSlide(index) {
  const count = thumbnails.length;
  activeSlide = (index + count) % count;
  const thumbnail = thumbnails[activeSlide];
  const path = thumbnail.getAttribute("href");
  const title = thumbnail.querySelector("span").textContent;

  mainImage.src = path;
  mainImage.alt = `${title}. ${thumbnail.dataset.description}`;
  caption.textContent = `${activeSlide + 1} из ${count} · ${title}`;
  download.href = path;
  enlarge.href = path;
  thumbnails.forEach((link, i) => link.setAttribute("aria-current", i === activeSlide ? "true" : "false"));

  if (lightbox.open) showLightboxSlide();
}

function followsLink(event) {
  return event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
}

function navigateByKey(event) {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    selectSlide(activeSlide + (event.key === "ArrowRight" ? 1 : -1));
  }
}

thumbnails.forEach((thumbnail, index) => thumbnail.addEventListener("click", event => {
  if (followsLink(event)) return;
  event.preventDefault();
  selectSlide(index);
  preview.focus({ preventScroll: true });
  preview.scrollIntoView({ block: "start" });
}));

document.querySelector("#slide-navigation").hidden = false;
document.querySelector("#slide-prev").addEventListener("click", () => selectSlide(activeSlide - 1));
document.querySelector("#slide-next").addEventListener("click", () => selectSlide(activeSlide + 1));
preview.addEventListener("keydown", navigateByKey);
lightbox.addEventListener("keydown", navigateByKey);

enlarge.addEventListener("click", event => {
  if (followsLink(event) || typeof lightbox.showModal !== "function") return;
  event.preventDefault();
  showLightboxSlide();
  lightbox.showModal();
});
