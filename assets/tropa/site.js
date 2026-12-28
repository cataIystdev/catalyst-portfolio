"use strict";

const menu = document.querySelector(".menu");
const links = document.getElementById("links");
const compact = window.matchMedia("(max-width: 850px)");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (event.target !== menu && !links.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
// Порядок обхода Tab соответствует расположению ссылок в шапке.
function arrangeNavigation() {
  setMenu(false);
  if (compact.matches) menu.after(links);
  else document.querySelector(".top-action").before(links);
}
arrangeNavigation();
compact.addEventListener("change", arrangeNavigation);

const plan = document.getElementById("plan");
const dates = plan.querySelector("fieldset");
const days = [...document.querySelectorAll(".days details")];
const minus = document.getElementById("minus");
const plus = document.getElementById("plus");
const count = document.getElementById("count");
const total = document.getElementById("total");
const price = Number(document.querySelector(".from").dataset.price);
const maxGuests = Number(count.dataset.capacity);
const rubles = new Intl.NumberFormat("ru-RU", {
  style: "currency", currency: "RUB", maximumFractionDigits: 0
});
let guests = 1;

function updateDays() {
  const start = Number(dates.querySelector(":checked").value);
  days.forEach((day, offset) => {
    const time = day.querySelector("time");
    const number = String(start + offset).padStart(2, "0");
    time.dateTime = "2027-01-" + number;
    time.textContent = number + " января";
  });
}

function updateGuests(number) {
  guests = Math.max(1, Math.min(number, maxGuests));
  count.value = String(guests);
  total.value = rubles.format(guests * price);
  if (guests === 1 && document.activeElement === minus) plus.focus({preventScroll: true});
  if (guests === maxGuests && document.activeElement === plus) minus.focus({preventScroll: true});
  minus.disabled = guests === 1;
  plus.disabled = guests === maxGuests;
}

dates.addEventListener("change", updateDays);
minus.addEventListener("click", () => updateGuests(guests - 1));
plus.addEventListener("click", () => updateGuests(guests + 1));
updateDays();
updateGuests(guests);

for (const trigger of document.querySelectorAll("[data-plan]")) {
  trigger.addEventListener("click", () => {
    setMenu(false);
    plan.showModal();
    plan.scrollTop = 0;
  });
}
plan.querySelector(".close").addEventListener("click", () => plan.close());
plan.addEventListener("click", event => {
  if (event.target !== plan) return;
  const {left, top, right, bottom} = plan.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
    plan.close();
  }
});

function itinerary() {
  const departure = dates.querySelector(":checked").closest("label").textContent;
  const program = days.map(day => {
    const title = day.querySelector("summary span").textContent;
    const date = day.querySelector("time").textContent;
    return date + " · " + title + "\n" + day.querySelector("p").textContent;
  });
  const terms = [...document.querySelectorAll(".includes p")].map(paragraph => {
    const title = paragraph.querySelector("strong").textContent;
    return title + "\n" + paragraph.querySelector("span").textContent;
  });
  return [
    "ТРОПА · ВЫШЕ ОБЛАКОВ",
    "Красная Поляна · " + departure + " 2027 года",
    "3 дня, 2 ночи в горном доме",
    "",
    "Участников — " + guests,
    "Стоимость на одного — " + rubles.format(price),
    "Итого за поездку — " + total.value,
    "",
    program.join("\n\n"),
    "",
    terms.join("\n\n"),
    "",
    document.getElementById("disclaimer").textContent
  ].join("\n").replaceAll("\u00a0", " ").replaceAll("\n", "\r\n");
}

document.getElementById("download").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob(["\uFEFF", itinerary()], {type: "text/plain;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "tropa-" + days[0].querySelector("time").dateTime + ".txt";
  document.body.append(link);
  link.click();
  link.remove();
  // Браузеру нужно время, чтобы передать файл менеджеру загрузок.
  setTimeout(() => URL.revokeObjectURL(url), 30000);
});
