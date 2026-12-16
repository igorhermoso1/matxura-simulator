// Datuak: IGORHARDWARE (Igor Hermoso, github.com/igorhermoso1/IGORHARDWARE), ES modulu gisa.
/* ============================================
   PC BUILDER SIMULATOR — Catálogo y clientes
   ============================================ */

/* CATÁLOGO DE PIEZAS (precios aproximados en €) */
const PC_CATALOG = {

  cpu: [
    /* INTEL */
    { id: 'cpu-i3-12100', name: 'Intel Core i3-12100', socket: 'LGA1700', price: 110, tdp: 60, gen: 12, igpu: true, cores: 4, threads: 8, perfGaming: 35, perfWork: 38, tier: 'low', brand: 'Intel' },
    { id: 'cpu-i3-14100', name: 'Intel Core i3-14100', socket: 'LGA1700', price: 145, tdp: 60, gen: 14, igpu: true, cores: 4, threads: 8, perfGaming: 42, perfWork: 45, tier: 'low', brand: 'Intel' },
    { id: 'cpu-i5-12400', name: 'Intel Core i5-12400', socket: 'LGA1700', price: 165, tdp: 65, gen: 12, igpu: true, cores: 6, threads: 12, perfGaming: 55, perfWork: 58, tier: 'mid', brand: 'Intel' },
    { id: 'cpu-i5-14400f', name: 'Intel Core i5-14400F', socket: 'LGA1700', price: 195, tdp: 65, gen: 14, igpu: false, cores: 10, threads: 16, perfGaming: 62, perfWork: 66, tier: 'mid', brand: 'Intel' },
    { id: 'cpu-i5-14600k', name: 'Intel Core i5-14600K', socket: 'LGA1700', price: 290, tdp: 125, gen: 14, igpu: true, cores: 14, threads: 20, perfGaming: 78, perfWork: 80, tier: 'high', brand: 'Intel' },
    { id: 'cpu-i7-14700k', name: 'Intel Core i7-14700K', socket: 'LGA1700', price: 410, tdp: 125, gen: 14, igpu: true, cores: 20, threads: 28, perfGaming: 86, perfWork: 90, tier: 'high', brand: 'Intel' },
    { id: 'cpu-i9-14900k', name: 'Intel Core i9-14900K', socket: 'LGA1700', price: 560, tdp: 125, gen: 14, igpu: true, cores: 24, threads: 32, perfGaming: 92, perfWork: 96, tier: 'top', brand: 'Intel' },
    { id: 'cpu-ult9-285k', name: 'Intel Core Ultra 9 285K', socket: 'LGA1851', price: 680, tdp: 125, gen: 15, igpu: true, cores: 24, threads: 24, perfGaming: 90, perfWork: 98, tier: 'top', brand: 'Intel' },
    /* AMD */
    { id: 'cpu-r3-5600g', name: 'AMD Ryzen 3 5600G', socket: 'AM4', price: 115, tdp: 65, gen: 5, igpu: true, cores: 6, threads: 12, perfGaming: 45, perfWork: 50, tier: 'low', brand: 'AMD' },
    { id: 'cpu-r5-5600', name: 'AMD Ryzen 5 5600', socket: 'AM4', price: 130, tdp: 65, gen: 5, igpu: false, cores: 6, threads: 12, perfGaming: 56, perfWork: 58, tier: 'low', brand: 'AMD' },
    { id: 'cpu-r5-7600', name: 'AMD Ryzen 5 7600', socket: 'AM5', price: 200, tdp: 65, gen: 7, igpu: true, cores: 6, threads: 12, perfGaming: 70, perfWork: 70, tier: 'mid', brand: 'AMD' },
    { id: 'cpu-r5-7600x3d', name: 'AMD Ryzen 5 7600X3D', socket: 'AM5', price: 320, tdp: 65, gen: 7, igpu: true, cores: 6, threads: 12, perfGaming: 84, perfWork: 70, tier: 'mid', brand: 'AMD' },
    { id: 'cpu-r7-7800x3d', name: 'AMD Ryzen 7 7800X3D', socket: 'AM5', price: 420, tdp: 120, gen: 7, igpu: true, cores: 8, threads: 16, perfGaming: 94, perfWork: 80, tier: 'high', brand: 'AMD' },
    { id: 'cpu-r7-9700x', name: 'AMD Ryzen 7 9700X', socket: 'AM5', price: 380, tdp: 65, gen: 9, igpu: true, cores: 8, threads: 16, perfGaming: 80, perfWork: 84, tier: 'high', brand: 'AMD' },
    { id: 'cpu-r7-9800x3d', name: 'AMD Ryzen 7 9800X3D', socket: 'AM5', price: 530, tdp: 120, gen: 9, igpu: true, cores: 8, threads: 16, perfGaming: 100, perfWork: 86, tier: 'top', brand: 'AMD' },
    { id: 'cpu-r9-9950x', name: 'AMD Ryzen 9 9950X', socket: 'AM5', price: 660, tdp: 170, gen: 9, igpu: true, cores: 16, threads: 32, perfGaming: 88, perfWork: 100, tier: 'top', brand: 'AMD' },
    /* AMPLIACIÓN CPU 2026 */
    { id: 'cpu-i7-14700kf', name: 'Intel Core i7-14700KF', socket: 'LGA1700', price: 380, tdp: 125, gen: 14, igpu: false, cores: 20, threads: 28, perfGaming: 86, perfWork: 90, tier: 'high', brand: 'Intel' },
    { id: 'cpu-i5-12400f', name: 'Intel Core i5-12400F', socket: 'LGA1700', price: 145, tdp: 65, gen: 12, igpu: false, cores: 6, threads: 12, perfGaming: 55, perfWork: 58, tier: 'low', brand: 'Intel' },
    { id: 'cpu-ult7-265k', name: 'Intel Core Ultra 7 265K', socket: 'LGA1851', price: 450, tdp: 125, gen: 15, igpu: true, cores: 20, threads: 20, perfGaming: 84, perfWork: 92, tier: 'high', brand: 'Intel' },
    { id: 'cpu-ult5-245k', name: 'Intel Core Ultra 5 245K', socket: 'LGA1851', price: 320, tdp: 125, gen: 15, igpu: true, cores: 14, threads: 14, perfGaming: 76, perfWork: 80, tier: 'mid', brand: 'Intel' },
    { id: 'cpu-r5-9600x', name: 'AMD Ryzen 5 9600X', socket: 'AM5', price: 280, tdp: 65, gen: 9, igpu: true, cores: 6, threads: 12, perfGaming: 78, perfWork: 76, tier: 'mid', brand: 'AMD' },
    { id: 'cpu-r9-9900x', name: 'AMD Ryzen 9 9900X', socket: 'AM5', price: 480, tdp: 120, gen: 9, igpu: true, cores: 12, threads: 24, perfGaming: 85, perfWork: 94, tier: 'high', brand: 'AMD' }
  ],

  mobo: [
    /* LGA1700 */
    { id: 'mb-h610m', name: 'ASRock H610M-HVS DDR4', socket: 'LGA1700', chipset: 'H610', ram: 'DDR4', maxRam: 64, factor: 'mATX', price: 75, m2: 1, sata: 4, tier: 'low' },
    { id: 'mb-b660m-d4', name: 'MSI PRO B660M-A DDR4', socket: 'LGA1700', chipset: 'B660', ram: 'DDR4', maxRam: 128, factor: 'mATX', price: 115, m2: 2, sata: 4, tier: 'low' },
    { id: 'mb-b760-d5', name: 'Gigabyte B760 GAMING X DDR5', socket: 'LGA1700', chipset: 'B760', ram: 'DDR5', maxRam: 192, factor: 'ATX', price: 170, m2: 3, sata: 4, tier: 'mid' },
    { id: 'mb-z790-tomahawk', name: 'MSI MAG Z790 TOMAHAWK WIFI', socket: 'LGA1700', chipset: 'Z790', ram: 'DDR5', maxRam: 192, factor: 'ATX', price: 285, m2: 4, sata: 6, tier: 'high', wifi: true },
    /* LGA1851 */
    { id: 'mb-z890-hero', name: 'ASUS ROG MAXIMUS Z890 HERO', socket: 'LGA1851', chipset: 'Z890', ram: 'DDR5', maxRam: 256, factor: 'ATX', price: 720, m2: 5, sata: 6, tier: 'top', wifi: true },
    /* AM4 */
    { id: 'mb-a520m', name: 'MSI A520M-A PRO', socket: 'AM4', chipset: 'A520', ram: 'DDR4', maxRam: 64, factor: 'mATX', price: 65, m2: 1, sata: 4, tier: 'low' },
    { id: 'mb-b550-tuf', name: 'ASUS TUF GAMING B550-PLUS', socket: 'AM4', chipset: 'B550', ram: 'DDR4', maxRam: 128, factor: 'ATX', price: 130, m2: 2, sata: 6, tier: 'mid' },
    /* AM5 */
    { id: 'mb-a620m', name: 'ASRock A620M-HDV/M.2', socket: 'AM5', chipset: 'A620', ram: 'DDR5', maxRam: 128, factor: 'mATX', price: 110, m2: 1, sata: 4, tier: 'low' },
    { id: 'mb-b650-tomahawk', name: 'MSI MAG B650 TOMAHAWK WIFI', socket: 'AM5', chipset: 'B650', ram: 'DDR5', maxRam: 192, factor: 'ATX', price: 220, m2: 3, sata: 6, tier: 'mid', wifi: true },
    { id: 'mb-x670e-hero', name: 'ASUS ROG CROSSHAIR X670E HERO', socket: 'AM5', chipset: 'X670E', ram: 'DDR5', maxRam: 192, factor: 'ATX', price: 580, m2: 5, sata: 6, tier: 'high', wifi: true },
    { id: 'mb-x870-master', name: 'Gigabyte X870 AORUS MASTER', socket: 'AM5', chipset: 'X870', ram: 'DDR5', maxRam: 256, factor: 'ATX', price: 480, m2: 4, sata: 6, tier: 'top', wifi: true },
    /* AMPLIACIÓN PLACAS */
    { id: 'mb-b550m-aorus', name: 'Gigabyte B550M AORUS ELITE', socket: 'AM4', chipset: 'B550', ram: 'DDR4', maxRam: 128, factor: 'mATX', price: 110, m2: 2, sata: 4, tier: 'low' },
    { id: 'mb-x670-tomahawk', name: 'MSI MAG X670E TOMAHAWK WIFI', socket: 'AM5', chipset: 'X670E', ram: 'DDR5', maxRam: 192, factor: 'ATX', price: 360, m2: 4, sata: 6, tier: 'high', wifi: true },
    { id: 'mb-b760m-mortar', name: 'MSI MAG B760M MORTAR WIFI II', socket: 'LGA1700', chipset: 'B760', ram: 'DDR5', maxRam: 192, factor: 'mATX', price: 195, m2: 3, sata: 4, tier: 'mid', wifi: true },
    { id: 'mb-z790-itx', name: 'ASUS ROG STRIX Z790-I GAMING WIFI', socket: 'LGA1700', chipset: 'Z790', ram: 'DDR5', maxRam: 96, factor: 'ITX', price: 420, m2: 2, sata: 4, tier: 'high', wifi: true },
    { id: 'mb-b650-itx', name: 'ASRock B650E PG-ITX WiFi', socket: 'AM5', chipset: 'B650E', ram: 'DDR5', maxRam: 96, factor: 'ITX', price: 280, m2: 2, sata: 4, tier: 'mid', wifi: true },
    { id: 'mb-b850-elite', name: 'Gigabyte B850 AORUS ELITE WIFI7', socket: 'AM5', chipset: 'B850', ram: 'DDR5', maxRam: 256, factor: 'ATX', price: 230, m2: 3, sata: 4, tier: 'mid', wifi: true }
  ],

  ram: [
    /* DDR4 */
    { id: 'ram-cv-8-3200', name: 'Corsair Vengeance LPX 8GB DDR4-3200', type: 'DDR4', size: 8, speed: 3200, modules: 1, price: 25, tier: 'low' },
    { id: 'ram-cv-16-3200-2x8', name: 'Corsair Vengeance LPX 16GB (2×8) DDR4-3200', type: 'DDR4', size: 16, speed: 3200, modules: 2, price: 48, tier: 'low' },
    { id: 'ram-trz-32-3600', name: 'G.Skill Trident Z 32GB (2×16) DDR4-3600 CL16', type: 'DDR4', size: 32, speed: 3600, modules: 2, price: 95, tier: 'mid' },
    /* DDR5 */
    { id: 'ram-fury-16-5600', name: 'Kingston Fury Beast 16GB (2×8) DDR5-5600', type: 'DDR5', size: 16, speed: 5600, modules: 2, price: 75, tier: 'low' },
    { id: 'ram-fury-32-6000', name: 'Kingston Fury Beast 32GB (2×16) DDR5-6000 CL30', type: 'DDR5', size: 32, speed: 6000, modules: 2, price: 130, tier: 'mid' },
    { id: 'ram-tz-32-6400', name: 'G.Skill Trident Z5 RGB 32GB (2×16) DDR5-6400 CL32', type: 'DDR5', size: 32, speed: 6400, modules: 2, price: 175, tier: 'mid' },
    { id: 'ram-tz-64-6000', name: 'G.Skill Trident Z5 64GB (2×32) DDR5-6000', type: 'DDR5', size: 64, speed: 6000, modules: 2, price: 280, tier: 'high' },
    { id: 'ram-tz-96-6400', name: 'G.Skill Trident Z5 96GB (2×48) DDR5-6400', type: 'DDR5', size: 96, speed: 6400, modules: 2, price: 460, tier: 'top' },
    /* AMPLIACIÓN RAM */
    { id: 'ram-king-fury-16-3600', name: 'Kingston Fury Renegade 16GB (2×8) DDR4-3600 CL16', type: 'DDR4', size: 16, speed: 3600, modules: 2, price: 62, tier: 'low' },
    { id: 'ram-corsair-32-3600', name: 'Corsair Vengeance RGB Pro 32GB (2×16) DDR4-3600', type: 'DDR4', size: 32, speed: 3600, modules: 2, price: 105, tier: 'mid' },
    { id: 'ram-cruc-pro-32-5600', name: 'Crucial Pro 32GB (2×16) DDR5-5600', type: 'DDR5', size: 32, speed: 5600, modules: 2, price: 110, tier: 'low' },
    { id: 'ram-adata-32-6000', name: 'ADATA XPG Lancer 32GB (2×16) DDR5-6000 CL30', type: 'DDR5', size: 32, speed: 6000, modules: 2, price: 125, tier: 'mid' },
    { id: 'ram-king-fury-64-6000', name: 'Kingston Fury Beast 64GB (2×32) DDR5-6000 CL36', type: 'DDR5', size: 64, speed: 6000, modules: 2, price: 245, tier: 'high' },
    { id: 'ram-tz-rgb-32-7200', name: 'G.Skill Trident Z5 RGB 32GB (2×16) DDR5-7200 CL34', type: 'DDR5', size: 32, speed: 7200, modules: 2, price: 220, tier: 'high' },
    { id: 'ram-tz-128-6000', name: 'G.Skill Trident Z5 128GB (4×32) DDR5-6000', type: 'DDR5', size: 128, speed: 6000, modules: 4, price: 580, tier: 'top' }
  ],

  storage: [
    { id: 'st-hdd-1tb', name: 'Seagate Barracuda 1TB HDD 7200rpm', type: 'HDD', size: 1000, conn: 'SATA', speed: 200, price: 45, tier: 'low' },
    { id: 'st-hdd-4tb', name: 'WD Blue 4TB HDD 5400rpm', type: 'HDD', size: 4000, conn: 'SATA', speed: 180, price: 95, tier: 'low' },
    { id: 'st-sata-500', name: 'Crucial MX500 500GB SATA SSD', type: 'SSD-SATA', size: 500, conn: 'SATA', speed: 550, price: 50, tier: 'low' },
    { id: 'st-sata-1tb', name: 'Samsung 870 EVO 1TB SATA SSD', type: 'SSD-SATA', size: 1000, conn: 'SATA', speed: 560, price: 90, tier: 'low' },
    { id: 'st-nvme3-500', name: 'Kingston NV2 500GB NVMe PCIe 3.0', type: 'NVMe-Gen3', size: 500, conn: 'M.2', speed: 3500, price: 45, tier: 'low' },
    { id: 'st-nvme4-1tb', name: 'Samsung 980 PRO 1TB NVMe PCIe 4.0', type: 'NVMe-Gen4', size: 1000, conn: 'M.2', speed: 7000, price: 110, tier: 'mid' },
    { id: 'st-nvme4-2tb', name: 'WD Black SN850X 2TB NVMe PCIe 4.0', type: 'NVMe-Gen4', size: 2000, conn: 'M.2', speed: 7300, price: 190, tier: 'mid' },
    { id: 'st-nvme5-2tb', name: 'Crucial T705 2TB NVMe PCIe 5.0', type: 'NVMe-Gen5', size: 2000, conn: 'M.2', speed: 14000, price: 330, tier: 'high' },
    { id: 'st-nvme4-4tb', name: 'Samsung 990 PRO 4TB NVMe PCIe 4.0', type: 'NVMe-Gen4', size: 4000, conn: 'M.2', speed: 7450, price: 380, tier: 'high' },
    /* AMPLIACIÓN ALMACENAMIENTO */
    { id: 'st-hdd-2tb', name: 'WD Blue 2TB HDD 7200rpm', type: 'HDD', size: 2000, conn: 'SATA', speed: 200, price: 65, tier: 'low' },
    { id: 'st-hdd-8tb', name: 'Seagate IronWolf 8TB HDD NAS 7200rpm', type: 'HDD', size: 8000, conn: 'SATA', speed: 210, price: 220, tier: 'mid' },
    { id: 'st-nvme3-1tb', name: 'Kingston NV2 1TB NVMe PCIe 3.0', type: 'NVMe-Gen3', size: 1000, conn: 'M.2', speed: 3500, price: 65, tier: 'low' },
    { id: 'st-nvme4-500', name: 'Samsung 980 PRO 500GB NVMe PCIe 4.0', type: 'NVMe-Gen4', size: 500, conn: 'M.2', speed: 6900, price: 65, tier: 'low' },
    { id: 'st-sabrent-1tb', name: 'Sabrent Rocket 4 Plus 1TB NVMe Gen4', type: 'NVMe-Gen4', size: 1000, conn: 'M.2', speed: 7000, price: 95, tier: 'mid' },
    { id: 'st-lexar-1tb', name: 'Lexar NM790 1TB NVMe PCIe 4.0', type: 'NVMe-Gen4', size: 1000, conn: 'M.2', speed: 7400, price: 88, tier: 'mid' },
    { id: 'st-samsung-9100-2tb', name: 'Samsung 9100 PRO 2TB NVMe PCIe 5.0', type: 'NVMe-Gen5', size: 2000, conn: 'M.2', speed: 14800, price: 360, tier: 'high' },
    { id: 'st-cruc-x9-2tb', name: 'Crucial X9 Pro 2TB SSD externo USB 3.2', type: 'SSD-USB', size: 2000, conn: 'USB', speed: 1050, price: 175, tier: 'mid' }
  ],

  gpu: [
    /* iGPU para mostrar como "sin gráfica dedicada" */
    { id: 'gpu-none', name: '(Sin GPU dedicada — usar iGPU del procesador)', vram: 0, tdp: 0, length: 0, price: 0, perfGaming: 0, tier: 'none' },
    /* NVIDIA */
    { id: 'gpu-rtx4060', name: 'NVIDIA GeForce RTX 4060 8GB', brand: 'NVIDIA', vram: 8, tdp: 115, length: 240, price: 320, perfGaming: 55, tier: 'low' },
    { id: 'gpu-rtx4060ti', name: 'NVIDIA GeForce RTX 4060 Ti 16GB', brand: 'NVIDIA', vram: 16, tdp: 165, length: 280, price: 470, perfGaming: 65, tier: 'mid' },
    { id: 'gpu-rtx4070', name: 'NVIDIA GeForce RTX 4070 12GB', brand: 'NVIDIA', vram: 12, tdp: 200, length: 290, price: 600, perfGaming: 75, tier: 'mid' },
    { id: 'gpu-rtx4070tisuper', name: 'NVIDIA GeForce RTX 4070 Ti Super 16GB', brand: 'NVIDIA', vram: 16, tdp: 285, length: 305, price: 850, perfGaming: 85, tier: 'high' },
    { id: 'gpu-rtx4080super', name: 'NVIDIA GeForce RTX 4080 Super 16GB', brand: 'NVIDIA', vram: 16, tdp: 320, length: 320, price: 1100, perfGaming: 92, tier: 'high' },
    { id: 'gpu-rtx5080', name: 'NVIDIA GeForce RTX 5080 16GB', brand: 'NVIDIA', vram: 16, tdp: 360, length: 320, price: 1350, perfGaming: 96, tier: 'top' },
    { id: 'gpu-rtx5090', name: 'NVIDIA GeForce RTX 5090 32GB', brand: 'NVIDIA', vram: 32, tdp: 575, length: 360, price: 2400, perfGaming: 100, tier: 'top' },
    /* AMD */
    { id: 'gpu-rx7600', name: 'AMD Radeon RX 7600 8GB', brand: 'AMD', vram: 8, tdp: 165, length: 240, price: 270, perfGaming: 50, tier: 'low' },
    { id: 'gpu-rx7700xt', name: 'AMD Radeon RX 7700 XT 12GB', brand: 'AMD', vram: 12, tdp: 245, length: 280, price: 450, perfGaming: 70, tier: 'mid' },
    { id: 'gpu-rx7800xt', name: 'AMD Radeon RX 7800 XT 16GB', brand: 'AMD', vram: 16, tdp: 263, length: 290, price: 550, perfGaming: 78, tier: 'mid' },
    { id: 'gpu-rx7900xtx', name: 'AMD Radeon RX 7900 XTX 24GB', brand: 'AMD', vram: 24, tdp: 355, length: 320, price: 950, perfGaming: 90, tier: 'high' },
    /* Intel */
    { id: 'gpu-b580', name: 'Intel Arc B580 12GB', brand: 'Intel', vram: 12, tdp: 190, length: 250, price: 280, perfGaming: 55, tier: 'low' },
    /* AMPLIACIÓN GPU */
    { id: 'gpu-rtx4070super', name: 'NVIDIA GeForce RTX 4070 Super 12GB', brand: 'NVIDIA', vram: 12, tdp: 220, length: 290, price: 680, perfGaming: 80, tier: 'mid' },
    { id: 'gpu-rtx5070', name: 'NVIDIA GeForce RTX 5070 12GB', brand: 'NVIDIA', vram: 12, tdp: 250, length: 290, price: 700, perfGaming: 82, tier: 'mid' },
    { id: 'gpu-rtx5070ti', name: 'NVIDIA GeForce RTX 5070 Ti 16GB', brand: 'NVIDIA', vram: 16, tdp: 300, length: 305, price: 920, perfGaming: 88, tier: 'high' },
    { id: 'gpu-rx7600xt', name: 'AMD Radeon RX 7600 XT 16GB', brand: 'AMD', vram: 16, tdp: 190, length: 250, price: 340, perfGaming: 55, tier: 'low' },
    { id: 'gpu-rx7900xt', name: 'AMD Radeon RX 7900 XT 20GB', brand: 'AMD', vram: 20, tdp: 315, length: 305, price: 750, perfGaming: 84, tier: 'high' },
    { id: 'gpu-rx9070xt', name: 'AMD Radeon RX 9070 XT 16GB', brand: 'AMD', vram: 16, tdp: 304, length: 305, price: 680, perfGaming: 85, tier: 'high' },
    { id: 'gpu-arc-a770', name: 'Intel Arc A770 16GB', brand: 'Intel', vram: 16, tdp: 225, length: 280, price: 320, perfGaming: 52, tier: 'low' },
    { id: 'gpu-rtx4060-low', name: 'NVIDIA GeForce RTX 4060 8GB Low Profile', brand: 'NVIDIA', vram: 8, tdp: 115, length: 170, price: 340, perfGaming: 53, tier: 'low' }
  ],

  psu: [
    { id: 'psu-450b', name: 'Be Quiet! System Power 10 450W 80+ Bronze', watt: 450, cert: 'Bronze', modular: 'no', price: 55, tier: 'low' },
    { id: 'psu-550b', name: 'Corsair CV550 550W 80+ Bronze', watt: 550, cert: 'Bronze', modular: 'no', price: 65, tier: 'low' },
    { id: 'psu-650g-semi', name: 'EVGA SuperNOVA 650 GT 650W 80+ Gold Semi', watt: 650, cert: 'Gold', modular: 'semi', price: 95, tier: 'mid' },
    { id: 'psu-750g-mod', name: 'Corsair RM750e 750W 80+ Gold Full Modular ATX 3.1', watt: 750, cert: 'Gold', modular: 'full', price: 130, tier: 'mid' },
    { id: 'psu-850g-mod', name: 'Be Quiet! Pure Power 12 M 850W 80+ Gold ATX 3.0', watt: 850, cert: 'Gold', modular: 'full', price: 155, tier: 'high' },
    { id: 'psu-1000p-mod', name: 'Seasonic PRIME PX-1000 1000W 80+ Platinum', watt: 1000, cert: 'Platinum', modular: 'full', price: 240, tier: 'high' },
    { id: 'psu-1200p-mod', name: 'Corsair HX1200 1200W 80+ Platinum ATX 3.1', watt: 1200, cert: 'Platinum', modular: 'full', price: 290, tier: 'top' },
    { id: 'psu-1600t-mod', name: 'Seasonic PRIME TX-1600 1600W 80+ Titanium', watt: 1600, cert: 'Titanium', modular: 'full', price: 480, tier: 'top' },
    /* AMPLIACIÓN FUENTES */
    { id: 'psu-corsair-rm850x', name: 'Corsair RM850x 850W 80+ Gold Full Modular ATX 3.1', watt: 850, cert: 'Gold', modular: 'full', price: 165, tier: 'high' },
    { id: 'psu-seasonic-gx850', name: 'Seasonic Focus GX-850 850W 80+ Gold', watt: 850, cert: 'Gold', modular: 'full', price: 155, tier: 'high' },
    { id: 'psu-evga-g7-750', name: 'EVGA SuperNOVA G7 750W 80+ Gold', watt: 750, cert: 'Gold', modular: 'full', price: 120, tier: 'mid' },
    { id: 'psu-msi-1000', name: 'MSI MEG Ai1000P 1000W 80+ Platinum ATX 3.1', watt: 1000, cert: 'Platinum', modular: 'full', price: 220, tier: 'high' },
    { id: 'psu-corsair-sf750', name: 'Corsair SF750 750W 80+ Platinum SFX', watt: 750, cert: 'Platinum', modular: 'full', price: 195, tier: 'high' }
  ],

  cooler: [
    { id: 'cl-stock', name: '(Disipador stock incluido con la CPU)', type: 'air', tdpMax: 65, height: 50, price: 0, tier: 'none' },
    { id: 'cl-arctic36', name: 'Arctic Freezer 36 (aire, single tower)', type: 'air', tdpMax: 200, height: 159, price: 32, tier: 'low' },
    { id: 'cl-peerless', name: 'Thermalright Peerless Assassin 120 SE', type: 'air', tdpMax: 245, height: 157, price: 40, tier: 'mid' },
    { id: 'cl-nhd15', name: 'Noctua NH-D15 chromax (aire dual tower)', type: 'air', tdpMax: 250, height: 165, price: 110, tier: 'high' },
    { id: 'cl-aio240', name: 'Arctic Liquid Freezer III 240mm (AIO)', type: 'aio', tdpMax: 280, height: 38, radSize: 240, price: 90, tier: 'mid' },
    { id: 'cl-aio280', name: 'NZXT Kraken 280 RGB (AIO)', type: 'aio', tdpMax: 300, height: 30, radSize: 280, price: 170, tier: 'high' },
    { id: 'cl-aio360', name: 'Lian Li Galahad II Trinity 360 (AIO)', type: 'aio', tdpMax: 350, height: 30, radSize: 360, price: 200, tier: 'top' },
    /* AMPLIACIÓN REFRIGERACIÓN */
    { id: 'cl-noctua-u12a', name: 'Noctua NH-U12A chromax.black (aire)', type: 'air', tdpMax: 230, height: 158, price: 110, tier: 'high' },
    { id: 'cl-phanteks-t30', name: 'Phanteks T30-120 ×3 (ventiladores top)', type: 'air', tdpMax: 250, height: 160, price: 145, tier: 'high' },
    { id: 'cl-thermalright-aio240', name: 'Thermalright Frozen Notte 240 ARGB (AIO)', type: 'aio', tdpMax: 270, height: 38, radSize: 240, price: 70, tier: 'mid' },
    { id: 'cl-corsair-h150i', name: 'Corsair iCUE H150i ELITE LCD XT (AIO 360)', type: 'aio', tdpMax: 340, height: 30, radSize: 360, price: 270, tier: 'top' }
  ],

  case: [
    { id: 'ch-h510', name: 'NZXT H510 Flow (mid tower, mATX/ATX)', factor: ['ATX', 'mATX', 'ITX'], maxGpuLen: 381, maxCoolerH: 165, maxRad: 280, price: 90, tier: 'low' },
    { id: 'ch-4000d', name: 'Corsair 4000D Airflow (mid tower, ATX)', factor: ['ATX', 'mATX', 'ITX'], maxGpuLen: 360, maxCoolerH: 170, maxRad: 360, price: 110, tier: 'mid' },
    { id: 'ch-pop-air', name: 'Fractal Design Pop Air RGB', factor: ['ATX', 'mATX', 'ITX'], maxGpuLen: 405, maxCoolerH: 170, maxRad: 360, price: 95, tier: 'mid' },
    { id: 'ch-meshify-2', name: 'Fractal Design Meshify 2 Compact', factor: ['ATX', 'mATX', 'ITX'], maxGpuLen: 360, maxCoolerH: 169, maxRad: 360, price: 145, tier: 'high' },
    { id: 'ch-o11d', name: 'Lian Li O11 Dynamic EVO', factor: ['ATX', 'mATX', 'ITX'], maxGpuLen: 422, maxCoolerH: 167, maxRad: 420, price: 180, tier: 'high' },
    { id: 'ch-itx-q58', name: 'Cooler Master NR200P (Mini-ITX)', factor: ['ITX'], maxGpuLen: 330, maxCoolerH: 155, maxRad: 280, price: 110, tier: 'mid' },
    /* AMPLIACIÓN CAJAS */
    { id: 'ch-lancool-216', name: 'Lian Li Lancool 216 (mid tower ATX)', factor: ['ATX', 'mATX', 'ITX'], maxGpuLen: 392, maxCoolerH: 180, maxRad: 360, price: 130, tier: 'mid' },
    { id: 'ch-nzxt-h6', name: 'NZXT H6 Flow (mid tower compacta)', factor: ['ATX', 'mATX', 'ITX'], maxGpuLen: 365, maxCoolerH: 165, maxRad: 360, price: 130, tier: 'mid' },
    { id: 'ch-north-fractal', name: 'Fractal Design North (madera + mesh)', factor: ['ATX', 'mATX', 'ITX'], maxGpuLen: 355, maxCoolerH: 170, maxRad: 360, price: 160, tier: 'high' },
    { id: 'ch-define-r7', name: 'Fractal Define 7 (silenciosa, ATX)', factor: ['ATX', 'mATX', 'ITX', 'EATX'], maxGpuLen: 467, maxCoolerH: 185, maxRad: 360, price: 210, tier: 'high' },
    { id: 'ch-corsair-3500x', name: 'Corsair 3500X ARGB (mid tower mesh)', factor: ['ATX', 'mATX', 'ITX'], maxGpuLen: 400, maxCoolerH: 170, maxRad: 360, price: 150, tier: 'mid' }
  ]

};

/* ============================================
   CLIENTES — Petición + presupuesto + contexto
   ============================================ */

const PC_CLIENTS = [
  {
    id: 'cli-ofi-1',
    avatar: '👩‍💼',
    name: 'Marisa',
    age: 47,
    context: 'Bulegoa',
    job: 'Gestoria bateko administraria',
    budget: 600,
    needs: 'Microsoft Office, online kudeaketak, kontabilitatea eta bideo-deiak egiteko PC bat nahi dut. Jokorik ez.',
    longText: 'Kaixo, Marisa naiz. Gestorian Excelekin egiten dugu lan egun osoan, bezeroekin bideo-deiren bat ere bai, eta batzuetan nabigatzailean 30 fitxa irekita izaten ditugu aldi berean: Ogasuna, Gizarte Segurantza, bankua... Ezer arraroa ez. EZ dut bideojokoetan jokatzen. Barrutik polita izatea ere ez dut behar. Azkar ibiltzea eta 5 urtez kexarik gabe irautea, besterik ez.',
    requirements: {
      maxBudget: 650,
      minRam: 16,
      minStorage: 500,
      needsGPU: false,
      preferIGPU: true,
      noisePreference: 'silent',
      formFactor: ['mATX', 'ATX'],
      hint: 'Ez du GPU dedikaturik behar. iGPUdun i5 bat + 16GB + SSD NVMe nahasketa ezin hobea da. Gainerakoan aurreztu.'
    }
  },
  {
    id: 'cli-stud-1',
    avatar: '👨‍🎓',
    name: 'Aitor',
    age: 17,
    context: 'Pertsonala / Ikaslea',
    job: 'Batxilergoko 2. mailako ikaslea',
    budget: 900,
    needs: 'Fortnite, Valorant eta Counter-Strike 144 FPSra jokatu nahi dut 1080p-n. Eta batzuetan TikTokerako bideo laburrak editatu.',
    longText: 'Aizu, nire jokoetarako ondo ibili behar du. Hau bakarrik: Fortnite, Valorant eta CS lehiakorra, beraz FPS ASKO behar ditut, gutxienez 144. TikTokera ere igotzen ditut gauzatxoak, beraz CapCut-en edizio pixka bat. Ez dut 4K behar, 1080p-rekin nahikoa. Aitak 900 € eman dizkit eta hil egingo nau pasatzen banaiz. Lagundu!',
    requirements: {
      maxBudget: 950,
      minRam: 16,
      minStorage: 1000,
      needsGPU: true,
      minGpuPerf: 50,
      noisePreference: 'normal',
      formFactor: ['ATX', 'mATX'],
      hint: 'Gaming lehiakorra 1080p-n: lehenetsi FPSak. RTX 4060 / RX 7600 + Ryzen 5 7600 / i5-14400F + 16GB DDR5 ezin hobea da. 1TB-ko SSD NVMe.'
    }
  },
  {
    id: 'cli-gamer-1',
    avatar: '🧑‍💻',
    name: 'Cristian',
    age: 28,
    context: 'Gaming gogorra',
    job: 'Noizbehinkako streamerra',
    budget: 2200,
    needs: 'Goi-mailako PC bat nahi dut 1440p Ultra 144Hz-ean jokatzeko eta lag-ik gabe streaming egiteko. Datozen 6-7 urteetarako da.',
    longText: 'ONENA nahi dut. 1440p Ultra-n jokatuko dut (Cyberpunk, Hogwarts Legacy, ateratzen dena), gutxienez 144 FPSra. Twitch-en streaming egin nahi dut erorketarik nabaritu gabe. Zarata ez zait axola. Gutxienez 6 urte iraun dezala ezer ukitu gabe. 2200 € ditut eta asmoa ez da asko pasatzea.',
    requirements: {
      maxBudget: 2300,
      minRam: 32,
      minStorage: 2000,
      needsGPU: true,
      minGpuPerf: 80,
      noisePreference: 'normal',
      formFactor: ['ATX'],
      hint: 'Streamerra + 1440p Ultra: Ryzen 7 7800X3D / 9800X3D + RTX 4070 Ti Super / 4080 + 32GB DDR5 + NVMe Gen4 2TB. AIO 280/360 tenperatura baxu mantentzeko.'
    }
  },
  {
    id: 'cli-pro-1',
    avatar: '🎨',
    name: 'Sandra',
    age: 35,
    context: 'Sormen-lana',
    job: 'Diseinatzaile grafikoa eta 4K bideo-editorea',
    budget: 2800,
    needs: '4K bideoa DaVinci Resolve eta Premiere Pro-n editatzeko PC bat behar dut. Noizbehinka 3D modelatze pixka bat.',
    longText: 'Egun osoan Premiere eta DaVinci-rekin egiten dut lan 4K materialarekin: pista anitz, kolore-zuzenketa. Proiektu batzuetarako Blender ere erabiltzen dut. RAM ASKO behar dut (64 GB), CPU nukleo asko, VRAM nahikoa duen GPU bat eta SSD super azkar bat scratch diskoetarako. Zarata ez zait axola, nire estudioan dago.',
    requirements: {
      maxBudget: 2900,
      minRam: 64,
      minStorage: 2000,
      needsGPU: true,
      minGpuPerf: 75,
      minCores: 12,
      noisePreference: 'normal',
      formFactor: ['ATX'],
      hint: '4K ekoizpena: Ryzen 9 9950X / i7-14700K + 64GB DDR5 + RTX 4070 Ti Super (CUDAk Adobe azkartzen du) + NVMe Gen4 2TB+. 850-1000W Gold elikatze-iturria.'
    }
  },
  {
    id: 'cli-edu-1',
    avatar: '👨‍🏫',
    name: 'Don Bartolo',
    age: 58,
    context: 'Informatika gela',
    job: 'SMRko irakaslea',
    budget: 750,
    needs: 'LHko gela baterako PCa, hari anitzeko CPU ona (ikasleek asko birtualizatzen dute) eta RAM nahikoa dituena. GPU dedikaturik gabe.',
    longText: 'Lankide, begira: 20 PC erosi behar ditut nire gelarako. Ikasle bakoitzak 2-3 makina birtual erabiltzen ditu aldi berean (VirtualBox, Hyper-V). Ez dute ezertara jokatu behar, baina birtualizaziorako NUKLEO ASKO nahi ditut. 750 € ekipo bakoitzeko. Isila izan dadila, mutikoek jada zarata nahikoa ateratzen dute.',
    requirements: {
      maxBudget: 800,
      minRam: 32,
      minStorage: 500,
      needsGPU: false,
      preferIGPU: true,
      minCores: 8,
      noisePreference: 'silent',
      formFactor: ['mATX', 'ATX'],
      hint: 'Birtualizazioa: nukleoak eta RAM behar dituzu. Ryzen 7 7700 / i5-14600K + 32GB + iGPU ezin hobea da. Ahaztu GPU dedikatua, aurreztu dirua.'
    }
  },
  {
    id: 'cli-htpc-1',
    avatar: '🛋',
    name: 'Quique',
    age: 41,
    context: 'Pertsonala / Egongela',
    job: 'Familiako aita',
    budget: 550,
    needs: 'Egongelarako PCa, Plex/Jellyfin zerbitzari gisa eta Netflix/Disney+ 4K HDR-n ikusteko.',
    longText: 'Egongelako altzarian sartuko den zerbait nahi dut, ez oso zaratatsua. Nagusiki: 4K HDR filmak eramango dizkio telebistari Plex bidez, eta batzuetan Jellyfin ere bai. Txikia izan dadila (Mini-ITX ahal bada), kontsumoan eraginkorra (24/7 dago piztuta) eta zaratarik EZ dezala atera. Ez dut jokatzen.',
    requirements: {
      maxBudget: 600,
      minRam: 16,
      minStorage: 2000,
      needsGPU: false,
      preferIGPU: true,
      noisePreference: 'silent',
      formFactor: ['ITX', 'mATX'],
      hint: 'HTPC isila: Mini-ITX + Ryzen 5 7600 (AMD iGPUak AV1 onartzen du) + 16GB + HDD handia Plexerako + ITX kaxa. 450-550W-eko iturri isila.'
    }
  },
  {
    id: 'cli-ia-1',
    avatar: '🤖',
    name: 'Iván',
    age: 31,
    context: 'AA / Machine Learning',
    job: 'ML ingeniaria',
    budget: 3500,
    needs: 'AA ereduak entrenatzen ditut eta LLMak lokalean exekutatzen (Llama 70B). VRAM IZUGARRI eta CPU indartsua behar ditut.',
    longText: 'Sare neuronalak entrenatzeko eta Llama 70B bezalako LLMak lokalean zerbitzatzeko PC bat behar dut. Funtsezkoa: VRAM (GPUan gutxienez 24GB), 64GB RAM, hari anitzeko CPUa. Eta datu-multzoetarako SSD erraldoi eta azkar bat. Prezioa ez zait axola ondo gastatuta badago.',
    requirements: {
      maxBudget: 3600,
      minRam: 64,
      minStorage: 2000,
      needsGPU: true,
      minVRAM: 24,
      minGpuPerf: 88,
      minCores: 12,
      noisePreference: 'normal',
      formFactor: ['ATX'],
      hint: 'AA lokalak VRAM eskatzen du. RTX 4090/5090 (24-32GB), Ryzen 9 9950X edo i9-14900K, 64GB DDR5, NVMe Gen5. 1000W+ iturria.'
    }
  },
  {
    id: 'cli-cafe-1',
    avatar: '☕',
    name: 'Lola',
    age: 52,
    context: 'Negozio txikia',
    job: 'Kafetegiko jabea',
    budget: 400,
    needs: 'Nire kafetegiko salmenta-terminalerako (TPV) PCa. Kudeaketa-programa batekin ondo ibiltzea besterik ez du behar.',
    longText: 'Tabernako nire PCak 12 urte ditu eta dagoeneko txarto dabil. TPVrako bakarrik erabiltzen dut (salmentak kudeatzen dituen Microsoft-en programa oso sinple bat), tiketak inprimatzeko eta gutxi gehiago. Ez daukat aurrekonturik harrotzeko. Merkea izan dadila, baina 2 urtean apurtu ez dadila.',
    requirements: {
      maxBudget: 450,
      minRam: 8,
      minStorage: 240,
      needsGPU: false,
      preferIGPU: true,
      noisePreference: 'silent',
      formFactor: ['mATX', 'ITX'],
      hint: 'TPV ekipoa: oinarrizkoena. i3-12100 / Ryzen 3 5600G + 8-16GB + 500GB-ko SSD SATA. 450W-eko Bronze iturria. GPUrik gabe.'
    }
  },

  /* ============== 10 NUEVOS CLIENTES ============== */

  {
    id: 'cli-arq-1',
    avatar: '📐',
    name: 'Nuria',
    age: 24,
    context: 'Arkitektura ikaslea',
    job: 'Arkitektura masterreko ikaslea',
    budget: 1400,
    needs: 'AutoCAD, Revit, Rhino eta SketchUp. Noizbehinkako 3D renderrak. Jokorik EZ.',
    longText: 'Kaixo, arkitektura ikaslea naiz. Egun osoan AutoCAD eta Revit (Autodesk) erabiltzen ditut, eta batzuetan 3D renderrak egiten ditut V-Ray edo Lumion-en. Proiektuak OSO astunak izan daitezke (eraikin osoen ereduak altzariekin). Hau sufritu gabe mugituko duen PC bat behar dut. Ez dut jokatzen, ez dut RGB apaingarririk behar.',
    requirements: {
      maxBudget: 1500,
      minRam: 32,
      minStorage: 1000,
      needsGPU: true,
      minGpuPerf: 65,
      minCores: 8,
      noisePreference: 'normal',
      formFactor: ['ATX', 'mATX'],
      hint: 'CADak hari bakarreko CPU indartsua + GPUan VRAM behar ditu. Ryzen 7 7800X3D / i5-14600K + RTX 4070 (CUDAk V-Ray azkartzen du) + 32GB DDR5 + NVMe 1TB.'
    }
  },

  {
    id: 'cli-abuelo-1',
    avatar: '👴',
    name: 'Don Pepe',
    age: 78,
    context: 'Pertsonala / Erretiratua',
    job: 'Erretiratua',
    budget: 350,
    needs: 'YouTube ikusi, berriak irakurri, bilobekin bideo-deia egin. Besterik ez.',
    longText: 'Seme, ez dut asko gastatu nahi. Bideoak ikusi, egunkaria online irakurri eta arratsaldeetan bilobekin bideo-deia egiten dut, besterik ez. 2010eko nire PCak jada ez du YouTube HD-n eusten. Erabiltzeko erraza eta oso merkea izan dadila. Ados?',
    requirements: {
      maxBudget: 400,
      minRam: 8,
      minStorage: 240,
      needsGPU: false,
      preferIGPU: true,
      noisePreference: 'silent',
      formFactor: ['mATX', 'ITX'],
      hint: 'Oinarrizko ofimatika + YouTube. i3-12100 / Ryzen 3 5600G + 8GB + 240GB-ko SSD SATA. 450W-eko Bronze iturria. GPU dedikaturik gabe.'
    }
  },

  {
    id: 'cli-stream-1',
    avatar: '🎙',
    name: 'Pablo "ZPablos"',
    age: 26,
    context: 'Streaming profesionala',
    job: 'Lanaldi osoko Twitch streamerra',
    budget: 3200,
    needs: '4K streaming 60fps-ra AAA jokoetan 1440p Ultra-n jokatzen dudan bitartean. Multiataza bortitza.',
    longText: 'Twitch-eko streamer profesionala naiz. Honetatik bizi naiz. AAA jokoetan 1440p Ultra-n jokatu behar dut 4K60-n streaming egiten dudan bitartean. Multiataza ikaragarria: 5 nabigatzaile, OBS, Discord, Spotify, Twitch Studio... eta dena lag-ik gabe. Streamaren kalitatea nire soldata da. ONENA eta isila izan dadila, mikrofonoak dena jasotzen baitu.',
    requirements: {
      maxBudget: 3300,
      minRam: 64,
      minStorage: 2000,
      needsGPU: true,
      minVRAM: 16,
      minGpuPerf: 88,
      minCores: 12,
      noisePreference: 'silent',
      formFactor: ['ATX'],
      hint: 'Streama + jokoa: nukleo asko, RAM asko, NVENCdun GPU izugarria. Ryzen 9 9950X / i9-14900K + RTX 4080 Super (NVENC) + 64GB DDR5 + NVMe Gen4 2TB. 360mm-ko AIO.'
    }
  },

  {
    id: 'cli-foto-1',
    avatar: '📷',
    name: 'Sara',
    age: 33,
    context: 'Argazkilari autonomoa',
    job: 'Ezkontza eta ekitaldietako argazkilaria',
    budget: 1800,
    needs: 'Adobe Lightroom + Photoshop 50 MP-ko RAW fitxategiekin. Babeskopia masiboak.',
    longText: 'Ezkontza bakoitzeko milaka RAW argazki editatzen ditut. Lightroom-ek RAM ASKO eta SSD azkar bat behar ditu aurrebistetarako. Batzuetan Photoshop 100 MP baino gehiagoko fitxategiekin. Biltegiratze asko behar dut ezkontza bakoitzaren babeskopiak gordetzen ditudalako. Ez dut jokatzen, baina pantailan kolore ona nahi dut.',
    requirements: {
      maxBudget: 1900,
      minRam: 32,
      minStorage: 4000,
      needsGPU: true,
      minGpuPerf: 55,
      minCores: 8,
      noisePreference: 'silent',
      formFactor: ['ATX'],
      hint: 'Lightroom-ek RAM eta SSD azkarra maite ditu. Hari anitzeko CPU moderatuak laguntzen du. Ryzen 7 7800X3D / i7-14700K + RTX 4060 Ti 16GB + 32GB DDR5 + NVMe Gen4 2TB + 4TB-ko HDD babeskopietarako.'
    }
  },

  {
    id: 'cli-ml-1',
    avatar: '🧪',
    name: 'Dr. Aritz',
    age: 39,
    context: 'Ikerketa biomedikoa',
    job: 'Genomikako ikertzailea',
    budget: 4500,
    needs: 'Datu masiboen prozesamendua, simulazio biomedikoa, deep learning CUDArekin.',
    longText: '100 GB baino gehiagoko datu-multzo genomikoekin egiten dut lan. TensorFlow eta PyTorch erabiltzen ditut CUDArekin sare neuronalen bidezko analisietarako. RAM ASKO, VRAM askoko GPUa eta aurreprozesamendu paralelorako CPUa behar ditut. Aurrekontua eskuzabala da, bekak ordaintzen du.',
    requirements: {
      maxBudget: 4700,
      minRam: 128,
      minStorage: 4000,
      needsGPU: true,
      minVRAM: 24,
      minGpuPerf: 92,
      minCores: 16,
      noisePreference: 'normal',
      formFactor: ['ATX'],
      hint: 'ML ikerketa: VRAM + RAM + nukleoak. Ryzen 9 9950X + RTX 5090 (32GB VRAM) + 96GB DDR5 + NVMe Gen5 + bigarren NVMe Gen4. 1200W+ Platinum iturria.'
    }
  },

  {
    id: 'cli-audio-1',
    avatar: '🎚',
    name: 'Adrián',
    age: 30,
    context: 'Musika estudioa',
    job: 'Musika ekoizlea',
    budget: 2200,
    needs: 'DAW (Cubase, Pro Tools, Ableton) 100+ pistarekin, latentzia oso baxua, OSO isila.',
    longText: 'Estudio txiki bat daukat. Pro Tools eta Cubase erabiltzen ditut 100+ pistako saioekin eta VST plugin oso astunekin (Kontakt, Omnisphere). RAM ASKO eta latentzia OSO BAXUA behar ditut, eta horrek hari bakarreko CPU indartsua esan nahi du. Eta ISILTASUNA, isiltasun handia. Mikrofonoak edozein zarata harrapatzen du.',
    requirements: {
      maxBudget: 2300,
      minRam: 64,
      minStorage: 2000,
      needsGPU: false,
      preferIGPU: true,
      minCores: 12,
      noisePreference: 'silent',
      formFactor: ['ATX'],
      hint: 'DAW: hari bakarra + RAM + isiltasuna. Ryzen 7 9700X / i7-14700K (ez F, iGPUduna) + 64GB DDR5 + NVMe Gen4 2TB + 360-ko AIO isila + haizagailurik gabeko edo iturri eraginkorra. GPU dedikaturik EZ (zarata sortzen du eta kontsumitzen du).'
    }
  },

  {
    id: 'cli-nino-1',
    avatar: '🎮',
    name: 'Hugo',
    age: 12,
    context: 'Pertsonala / Haurra',
    job: 'Lehen Hezkuntzako 6. mailako ikaslea',
    budget: 700,
    needs: 'Minecraft, Roblox, Fortnite eta modetara jokatu nahi dut. Eta eskolako lanak egin.',
    longText: 'Kaixo! Lagunekin jokatzeko PC bat nahi dut. Batez ere Minecraft shaderrekin eta mod askorekin, Roblox, Fortnite, eta batzuetan joko berriren bat. Gurasoek 700 € eman dizkidate eta ASKO dela diote. 4-5 urterako izan dadila.',
    requirements: {
      maxBudget: 750,
      minRam: 16,
      minStorage: 500,
      needsGPU: true,
      minGpuPerf: 45,
      noisePreference: 'normal',
      formFactor: ['ATX', 'mATX'],
      hint: 'Gaztetxoentzako gaming 1080p-n. Ryzen 5 7600 / i5-12400 + RTX 4060 / RX 7600 + 16GB DDR5 + NVMe 1TB. Ondo eboluzionatuko duen oinarri ona.'
    }
  },

  {
    id: 'cli-dev-1',
    avatar: '👨‍💻',
    name: 'Iker',
    age: 29,
    context: 'Software garapena',
    job: 'Backend garatzaile autonomoa',
    budget: 1700,
    needs: 'Docker 5-10 edukiontzirekin, IDE astunak, konpilazio azkarrak. Pantaila anitz.',
    longText: 'Backend garatzailea naiz. Docker, Kubernetes lokala eta mikrozerbitzuekin egiten dut lan. C++ eta Rust konpilatzen ditut. 2-3 IDE erabiltzen ditut aldi berean (IntelliJ, VS Code, DataGrip). 32GB RAM da gutxienekoa. Eta pantaila anitz: gutxienez 3 pantaila. Ez dut asko jokatzen, noizean behin baino ez.',
    requirements: {
      maxBudget: 1800,
      minRam: 32,
      minStorage: 1000,
      needsGPU: true,
      minGpuPerf: 50,
      minCores: 12,
      noisePreference: 'silent',
      formFactor: ['ATX'],
      hint: 'Garapena: nukleoak + RAM + I/O. Ryzen 9 9700X / i7-14700KF + RTX 4060 / Arc B580 + 32GB DDR5 + NVMe Gen4 2TB. Iturri eraginkor eta isila.'
    }
  },

  {
    id: 'cli-vr-1',
    avatar: '🥽',
    name: 'Eneko',
    age: 27,
    context: 'Errealitate birtualaren zalea',
    job: 'Industria ingeniaria',
    budget: 2500,
    needs: 'Meta Quest 3 PCVR + Steam VR. Half-Life Alyx, hegaldi-simulagailuak VRn.',
    longText: 'VRren zale amorratua naiz. Meta Quest 3 bat daukat eta PCra konektatzen dut PCVRrako. Bereizmen maximoan VR nahi dut lag-ik gabe: Half-Life Alyx, hegaldi-simulagailuak (DCS, MS Flight Sim), Beat Saber lehiakorra. GPU oso indartsua behar dut, VRk monitore batek baino bi aldiz gehiago eskatzen duelako.',
    requirements: {
      maxBudget: 2600,
      minRam: 32,
      minStorage: 2000,
      needsGPU: true,
      minVRAM: 12,
      minGpuPerf: 85,
      noisePreference: 'normal',
      formFactor: ['ATX'],
      hint: 'VRk GPU eta CPU onak eskatzen ditu. Ryzen 7 7800X3D / 9800X3D + RTX 4070 Ti Super / 4080 + 32GB DDR5 + NVMe Gen4 2TB. 280/360-ko AIO gomendatua.'
    }
  },

  {
    id: 'cli-mama-1',
    avatar: '🧓',
    name: 'Doña Begoña',
    age: 71,
    context: 'Pertsonala / Bideo-deiak',
    job: 'Erretiratua',
    budget: 300,
    needs: 'Zoom/Skype bakarrik, Argentinan dauden seme-alabekin hitz egiteko. Eta posta pixka bat.',
    longText: 'Seme, ez dut informatikatik ezer ulertzen. Seme-alabekin Zoom bidez hitz egin nahi dut, besterik ez. Eta batzuetan posta irakurri. BESTERIK EZ. Oraingo nire PCa oso zahartuta dago. Merkea eta ERRAZA izan dadila.',
    requirements: {
      maxBudget: 350,
      minRam: 8,
      minStorage: 240,
      needsGPU: false,
      preferIGPU: true,
      noisePreference: 'silent',
      formFactor: ['mATX', 'ITX'],
      hint: 'Gutxieneko ekipoa. i3-12100 / Ryzen 3 5600G + 8GB + 240GB-ko SSD SATA. 450W-eko Bronze iturria. Apaingarririk ez.'
    }
  }
];

export { PC_CATALOG, PC_CLIENTS };
