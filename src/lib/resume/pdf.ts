import {
  PDFArray,
  PDFDocument,
  PDFName,
  PDFString,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import type { ResumeConfig } from "@/lib/validation/schemas";

const PAGE_WIDTH = 612; // US Letter width in pt
const PAGE_HEIGHT = 792; // US Letter height in pt
const MARGIN_X = 40;
const MARGIN_TOP = 34;
const MARGIN_BOTTOM = 32;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

const BLACK = rgb(0.067, 0.067, 0.067);
const LINK_BLUE = rgb(0.114, 0.306, 0.847);

/**
 * Standard Type1 PDF fonts use WinAnsi encoding. Normalize common Unicode
 * punctuation and strip unsupported codepoints so pdf-lib never throws.
 */
function sanitizeWinAnsi(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2013/g, "-")
    .replace(/\u2014/g, " - ")
    .replace(/\u2022|\u25CF/g, "-")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "");
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const clean = sanitizeWinAnsi(text).trim();
  if (!clean) return [];

  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function addUriAnnotation(
  doc: PDFDocument,
  page: PDFPage,
  x: number,
  y: number,
  width: number,
  height: number,
  uri: string
) {
  const linkAnnot = doc.context.obj({
    Type: "Annot",
    Subtype: "Link",
    Rect: [x, y - 2, x + width, y + height + 1],
    Border: [0, 0, 0],
    A: {
      Type: "Action",
      S: "URI",
      URI: PDFString.of(uri),
    },
  });
  const linkRef = doc.context.register(linkAnnot);
  const existing = page.node.lookupMaybe(PDFName.of("Annots"), PDFArray);
  if (existing) {
    existing.push(linkRef);
  } else {
    page.node.set(PDFName.of("Annots"), doc.context.obj([linkRef]));
  }
}

export async function generateResumePdfBytes(
  resume: ResumeConfig
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`${sanitizeWinAnsi(resume.fullName)} - Resume`);
  doc.setAuthor(sanitizeWinAnsi(resume.fullName));

  const regular = await doc.embedFont(StandardFonts.TimesRoman);
  const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const italic = await doc.embedFont(StandardFonts.TimesRomanItalic);
  const boldItalic = await doc.embedFont(StandardFonts.TimesRomanBoldItalic);

  const isCompact = resume.density === "compact";
  const bodySize = isCompact ? 9.5 : 10.5;
  const lineHeight = isCompact ? 12.2 : 13.8;
  const sectionHeaderSize = isCompact ? 9.8 : 10.5;
  const sectionGap = isCompact ? 8 : 11;

  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN_TOP;

  function ensureSpace(needed: number) {
    if (y - needed < MARGIN_BOTTOM) {
      page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = PAGE_HEIGHT - MARGIN_TOP;
    }
  }

  function drawSectionHeading(title: string) {
    y -= sectionGap;
    ensureSpace(lineHeight + 8);
    const label = sanitizeWinAnsi(title).toUpperCase();
    page.drawText(label, {
      x: MARGIN_X,
      y,
      size: sectionHeaderSize,
      font: bold,
      color: BLACK,
    });
    y -= 3;
    page.drawLine({
      start: { x: MARGIN_X, y },
      end: { x: PAGE_WIDTH - MARGIN_X, y },
      thickness: 0.75,
      color: BLACK,
    });
    y -= lineHeight;
  }

  function drawBullet(
    text: string,
    options: { prefixBold?: string; indent?: number } = {}
  ) {
    const indent = options.indent ?? 10;
    const bulletX = MARGIN_X + 4;
    const textX = MARGIN_X + indent + 4;
    const maxW = CONTENT_WIDTH - indent - 4;

    const fullText = options.prefixBold ? `${options.prefixBold} ${text}` : text;
    const lines = wrapText(fullText, regular, bodySize, maxW);
    if (lines.length === 0) return;

    ensureSpace(lines.length * lineHeight);
    page.drawText("-", {
      x: bulletX,
      y,
      size: bodySize,
      font: bold,
      color: BLACK,
    });

    const prefixClean = options.prefixBold ? sanitizeWinAnsi(options.prefixBold) : "";

    lines.forEach((line, idx) => {
      if (idx === 0 && prefixClean && line.startsWith(prefixClean)) {
        page.drawText(prefixClean, {
          x: textX,
          y,
          size: bodySize,
          font: bold,
          color: BLACK,
        });
        const rest = line.slice(prefixClean.length);
        if (rest) {
          const prefixW = bold.widthOfTextAtSize(prefixClean, bodySize);
          page.drawText(rest, {
            x: textX + prefixW,
            y,
            size: bodySize,
            font: regular,
            color: BLACK,
          });
        }
      } else {
        page.drawText(line, {
          x: textX,
          y,
          size: bodySize,
          font: regular,
          color: BLACK,
        });
      }
      y -= lineHeight;
    });
  }

  // --- Header ---
  const nameText = sanitizeWinAnsi(resume.fullName);
  const nameSize = 18;
  const nameW = bold.widthOfTextAtSize(nameText, nameSize);
  page.drawText(nameText, {
    x: (PAGE_WIDTH - nameW) / 2,
    y,
    size: nameSize,
    font: bold,
    color: BLACK,
  });
  y -= 14;

  const contactSize = 9.5;
  if (resume.location) {
    const loc = sanitizeWinAnsi(resume.location);
    const locW = regular.widthOfTextAtSize(loc, contactSize);
    page.drawText(loc, {
      x: (PAGE_WIDTH - locW) / 2,
      y,
      size: contactSize,
      font: regular,
      color: BLACK,
    });
    y -= 12.5;
  }

  // Phone | Email line (with clickable mailto)
  const phoneText = sanitizeWinAnsi(resume.phone);
  const emailText = sanitizeWinAnsi(resume.email);
  const sep = phoneText && emailText ? "  |  " : "";
  const phoneW = phoneText ? regular.widthOfTextAtSize(phoneText, contactSize) : 0;
  const sepW = sep ? regular.widthOfTextAtSize(sep, contactSize) : 0;
  const emailW = emailText ? regular.widthOfTextAtSize(emailText, contactSize) : 0;
  const line1W = phoneW + sepW + emailW;

  if (line1W > 0) {
    let cx = (PAGE_WIDTH - line1W) / 2;
    if (phoneText) {
      page.drawText(phoneText, {
        x: cx,
        y,
        size: contactSize,
        font: regular,
        color: BLACK,
      });
      cx += phoneW;
    }
    if (sep) {
      page.drawText(sep, {
        x: cx,
        y,
        size: contactSize,
        font: regular,
        color: BLACK,
      });
      cx += sepW;
    }
    if (emailText) {
      page.drawText(emailText, {
        x: cx,
        y,
        size: contactSize,
        font: regular,
        color: LINK_BLUE,
      });
      page.drawLine({
        start: { x: cx, y: y - 1.5 },
        end: { x: cx + emailW, y: y - 1.5 },
        thickness: 0.5,
        color: LINK_BLUE,
      });
      addUriAnnotation(doc, page, cx, y, emailW, contactSize, `mailto:${emailText}`);
    }
    y -= 12.5;
  }

  // Links line (clickable URLs)
  if (resume.links.length > 0) {
    interface LinkSegment {
      prefix: string;
      value: string;
      url: string;
      prefixW: number;
      valueW: number;
    }
    const linkGap = "   |   ";
    const gapW = regular.widthOfTextAtSize(linkGap, contactSize);
    const segments: LinkSegment[] = resume.links.map((l) => {
      const prefix = `${sanitizeWinAnsi(l.label)}: `;
      const value = sanitizeWinAnsi(l.value);
      return {
        prefix,
        value,
        url: l.url,
        prefixW: regular.widthOfTextAtSize(prefix, contactSize),
        valueW: regular.widthOfTextAtSize(value, contactSize),
      };
    });
    const totalLinksW =
      segments.reduce((acc, s) => acc + s.prefixW + s.valueW, 0) +
      Math.max(0, segments.length - 1) * gapW;

    let lx = (PAGE_WIDTH - totalLinksW) / 2;
    segments.forEach((seg, idx) => {
      if (idx > 0) {
        page.drawText(linkGap, {
          x: lx,
          y,
          size: contactSize,
          font: regular,
          color: BLACK,
        });
        lx += gapW;
      }
      page.drawText(seg.prefix, {
        x: lx,
        y,
        size: contactSize,
        font: regular,
        color: BLACK,
      });
      lx += seg.prefixW;
      page.drawText(seg.value, {
        x: lx,
        y,
        size: contactSize,
        font: regular,
        color: seg.url ? LINK_BLUE : BLACK,
      });
      if (seg.url) {
        page.drawLine({
          start: { x: lx, y: y - 1.5 },
          end: { x: lx + seg.valueW, y: y - 1.5 },
          thickness: 0.5,
          color: LINK_BLUE,
        });
        addUriAnnotation(doc, page, lx, y, seg.valueW, contactSize, seg.url);
      }
      lx += seg.valueW;
    });
    y -= 6;
  }

  // --- Professional Summary ---
  if (resume.summary) {
    drawSectionHeading("PROFESSIONAL SUMMARY");
    const summaryLines = wrapText(resume.summary, regular, bodySize, CONTENT_WIDTH);
    for (const line of summaryLines) {
      ensureSpace(lineHeight);
      page.drawText(line, {
        x: MARGIN_X,
        y,
        size: bodySize,
        font: regular,
        color: BLACK,
      });
      y -= lineHeight;
    }
  }

  // --- Education ---
  const visibleEdu = resume.education.filter((e) => e.visible);
  if (visibleEdu.length > 0) {
    drawSectionHeading("EDUCATION");
    for (const edu of visibleEdu) {
      ensureSpace(lineHeight * 2 + 4);
      page.drawText(sanitizeWinAnsi(edu.institution).toUpperCase(), {
        x: MARGIN_X,
        y,
        size: bodySize,
        font: bold,
        color: BLACK,
      });
      if (edu.location) {
        const loc = sanitizeWinAnsi(edu.location);
        const locW = bold.widthOfTextAtSize(loc, bodySize);
        page.drawText(loc, {
          x: PAGE_WIDTH - MARGIN_X - locW,
          y,
          size: bodySize,
          font: bold,
          color: BLACK,
        });
      }
      y -= lineHeight;

      page.drawText(sanitizeWinAnsi(edu.degree), {
        x: MARGIN_X,
        y,
        size: bodySize,
        font: bold,
        color: BLACK,
      });
      if (edu.graduation) {
        const grad = sanitizeWinAnsi(edu.graduation);
        const gradW = italic.widthOfTextAtSize(grad, bodySize);
        page.drawText(grad, {
          x: PAGE_WIDTH - MARGIN_X - gradW,
          y,
          size: bodySize,
          font: italic,
          color: BLACK,
        });
      }
      y -= lineHeight;
    }
  }

  // --- Professional Experience ---
  const visibleExp = resume.experience.filter((e) => e.visible);
  if (visibleExp.length > 0) {
    drawSectionHeading("PROFESSIONAL EXPERIENCE");
    visibleExp.forEach((exp, idx) => {
      if (idx > 0) y -= isCompact ? 3 : 5;
      ensureSpace(lineHeight * 3);

      const companyText = sanitizeWinAnsi(exp.company);
      page.drawText(companyText, {
        x: MARGIN_X,
        y,
        size: bodySize,
        font: bold,
        color: BLACK,
      });
      if (exp.subtitle) {
        const companyW = bold.widthOfTextAtSize(companyText, bodySize);
        page.drawText(` - ${sanitizeWinAnsi(exp.subtitle)}`, {
          x: MARGIN_X + companyW,
          y,
          size: bodySize,
          font: boldItalic,
          color: BLACK,
        });
      }
      if (exp.location) {
        const loc = sanitizeWinAnsi(exp.location);
        const locW = bold.widthOfTextAtSize(loc, bodySize);
        page.drawText(loc, {
          x: PAGE_WIDTH - MARGIN_X - locW,
          y,
          size: bodySize,
          font: bold,
          color: BLACK,
        });
      }
      y -= lineHeight;

      page.drawText(sanitizeWinAnsi(exp.role), {
        x: MARGIN_X,
        y,
        size: bodySize,
        font: bold,
        color: BLACK,
      });
      const dateStr = sanitizeWinAnsi(exp.dateRange);
      const dateW = bold.widthOfTextAtSize(dateStr, bodySize);
      page.drawText(dateStr, {
        x: PAGE_WIDTH - MARGIN_X - dateW,
        y,
        size: bodySize,
        font: bold,
        color: BLACK,
      });
      y -= lineHeight;

      for (const bullet of exp.bullets) {
        drawBullet(bullet);
      }
    });
  }

  // --- Courses & Certifications ---
  const visibleCourses = resume.courses.filter((c) => c.visible);
  if (resume.showCourses && visibleCourses.length > 0) {
    drawSectionHeading("COURSES & CERTIFICATIONS");
    for (const course of visibleCourses) {
      const rest = `- ${course.provider}${course.year ? ` (${course.year})` : ""}`;
      drawBullet(rest, { prefixBold: course.title });
    }
  }

  // --- Leadership & Engagement ---
  const visibleLead = resume.leadership.filter((l) => l.visible);
  if (visibleLead.length > 0) {
    drawSectionHeading("LEADERSHIP & ENGAGEMENT");
    for (const item of visibleLead) {
      drawBullet(item.description, { prefixBold: `${item.title}:` });
    }
  }

  // --- Additional Information ---
  if (resume.languages || resume.technicalSkills || resume.keyCompetencies) {
    drawSectionHeading("ADDITIONAL INFORMATION");
    if (resume.languages) {
      drawBullet(resume.languages, { prefixBold: "Languages:" });
    }
    if (resume.technicalSkills) {
      drawBullet(resume.technicalSkills, { prefixBold: "Technical Skills:" });
    }
    if (resume.keyCompetencies) {
      drawBullet(resume.keyCompetencies, { prefixBold: "Key Competencies:" });
    }
  }

  return doc.save();
}

export async function downloadResumePdf(resume: ResumeConfig): Promise<void> {
  const bytes = await generateResumePdfBytes(resume);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const safeName = resume.fullName
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  link.href = url;
  link.download = `${safeName || "Resume"}_Resume.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
