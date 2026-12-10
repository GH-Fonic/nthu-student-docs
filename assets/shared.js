/**
 * 國立清華大學 (NTHU) 共用 SVG 矢量組件與條形碼引擎
 * 包含：
 * - 教務處 / 出納組 藍色橢圓公章（帶真實印泥濾鏡）
 * - 兩套有細微自然差異的教務長手寫簽名路徑
 * - 紅框職章（核對章）
 * - 極淡雙圈幾何校徽線稿水印（A4 用）與細波浪防偽底紋（學生證用）
 * - 嚴格符合 ISO/IEC 16388 的純 JS Code 39 條形碼生成器
 */
(function (global) {
  let _uidCounter = 0;
  function nextUid(prefix) {
    _uidCounter += 1;
    return (prefix || "nthu") + "-" + _uidCounter + "-" + Math.floor(Math.random() * 10000);
  }

  /**
   * 教務處藍色橢圓公章 SVG
   * 嚴格校對文字：國立清華大學 / 教務處 / Office of Academic Affairs / National Tsing Hua University
   */
  function renderAcademicSealSVG(angleDeg) {
    return renderOvalSealSVG({
      topZh: "國立清華大學",
      centerZh: "教務處",
      centerEn: "Office of Academic Affairs",
      bottomEn: "National Tsing Hua University",
      angleDeg: typeof angleDeg === "number" ? angleDeg : -1.4
    });
  }

  /**
   * 出納組藍色橢圓公章 SVG
   * 嚴格校對文字：國立清華大學 / 出納組 / Cashier Division / National Tsing Hua University
   */
  function renderCashierSealSVG(angleDeg) {
    return renderOvalSealSVG({
      topZh: "國立清華大學",
      centerZh: "出納組",
      centerEn: "Cashier Division",
      bottomEn: "National Tsing Hua University",
      angleDeg: typeof angleDeg === "number" ? angleDeg : 1.5
    });
  }

  /**
   * 通用雙層橢圓藍色公章生成器（帶真實印泥紋理濾鏡）
   */
  function renderOvalSealSVG(opts) {
    const uid = nextUid("seal");
    const angle = opts.angleDeg || 0;
    const inkColor = "#1a4a8a";

    return `
      <svg class="nthu-seal-svg" viewBox="0 0 240 156" xmlns="http://www.w3.org/2000/svg"
           style="transform: rotate(${angle}deg); mix-blend-mode: multiply; overflow: visible;"
           aria-label="${opts.topZh} ${opts.centerZh}">
        <defs>
          <filter id="ink-${uid}" x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency="0.16" numOctaves="3" seed="${_uidCounter + 7}" result="noise"/>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.35" xChannelSelector="R" yChannelSelector="G" result="displaced"/>
            <feColorMatrix in="noise" type="matrix"
              values="0 0 0 0 0
                      0 0 0 0 0
                      0 0 0 0 0
                      0 0 0 -1.8 1.55" result="inkMask"/>
            <feComposite in="displaced" in2="inkMask" operator="in"/>
          </filter>
          <!-- 上弧路徑（順時針，從左到右） -->
          <path id="topArc-${uid}" d="M 30,78 A 90,46 0 0,1 210,78" />
          <!-- 下弧路徑（逆時針，從左到右保持文字正向） -->
          <path id="botArc-${uid}" d="M 24,80 A 96,50 0 0,0 216,80" />
        </defs>

        <g filter="url(#ink-${uid})" fill="${inkColor}" stroke="${inkColor}">
          <!-- 外層與內層雙橢圓框 -->
          <ellipse cx="120" cy="78" rx="108" ry="64" fill="none" stroke-width="2.8"/>
          <ellipse cx="120" cy="78" rx="101" ry="57" fill="none" stroke-width="1.2"/>

          <!-- 內框微細點綴弧線 -->
          <line x1="36" y1="60" x2="204" y2="60" stroke-width="0.7" opacity="0.55"/>
          <line x1="36" y1="96" x2="204" y2="96" stroke-width="0.7" opacity="0.55"/>

          <!-- 上弧文字：國立清華大學 -->
          <text stroke="none" font-family="'Noto Serif TC', 'PMingLiU', serif" font-size="16.5" font-weight="700" letter-spacing="3.5">
            <textPath href="#topArc-${uid}" startOffset="50%" text-anchor="middle">${opts.topZh}</textPath>
          </text>

          <!-- 中央兩行文字 -->
          <text x="120" y="75" stroke="none" text-anchor="middle"
                font-family="'Noto Serif TC', 'PMingLiU', serif" font-size="16" font-weight="700" letter-spacing="4">
            ${opts.centerZh}
          </text>
          <text x="120" y="90" stroke="none" text-anchor="middle"
                font-family="'Times New Roman', 'Noto Serif TC', serif" font-size="9.2" font-weight="700" letter-spacing="0.3">
            ${opts.centerEn}
          </text>

          <!-- 下弧文字：National Tsing Hua University -->
          <text stroke="none" font-family="'Times New Roman', serif" font-size="9.4" font-weight="700" letter-spacing="0.65">
            <textPath href="#botArc-${uid}" startOffset="50%" text-anchor="middle">${opts.bottomEn}</textPath>
          </text>
        </g>
      </svg>
    `;
  }

  /**
   * 教務長手寫簽名 SVG（兩套風格一致但筆畫細節、傾斜與落筆位置自然不同的草書路徑）
   * @param {"enrollment" | "transcript"} variant
   */
  function renderDeanSignatureSVG(variant) {
    const isTranscript = variant === "transcript";
    const strokeColor = "#132238";

    // 兩套不同筆跡細節的手寫簽名路徑（不出現「教務長」三字）
    const paths = isTranscript
      ? `
        <!-- 成績單版本：筆鋒略右傾、起筆連貫、收筆上揚 -->
        <path d="M 14,44 C 24,18 42,10 50,18 C 56,24 38,44 28,46 C 22,47 34,34 52,28 C 62,25 60,40 54,43 C 58,41 72,26 82,22 C 88,19 82,39 78,43 C 86,38 96,24 106,20 C 110,18 106,37 104,41 C 114,36 128,22 140,14 C 145,10 134,34 130,42 C 138,37 152,27 166,24 C 176,22 184,26 196,21"
              fill="none" stroke="${strokeColor}" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 38,50 C 76,44 128,39 188,36"
              fill="none" stroke="${strokeColor}" stroke-width="1.35" stroke-linecap="round" opacity="0.88"/>
      `
      : `
        <!-- 在學證明版本：起筆較沉穩、中段轉折略緊湊、收筆平緩帶勾 -->
        <path d="M 18,41 C 28,16 46,12 52,21 C 57,28 39,43 31,44 C 26,44 40,31 56,27 C 66,25 62,38 58,42 C 64,38 77,24 86,21 C 92,19 86,36 83,40 C 90,35 102,22 110,19 C 115,17 111,34 109,39 C 118,34 131,19 143,13 C 148,11 138,32 135,40 C 144,34 157,26 170,25 C 180,24 189,29 201,25"
              fill="none" stroke="${strokeColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 32,48 C 72,43 130,41 184,41"
              fill="none" stroke="${strokeColor}" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>
      `;

    return `
      <svg class="dean-signature-svg" viewBox="0 0 215 58" xmlns="http://www.w3.org/2000/svg"
           aria-label="Signature of Vice President for Academic Affairs">
        ${paths}
      </svg>
    `;
  }

  /**
   * 紅色方形職章（成績單右下角「核對：」專用）
   */
  function renderVerifierStampSVG(verifierName) {
    const uid = nextUid("vstamp");
    const text = verifierName || "組員 陳志明";
    const parts = text.trim().split(/\s+/);
    const line1 = parts[0] || "組員";
    const line2 = parts[1] || "陳志明";

    return `
      <svg class="verifier-stamp-svg" viewBox="0 0 86 46" xmlns="http://www.w3.org/2000/svg"
           style="transform: rotate(-2.4deg); mix-blend-mode: multiply;"
           aria-label="核對章 ${text}">
        <defs>
          <filter id="redink-${uid}" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="2" seed="${_uidCounter + 19}" result="noise"/>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="0.9" xChannelSelector="R" yChannelSelector="G"/>
          </filter>
        </defs>
        <g filter="url(#redink-${uid})" stroke="#c62828" fill="#c62828">
          <rect x="3" y="3" width="80" height="40" rx="2" fill="none" stroke-width="2.2"/>
          <line x1="3" y1="21" x2="83" y2="21" stroke-width="0.9"/>
          <text x="43" y="15.5" stroke="none" text-anchor="middle"
                font-family="'Noto Serif TC', 'PMingLiU', serif" font-size="10.5" font-weight="700" letter-spacing="2">
            ${line1}
          </text>
          <text x="43" y="35.5" stroke="none" text-anchor="middle"
                font-family="'Noto Serif TC', 'PMingLiU', serif" font-size="11.5" font-weight="700" letter-spacing="1.5">
            ${line2}
          </text>
        </g>
      </svg>
    `;
  }

  /**
   * A4 專用極淡雙圈幾何校徽線稿水印 (opacity 0.06，無亂碼、無車輪輻條)
   */
  function renderWatermarkSVG() {
    const purple = "#6c2c8e";
    return `
      <svg class="nthu-watermark-svg" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g fill="none" stroke="${purple}" stroke-linecap="round" stroke-linejoin="round">
          <!-- 雙圈幾何外環 -->
          <circle cx="200" cy="200" r="176" stroke-width="3.2"/>
          <circle cx="200" cy="200" r="162" stroke-width="1.6"/>
          <circle cx="200" cy="200" r="118" stroke-width="1.4" stroke-dasharray="6 4"/>
          <!-- 簡約校鐘幾何線稿（象徵清華精神，乾淨無雜訊） -->
          <path d="M 164,232 L 236,232 C 231,212 224,186 222,158 C 220,142 211,132 200,132 C 189,132 180,142 178,158 C 176,186 169,212 164,232 Z" stroke-width="2.6"/>
          <path d="M 154,232 L 246,232 L 249,242 L 151,242 Z" stroke-width="2.2"/>
          <circle cx="200" cy="122" r="7" stroke-width="2.2"/>
          <circle cx="200" cy="252" r="8" stroke-width="2.2"/>
          <!-- 對稱梅花瓣幾何點綴（五瓣極簡線條） -->
          <path d="M 200,66 C 210,78 210,92 200,100 C 190,92 190,78 200,66 Z" stroke-width="1.6"/>
          <path d="M 200,334 C 210,322 210,308 200,300 C 190,308 190,322 200,334 Z" stroke-width="1.6"/>
          <path d="M 66,200 C 78,190 92,190 100,200 C 92,210 78,210 66,200 Z" stroke-width="1.6"/>
          <path d="M 334,200 C 322,190 308,190 300,200 C 308,210 322,210 334,200 Z" stroke-width="1.6"/>
        </g>
      </svg>
    `;
  }

  /**
   * 學生證 PVC 卡面極淡細波浪防偽底紋 SVG（無五角星、無亂碼圓章）
   */
  function renderCardPatternSVG() {
    let paths = "";
    for (let i = 0; i < 18; i++) {
      const y = -10 + i * 14;
      const amp = 7 + (i % 3) * 1.5;
      paths += `<path d="M -20,${y} Q 70,${y - amp} 160,${y} T 340,${y} T 520,${y}" fill="none" stroke="#6d288a" stroke-width="0.65" opacity="0.11"/>`;
    }
    return `
      <svg class="card-security-waves" viewBox="0 0 480 260" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${paths}
      </svg>
    `;
  }

  /**
   * 嚴格符合 ISO/IEC 16388 的 Code 39 條形碼生成器
   * 9 個元素代表 1 個字元：交替為 條(bar)、空(space)、條、空、條、空、條、空、條
   * '1' 代表寬 (wide)，'0' 代表窄 (narrow)
   */
  const CODE39_TABLE = {
    "0": "000110100",
    "1": "100100001",
    "2": "001100001",
    "3": "101100000",
    "4": "000110001",
    "5": "100110000",
    "6": "001110000",
    "7": "000100101",
    "8": "100100100",
    "9": "001100100",
    "A": "100001001",
    "B": "001001001",
    "C": "101001000",
    "D": "000011001",
    "E": "100011000",
    "F": "001011000",
    "G": "000001101",
    "H": "100001100",
    "I": "001001100",
    "J": "000011100",
    "K": "100000011",
    "L": "001000011",
    "M": "101000010",
    "N": "000010011",
    "O": "100010010",
    "P": "001010010",
    "Q": "000000111",
    "R": "100000110",
    "S": "001000110",
    "T": "000010110",
    "U": "110000001",
    "V": "011000001",
    "W": "111000000",
    "X": "010010001",
    "Y": "110010000",
    "Z": "011010000",
    "-": "010000101",
    ".": "110000100",
    " ": "011000100",
    "$": "010101000",
    "/": "010100010",
    "+": "010001010",
    "%": "000101010",
    "*": "010010100"
  };

  function renderCode39SVG(rawText, options) {
    const opts = options || {};
    const narrow = opts.narrowWidth || 2;
    const wide = opts.wideWidth || narrow * 2.5;
    const height = opts.height || 36;
    const quietZone = opts.quietZone || narrow * 10;

    let clean = String(rawText || "").toUpperCase().trim();
    if (!clean.startsWith("*")) clean = "*" + clean;
    if (!clean.endsWith("*")) clean = clean + "*";

    let x = quietZone;
    const rects = [];

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const pattern = CODE39_TABLE[ch];
      if (!pattern) continue;

      for (let j = 0; j < 9; j++) {
        const w = pattern[j] === "1" ? wide : narrow;
        const isBar = j % 2 === 0;
        if (isBar) {
          rects.push(`<rect x="${x.toFixed(2)}" y="0" width="${w.toFixed(2)}" height="${height}" fill="#111111"/>`);
        }
        x += w;
      }
      // 字元間窄間隔 (inter-character gap)
      if (i < clean.length - 1) {
        x += narrow;
      }
    }

    const totalWidth = x + quietZone;
    return `
      <svg class="code39-svg" viewBox="0 0 ${totalWidth.toFixed(2)} ${height}"
           preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"
           role="img" aria-label="Code 39 Barcode ${clean}">
        <rect x="0" y="0" width="${totalWidth.toFixed(2)}" height="${height}" fill="#ffffff"/>
        ${rects.join("")}
      </svg>
    `;
  }

  /**
   * 預設證件照佔位圖（乾淨的學士服/襯衫證件照剪影，支援控制台上傳替換）
   */
  function getDefaultPhotoDataURL() {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e3ebf3"/>
            <stop offset="100%" stop-color="#cdd9e5"/>
          </linearGradient>
        </defs>
        <rect width="240" height="300" fill="url(#bg)"/>
        <!-- 肩頸與深色襯衫領 -->
        <path d="M 32,300 C 36,240 68,218 120,218 C 172,218 204,240 208,300 Z" fill="#2b3a4a"/>
        <path d="M 96,218 L 120,255 L 144,218 Z" fill="#ffffff"/>
        <rect x="104" y="182" width="32" height="44" rx="12" fill="#e6c4a8"/>
        <!-- 頭部輪廓 -->
        <ellipse cx="120" cy="134" rx="46" ry="58" fill="#edd0b8"/>
        <!-- 髮型 -->
        <path d="M 73,126 C 72,78 96,62 120,62 C 148,62 168,80 167,126 C 162,102 146,92 120,92 C 94,92 78,104 73,126 Z" fill="#1f2328"/>
        <!-- 柔和五官示意 -->
        <path d="M 96,124 Q 103,120 110,124" fill="none" stroke="#3a302a" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M 130,124 Q 137,120 144,124" fill="none" stroke="#3a302a" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="103" cy="133" r="3" fill="#2a2421"/>
        <circle cx="137" cy="133" r="3" fill="#2a2421"/>
        <path d="M 118,140 L 116,152 L 122,153" fill="none" stroke="#cfa487" stroke-width="2" stroke-linecap="round"/>
        <path d="M 110,166 Q 120,171 130,166" fill="none" stroke="#b57d6a" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    `.trim();
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function getStudentPhoto() {
    try {
      const saved = localStorage.getItem("nthu_student_photo");
      if (saved) return saved;
    } catch (e) {}
    return getDefaultPhotoDataURL();
  }

  global.NTHU_SHARED = {
    renderAcademicSealSVG,
    renderCashierSealSVG,
    renderDeanSignatureSVG,
    renderVerifierStampSVG,
    renderWatermarkSVG,
    renderCardPatternSVG,
    renderCode39SVG,
    getDefaultPhotoDataURL,
    getStudentPhoto
  };
})(typeof window !== "undefined" ? window : globalThis);
