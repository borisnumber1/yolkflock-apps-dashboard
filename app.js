const performance = {
  labels: ["12", "16", "20", "24", "28", "01", "05", "09"],
  impressions: [5200000, 5700000, 5450000, 6900000, 7300000, 7040000, 7820000, 8400000],
  revenue: [5200, 5900, 6100, 6700, 7200, 6900, 7600, 8100],
};

const apps = [
  {
    name: "TINBO Quest",
    logo: "TQ",
    users: "412K",
    installs: "84K",
    retention: "41%",
    impressions: "12.6M",
    revenue: "$72.4K",
    ecpm: "$5.75",
    rpu: "$0.176",
  },
  {
    name: "TINBO Match",
    logo: "TM",
    users: "338K",
    installs: "71K",
    retention: "37%",
    impressions: "10.9M",
    revenue: "$48.9K",
    ecpm: "$4.49",
    rpu: "$0.145",
  },
  {
    name: "TINBO Play",
    logo: "TP",
    users: "291K",
    installs: "62K",
    retention: "34%",
    impressions: "9.4M",
    revenue: "$36.2K",
    ecpm: "$3.85",
    rpu: "$0.124",
  },
  {
    name: "TINBO Slots",
    logo: "TS",
    users: "239K",
    installs: "69K",
    retention: "31%",
    impressions: "9.9M",
    revenue: "$27.1K",
    ecpm: "$2.74",
    rpu: "$0.113",
  },
];

const countries = [
  {
    title: "United States",
    users: "392K",
    revenue: "$68.1K",
    share: "37%",
  },
  {
    title: "Germany",
    users: "184K",
    revenue: "$28.4K",
    share: "15%",
  },
  {
    title: "Brazil",
    users: "171K",
    revenue: "$18.9K",
    share: "10%",
  },
  {
    title: "India",
    users: "246K",
    revenue: "$14.7K",
    share: "8%",
  },
];

const appList = document.querySelector("#appList");
const countryList = document.querySelector("#countryList");
const chart = document.querySelector("#performanceChart");
const ctx = chart.getContext("2d");

function renderApps() {
  appList.innerHTML = apps
    .map(
      (app) => `
        <div class="app-item">
          <div class="app-line">
            <div class="app-name-wrap">
              <span class="app-logo">${app.logo}</span>
              <div>
                <div class="app-title">${app.name}</div>
                <div class="app-meta">${app.users} активных · ${app.installs} установок</div>
              </div>
            </div>
            <span class="app-revenue">${app.revenue}</span>
          </div>
          <div class="app-kpis" aria-label="Метрики приложения ${app.name}">
            <span>${app.impressions}</span>
            <span>Ret ${app.retention}</span>
            <span>eCPM ${app.ecpm}</span>
            <span>RPU ${app.rpu}</span>
          </div>
        </div>
      `,
    )
    .join("");
}

function renderCountries() {
  countryList.innerHTML = countries
    .map(
      (country) => `
        <div class="source-item">
          <div class="source-line">
            <span class="source-title">${country.title}</span>
            <span class="source-share">${country.share}</span>
          </div>
          <div class="source-line">
            <span class="source-meta">${country.users} активных</span>
            <span class="source-meta">${country.revenue}</span>
          </div>
          <div class="source-meter" aria-label="${country.title} ${country.share}">
            <span style="--value: ${country.share}"></span>
          </div>
        </div>
      `,
    )
    .join("");
}

function scaleCanvas() {
  const rect = chart.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;
  chart.width = Math.floor(rect.width * pixelRatio);
  chart.height = Math.floor(rect.height * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawChart(rect.width, rect.height);
}

function drawLine(points, color, width, dash = []) {
  ctx.beginPath();
  ctx.setLineDash(dash);
  points.forEach((point, index) => {
    if (index === 0) {
      ctx.moveTo(point.x, point.y);
      return;
    }
    ctx.lineTo(point.x, point.y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.setLineDash([]);
}

function mapSeries(values, min, max, width, height, padding) {
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  return values.map((value, index) => ({
    x: padding.left + (plotWidth / (values.length - 1)) * index,
    y: padding.top + plotHeight - ((value - min) / (max - min)) * plotHeight,
  }));
}

function drawChart(width, height) {
  const padding = { top: 28, right: 22, bottom: 42, left: 52 };
  const impressionMin = Math.min(...performance.impressions) - 500000;
  const impressionMax = Math.max(...performance.impressions) + 500000;
  const revenueMin = Math.min(...performance.revenue) - 700;
  const revenueMax = Math.max(...performance.revenue) + 700;
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  ctx.clearRect(0, 0, width, height);

  const impressionPoints = mapSeries(performance.impressions, impressionMin, impressionMax, width, height, padding);
  const revenuePoints = mapSeries(performance.revenue, revenueMin, revenueMax, width, height, padding);

  const fill = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
  fill.addColorStop(0, "rgba(77, 141, 255, 0.24)");
  fill.addColorStop(1, "rgba(77, 141, 255, 0)");

  ctx.beginPath();
  ctx.moveTo(impressionPoints[0].x, height - padding.bottom);
  impressionPoints.forEach((point) => ctx.lineTo(point.x, point.y));
  ctx.lineTo(impressionPoints[impressionPoints.length - 1].x, height - padding.bottom);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  drawLine(revenuePoints, "#48d597", 2.5, [6, 6]);
  drawLine(impressionPoints, "#4d8dff", 3);

  ctx.font = "700 12px Inter, ui-sans-serif, system-ui";
  ctx.fillStyle = "#8995a7";
  ctx.textAlign = "center";
  performance.labels.forEach((label, index) => {
    const x = padding.left + (plotWidth / (performance.labels.length - 1)) * index;
    ctx.fillText(label, x, height - 16);
  });

  ctx.textAlign = "right";
  [
    { value: impressionMin + 700000, label: `${Math.round((impressionMin + 700000) / 100000) / 10}M` },
    { value: impressionMax - 700000, label: `${Math.round((impressionMax - 700000) / 100000) / 10}M` },
  ].forEach((tick) => {
    const y = padding.top + plotHeight - ((tick.value - impressionMin) / (impressionMax - impressionMin)) * plotHeight;
    ctx.fillText(tick.label, padding.left - 10, y + 4);
  });

  impressionPoints.forEach((point, index) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, index === impressionPoints.length - 1 ? 5 : 4, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#4d8dff";
    ctx.stroke();
  });
}

renderApps();
renderCountries();
scaleCanvas();

window.addEventListener("resize", scaleCanvas);
