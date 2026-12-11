"use strict";

const categories = {
  power: "Электроинструмент",
  hand: "Ручной инструмент",
  accessories: "Оснастка"
};

const products = [
  {
    name: "Дрель-шуруповёрт ВК-18",
    category: "power",
    price: 8490,
    stock: true,
    photo: "drill",
    photoPosition: "52% 56%",
    highlight: "18 В · до 42 Н·м",
    description: "Для сверления дерева и сборки мебели. Две скорости помогают отдельно подобрать режим для сверла и крепежа.",
    specs: [["Напряжение", "18 В"], ["Крутящий момент", "42 Н·м"], ["Диаметр патрона", "до 10 мм"], ["Комплект", "Аккумулятор 2 А·ч, зарядное устройство"]]
  },
  {
    name: "Торцовочная пила ВК-216",
    category: "power",
    price: 16990,
    stock: false,
    photo: "circular-saw",
    highlight: "1 500 Вт · диск 216 мм",
    description: "Для поперечного и углового реза досок, плинтусов и заготовок. Поворотный стол фиксируется на распространённых углах.",
    specs: [["Мощность", "1 500 Вт"], ["Диаметр диска", "216 мм"], ["Рез под 90°", "до 60 × 120 мм"], ["Поворот стола", "до 45° в обе стороны"]]
  },
  {
    name: "Струбцина ВК-300",
    category: "hand",
    price: 1490,
    stock: true,
    photo: "clamp",
    highlight: "Захват 300 мм · вылет 80 мм",
    description: "Удерживает заготовки при склейке и сборке. Съёмные накладки на губках защищают лицевую поверхность древесины.",
    specs: [["Раскрытие", "300 мм"], ["Вылет губок", "80 мм"], ["Направляющая", "Сталь"], ["Регулировка", "Винтовая"]]
  },
  {
    name: "Шлифмашина ВК-125",
    category: "power",
    price: 6290,
    stock: true,
    photo: "sander",
    photoPosition: "center 37%",
    highlight: "320 Вт · подошва 125 мм",
    description: "Эксцентриковая шлифмашина для подготовки столешниц, фасадов и деталей к покрытию. Диски меняются с помощью липучки.",
    specs: [["Мощность", "320 Вт"], ["Диаметр подошвы", "125 мм"], ["Ход эксцентрика", "2,5 мм"], ["Пылеотвод", "Мешок и патрубок"]]
  },
  {
    name: "Ножовка ВК-450",
    category: "hand",
    price: 1190,
    stock: true,
    photo: "hand-saw",
    highlight: "Полотно 450 мм · 7 TPI",
    description: "Ручная пила для досок и брусков. Крупный зуб подходит для быстрого поперечного реза древесины.",
    specs: [["Длина полотна", "450 мм"], ["Шаг зубьев", "7 зубьев на дюйм"], ["Полотно", "Сталь"], ["Рукоять", "Дерево"]]
  },
  {
    name: "Рулетка ВК-5",
    category: "hand",
    price: 790,
    stock: true,
    photo: "tape",
    photoPosition: "center 66%",
    highlight: "5 м · лента 25 мм",
    description: "Рулетка для замеров в мастерской и на монтаже. Механический фиксатор удерживает ленту, пока вы переносите размер.",
    specs: [["Длина", "5 м"], ["Ширина ленты", "25 мм"], ["Единицы", "мм и см"], ["Крепление", "Поясная клипса"]]
  },
  {
    name: "Струбцина реечная ВК-600",
    category: "hand",
    price: 2390,
    stock: false,
    photo: "chisels",
    photoPosition: "center 56%",
    highlight: "Захват 600 мм · вылет 120 мм",
    description: "Длинная струбцина для склейки щитов и выравнивания мебельных рам. Подвижная губка регулируется по длине рейки.",
    specs: [["Раскрытие", "600 мм"], ["Вылет губок", "120 мм"], ["Направляющая", "Сталь"], ["Регулировка", "Рейка и винт"]]
  },
  {
    name: "Набор свёрл по дереву ВК-5D",
    category: "accessories",
    price: 1290,
    stock: true,
    photo: "bits",
    photoPosition: "center 38%",
    highlight: "5 шт. · диаметр 3–10 мм",
    description: "Спиральные свёрла для дерева. Центрирующее остриё помогает установить сверло точно на разметку.",
    specs: [["Количество", "5 шт."], ["Диаметры", "3, 4, 5, 8 и 10 мм"], ["Хвостовик", "Цилиндрический"], ["Материал заготовки", "Массив, фанера"]]
  }
];

const search = document.querySelector("#search");
const maxPrice = document.querySelector("#max-price");
const inStock = document.querySelector("#in-stock");
const sort = document.querySelector("#sort");
const categoryButtons = [...document.querySelectorAll("[data-category]")];
const grid = document.querySelector("#product-grid");
const resultCount = document.querySelector("#result-count");
const empty = document.querySelector("#empty");
const resetFilters = document.querySelector("#reset-filters");
const template = document.querySelector("#product-template");
const priceFormat = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 });
const nameSort = new Intl.Collator("ru", { numeric: true, sensitivity: "base" });

let activeCategory = "all";

function normalize(text) {
  return text.toLowerCase().replaceAll("ё", "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function makeSearchIndex(product) {
  return normalize([product.name, categories[product.category], product.highlight, product.description, ...product.specs.flat()].join(" "));
}

const searchIndices = new Map(products.map(product => [product, makeSearchIndex(product)]));

function resultText(count) {
  const lastDigit = count % 10;
  const lastPair = count % 100;
  if (lastPair >= 11 && lastPair <= 14) return `Найдено ${count} инструментов`;
  if (lastDigit === 1) return `Найден ${count} инструмент`;
  if (lastDigit >= 2 && lastDigit <= 4) return `Найдено ${count} инструмента`;
  return `Найдено ${count} инструментов`;
}

function productCard(product) {
  const card = template.content.cloneNode(true);
  const photo = card.querySelector(".product-photo");
  photo.src = `assets/${product.photo}.jpg`;
  photo.style.objectPosition = product.photoPosition || "center";
  const status = document.createElement("span");
  status.className = product.stock ? "product-status" : "product-status ordered";
  status.textContent = product.stock ? "В наличии" : "Под заказ";
  card.querySelector(".product-meta").append(categories[product.category], status);
  card.querySelector(".product-name").textContent = product.name;
  card.querySelector(".product-highlight").textContent = product.highlight;
  card.querySelector(".product-price").textContent = priceFormat.format(product.price);
  const button = card.querySelector(".details-button");
  button.setAttribute("aria-label", `Подробнее: ${product.name}`);
  button.addEventListener("click", () => openProduct(product));
  return card;
}

function renderCatalog() {
  const query = normalize(search.value).split(" ").filter(Boolean);
  const priceLimit = maxPrice.valueAsNumber;
  const filtered = products.filter(product =>
    (activeCategory === "all" || product.category === activeCategory)
    && (Number.isNaN(priceLimit) || product.price <= priceLimit)
    && (!inStock.checked || product.stock)
    && query.every(word => searchIndices.get(product).includes(word))
  );
  const compare = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    name: (a, b) => nameSort.compare(a.name, b.name)
  }[sort.value];
  if (compare) filtered.sort(compare);

  const newCount = resultText(filtered.length);
  if (resultCount.textContent !== newCount) resultCount.textContent = newCount;
  empty.hidden = filtered.length !== 0;
  resetFilters.hidden = !(query.length || maxPrice.value || inStock.checked || activeCategory !== "all" || sort.value !== "featured");
  categoryButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.category === activeCategory)));
  grid.replaceChildren(...filtered.map(productCard));
}

function resetCatalog() {
  search.value = "";
  maxPrice.value = "";
  inStock.checked = false;
  sort.value = "featured";
  activeCategory = "all";
  renderCatalog();
  search.focus({ preventScroll: true });
  search.scrollIntoView({ block: "nearest" });
}

categoryButtons.forEach(button => button.addEventListener("click", () => {
  activeCategory = button.dataset.category;
  renderCatalog();
}));
search.addEventListener("input", renderCatalog);
maxPrice.addEventListener("input", renderCatalog);
inStock.addEventListener("change", renderCatalog);
sort.addEventListener("change", renderCatalog);
resetFilters.addEventListener("click", resetCatalog);
document.querySelector("#reset-empty").addEventListener("click", resetCatalog);

const dialog = document.querySelector("#product-dialog");
const dialogHeader = dialog.querySelector(".dialog-header");
const dialogType = document.querySelector("#dialog-type");
const detailPanel = document.querySelector("#detail-panel");
const requestPanel = document.querySelector("#request-panel");
const successPanel = document.querySelector("#success-panel");
const detailPhoto = document.querySelector("#detail-photo");
const detailSpecs = document.querySelector("#detail-specs");
const requestForm = document.querySelector("#request-form");
let currentProduct = null;

function focusPanel(panel, label) {
  const title = panel.querySelector("h2");
  dialogType.textContent = label;
  dialog.setAttribute("aria-labelledby", title.id);
  title.focus({ preventScroll: true });
}

function scrollToPanel(panel, label) {
  focusPanel(panel, label);
  const top = dialog.scrollTop + panel.getBoundingClientRect().top - dialogHeader.getBoundingClientRect().bottom;
  dialog.scrollTo({ top });
}

function openProduct(product) {
  currentProduct = product;
  document.querySelector("#dialog-title").textContent = product.name;
  document.querySelector("#detail-description").textContent = product.description;
  document.querySelector("#detail-price").textContent = priceFormat.format(product.price);
  detailPhoto.src = `assets/${product.photo}.jpg`;
  detailPhoto.style.objectPosition = product.photoPosition || "center";
  detailSpecs.replaceChildren(...product.specs.map(([label, value]) => {
    const row = document.createElement("div");
    const key = document.createElement("dt");
    const description = document.createElement("dd");
    key.textContent = label;
    description.textContent = value;
    row.append(key, description);
    return row;
  }));
  requestForm.reset();
  requestPanel.hidden = true;
  successPanel.hidden = true;
  dialog.showModal();
  dialog.scrollTo({ top: 0, behavior: "instant" });
  focusPanel(detailPanel, "Характеристики");
}

document.querySelector("#request-price").addEventListener("click", () => {
  document.querySelector("#request-product").textContent = currentProduct.name;
  successPanel.hidden = true;
  requestPanel.hidden = false;
  scrollToPanel(requestPanel, "Демонстрационная форма");
});
document.querySelector("#back-detail").addEventListener("click", () => scrollToPanel(detailPanel, "Характеристики"));
requestForm.addEventListener("submit", event => {
  event.preventDefault();
  const quantity = requestForm.elements.quantity.valueAsNumber;
  document.querySelector("#success-summary").textContent = `${currentProduct.name}, ${quantity} шт.`;
  requestForm.reset();
  requestPanel.hidden = true;
  successPanel.hidden = false;
  scrollToPanel(successPanel, "Запрос цены");
});
dialog.querySelector(".close-dialog").addEventListener("click", () => dialog.close());
document.querySelector("#back-catalog").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => requestForm.reset());

renderCatalog();
