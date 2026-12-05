# CEDT Capstone Platform: งาน Frontend ของผม

ผมเป็น frontend developer ของ **CEDT Capstone** เว็บที่มหาวิทยาลัยใช้ดูแลโปรเจกต์ Capstone ตลอดปีการศึกษา TA อาจารย์ บริษัท และนิสิตใช้งานอยู่จริง

repo นี้รวม**ทุกงานที่ผมทำ**ในระบบนี้ ทั้ง case study, โค้ดที่ผมเขียน และข้อมูลเบื้องหลังแต่ละการเปลี่ยนแปลง และจะเพิ่มขึ้นเรื่อยๆ ตามงานที่ทำ

🇬🇧 [English version](README.md)

![ก่อน / หลัง](case-studies/01-advisor-grading-redesign/images/hero-before-after.png)

| | |
|---|---|
| **บทบาท** | Frontend developer (ทีมนิสิต) · พ.ย. 2026 – ปัจจุบัน |
| **Stack** | Next.js 15 · TypeScript · Tailwind CSS · shadcn/ui · TanStack Query · NextAuth · Prisma |
| **วิธีทำงาน** | รับ feedback → ตรวจ → ออกแบบใน Figma → อนุมัติ → เขียนโค้ด → เทียบกับ Figma → PR ให้เพื่อนรีวิว |
| **ผลงานตอนนี้** | 4 PR · วิเคราะห์ feedback 11 ข้อ · เจอ bug 17 ข้อ · ตรวจ UI 15 ข้อ · ตั๋ว 10 ใบ |

> repo จริงของระบบเป็นของมหาวิทยาลัยและเป็น private โค้ดใน repo นี้เป็น**เฉพาะส่วนที่ผมเขียน** อาจารย์อนุญาตให้เผยแพร่แล้ว ภาพหน้าจอใช้ข้อมูลทดสอบบน localhost

---

## Case study

| # | Case study | ปัญหา → ผลลัพธ์ | สถานะ |
|---|---|---|---|
| 01 | [**Advisor & Grading Dashboard Redesign**](case-studies/01-advisor-grading-redesign/README.th.md) | อาจารย์ต้องผ่าน 5 หน้าจอกว่าจะคอมเมนต์ได้ และไม่มีใครรู้ว่าใครยังไม่ให้คะแนน → เหลือ **3 ขั้น**, **ตารางเดียว**เห็นคะแนนที่ขาด, **กดครั้งเดียว**ไปถึงฟอร์ม | PR #40 กำลังรีวิว |

## Pull request

| PR | ทำอะไร | Case study | สถานะ |
|---|---|---|---|
| #32 | การ์ดโปรเจกต์ฝั่ง Admin: ป้ายแถวเดียว มี progress ทุกการ์ด สูงเท่ากัน | — | Merged |
| #33 | รีดีไซน์หน้า Teams ของนิสิต | — | Merged |
| #34 | ข้อความล้นปุ่มในการ์ด Admin และตำแหน่งปุ่มลบ | — | Merged |
| #40 | รีดีไซน์หน้าอาจารย์ + ติดตามการให้คะแนน (19 ไฟล์, +2,859 / −566) | [01](case-studies/01-advisor-grading-redesign/README.th.md) | กำลังรีวิว |

diff เต็มอยู่ที่ [`code-samples/patches/`](code-samples/patches/) ไฟล์ที่เขียนเองอยู่ที่ [`code-samples/`](code-samples/)

## ข้อมูลที่ใช้ร่วมกันทุก case study (ภาษาอังกฤษ)

| เอกสาร | มีอะไร |
|---|---|
| [Feedback log](docs/01-feedback-log.md) | feedback 11 ข้อจาก TA และอาจารย์ ตรวจบน production ทุกข้อ |
| [Bug log](docs/02-bug-log.md) | bug 17 ข้อที่เจอจากการเดิน flow ครบเทอมบน production |
| [UI audit](docs/03-ui-audit.md) | ปัญหา layout 15 ข้อที่ 375 px และ 1400 px พร้อมวิธีแก้ |
| [Tickets & PRs](docs/04-tickets-and-prs.md) | ตั๋วทุกใบที่ได้รับ และผลของแต่ละใบ |

## โครงสร้าง repo

```
README.md                 ← หน้านี้
case-studies/
  01-advisor-grading-redesign/
    README.md             ← เรื่องเล่า: ปัญหา ขั้นตอน Figma เทียบของจริง ผลลัพธ์
    technical-deep-dive.md
    images/
code-samples/             ← โค้ดที่ผมเขียน (ทุก PR)
  patches/                ← diff เต็มของแต่ละ PR
docs/                     ← ข้อมูลที่ใช้ร่วมกันทุก case study
```

**เวลามีงานใหม่** แต่ละฟีเจอร์ใหม่จะได้:

- โฟลเดอร์ `case-studies/NN-ชื่อ/`
- ไฟล์โค้ดใน `code-samples/`
- patch ใน `code-samples/patches/`
- แถวใหม่ในตารางด้านบน
