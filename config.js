/**
 * 國立清華大學 (National Tsing Hua University) 學生文件系統
 * 全局單一數據源 (Single Source of Truth)
 *
 * 修改此文件即可同步更新：
 * 1. enrollment.html (在學證明書)
 * 2. transcript.html (修課成績紀錄 / 成績單)
 * 3. receipt.html (學雜費繳費證明 / 收據)
 * 4. student-id.html (實體學生證)
 * 5. index.html (總覽控制台)
 */
(function (global) {
  const NTHU_CONFIG = {
    university: {
      zh: "國立清華大學",
      en: "National Tsing Hua University",
      shortEn: "NTHU",
      address: "地址：新竹市光復路二段101號  Address: No. 101, Section 2, Kuang-Fu Road, Hsinchu, Taiwan 30013",
      phone: "Tel: +886-3-5715131",
      website: "https://www.nthu.edu.tw"
    },
    student: {
      nameZh: "李佳源",
      nameEn: "Li Jiayuan",
      studentId: "115062120",
      collegeZh: "電機資訊學院",
      collegeEn: "College of Electrical Engineering and Computer Science",
      departmentZh: "資訊工程學系",
      departmentEn: "Department of Computer Science",
      programZh: "學士班",
      programEn: "Undergraduate Program",
      gradeZh: "一年級",
      gradeEn: "Freshman (Year 1)",
      enrollmentStatusZh: "在學中",
      enrollmentStatusEn: "Enrolled (Active)",
      admissionYearRoc: "115",
      admissionYearAd: "2026"
    },
    dates: {
      currentSemester: "115學年第1學期 (2026 Fall Semester)",
      currentSemesterEn: "2026 Fall Semester",
      currentSemesterShort: "115學年第1學期 (2026 Fall)",
      paymentDate: "2026.09.01",
      receiptIssueDate: "中華民國115年11月20日 (2026.11.20)",
      academicIssueDate: "中華民國115年11月21日 (2026.11.21)",
      cardValidThru: "2030.06"
    },
    transcript: {
      docNo: "NTHU-REG-1151-062120-T",
      enrollmentDocNo: "NTHU-REG-1151-062120-E",
      verifierName: "組員 陳志明",
      courses: [
        {
          category: "必修 Required",
          code: "CS 135500",
          titleZh: "計算機程式設計一",
          titleEn: "Introduction to Programming (I)",
          credits: 3,
          grade: "修習中 (IP)"
        },
        {
          category: "必修 Required",
          code: "MATH 101000",
          titleZh: "微積分一",
          titleEn: "Calculus I",
          credits: 4,
          grade: "修習中 (IP)"
        },
        {
          category: "必修 Required",
          code: "PHYS 113300",
          titleZh: "普通物理B一",
          titleEn: "General Physics B (I)",
          credits: 3,
          grade: "修習中 (IP)"
        },
        {
          category: "必修 Required",
          code: "EECS 101000",
          titleZh: "邏輯設計",
          titleEn: "Logic Design",
          credits: 3,
          grade: "修習中 (IP)"
        },
        {
          category: "通識必修 Required",
          code: "CL 101000",
          titleZh: "大學中文",
          titleEn: "College Chinese",
          credits: 2,
          grade: "修習中 (IP)"
        },
        {
          category: "通識必修 Required",
          code: "LANG 101000",
          titleZh: "大學英文一",
          titleEn: "College English (I)",
          credits: 2,
          grade: "修習中 (IP)"
        }
      ],
      creditsEarned: 0,
      gpa: "N/A",
      note: "註：IP (In Progress) 表示課程尚在修習中，115學年第1學期成績將於學期結束後登錄。"
    },
    receipt: {
      receiptNo: "NTHU-1151-085312",
      virtualAccount: "84215-115062120-01",
      paymentChannel: "臺灣銀行學雜費入口網 (網路銀行轉帳)",
      paymentStatus: "已銷帳完成 (PAID)",
      items: [
        {
          nameZh: "學費",
          nameEn: "Tuition Fee",
          amount: 17500
        },
        {
          nameZh: "雜費",
          nameEn: "Miscellaneous Fees",
          amount: 11130
        },
        {
          nameZh: "學生團體平安保險費",
          nameEn: "Student Group Insurance",
          amount: 185
        },
        {
          nameZh: "電腦及網路通訊使用費",
          nameEn: "Computer & Network Fee",
          amount: 250
        }
      ]
    }
  };

  /**
   * 動態計算總修習學分
   */
  NTHU_CONFIG.getTotalCredits = function () {
    return this.transcript.courses.reduce(function (sum, c) {
      return sum + (Number(c.credits) || 0);
    }, 0);
  };

  /**
   * 動態計算學雜費總計
   */
  NTHU_CONFIG.getTotalTuition = function () {
    return this.receipt.items.reduce(function (sum, item) {
      return sum + (Number(item.amount) || 0);
    }, 0);
  };

  /**
   * 格式化新台幣金額
   */
  NTHU_CONFIG.formatNTD = function (amount) {
    return "NT$ " + Number(amount).toLocaleString("en-US");
  };

  global.NTHU_CONFIG = NTHU_CONFIG;
})(typeof window !== "undefined" ? window : globalThis);
