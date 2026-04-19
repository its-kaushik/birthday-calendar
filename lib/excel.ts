import ExcelJS from "exceljs";
import type { Employee } from "./types";

export interface RejectionDetail {
  row: number;
  reason: string;
}

export interface ParseResult {
  accepted: Employee[];
  rejected: RejectionDetail[];
}

export async function parseWorkbook(
  buffer: ArrayBuffer,
): Promise<ParseResult> {
  const wb = new ExcelJS.Workbook();
  // ExcelJS declares `interface Buffer extends ArrayBuffer {}` globally —
  // which means a plain ArrayBuffer is assignable here, but Node's Buffer
  // (whose shape doesn't match) is not. Pass the ArrayBuffer as-is.
  await wb.xlsx.load(buffer);
  const ws = wb.worksheets[0];
  if (!ws) return { accepted: [], rejected: [] };

  const accepted: Employee[] = [];
  const rejected: RejectionDetail[] = [];
  const idIndex = new Map<string, number>();

  ws.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    const idCell = row.getCell(1).value;
    const nameCell = row.getCell(2).value;
    const emailCell = row.getCell(3).value;
    const birthdayCell = row.getCell(4).value;

    if (
      isEmpty(idCell) &&
      isEmpty(nameCell) &&
      isEmpty(emailCell) &&
      isEmpty(birthdayCell)
    ) {
      return;
    }

    const employeeId = cellToString(idCell);
    const name = cellToString(nameCell);
    const email = cellToString(emailCell);

    if (!employeeId) {
      rejected.push({ row: rowNumber, reason: "Employee ID is empty" });
      return;
    }
    if (!name) {
      rejected.push({ row: rowNumber, reason: "Name is empty" });
      return;
    }
    if (!email) {
      rejected.push({ row: rowNumber, reason: "Email is empty" });
      return;
    }
    if (!isLikelyEmail(email)) {
      rejected.push({
        row: rowNumber,
        reason: `Email '${email}' is not a valid email address`,
      });
      return;
    }

    const date = parseBirthday(birthdayCell);
    if (!date.ok) {
      rejected.push({ row: rowNumber, reason: date.reason });
      return;
    }

    const employee: Employee = {
      employeeId,
      name,
      email,
      birthMonth: date.month,
      birthDay: date.day,
      birthYear: date.year,
    };

    const previousIndex = idIndex.get(employeeId);
    if (previousIndex !== undefined) {
      accepted[previousIndex] = employee;
    } else {
      idIndex.set(employeeId, accepted.length);
      accepted.push(employee);
    }
  });

  return { accepted, rejected };
}

function isEmpty(cell: ExcelJS.CellValue): boolean {
  if (cell == null) return true;
  if (typeof cell === "string") return cell.trim() === "";
  return false;
}

function cellToString(cell: ExcelJS.CellValue): string {
  if (cell == null) return "";
  if (typeof cell === "string") return cell.trim();
  if (typeof cell === "number" || typeof cell === "boolean")
    return String(cell).trim();
  if (cell instanceof Date) return cell.toISOString();
  if (typeof cell === "object" && "text" in cell && typeof cell.text === "string") {
    return cell.text.trim();
  }
  if (
    typeof cell === "object" &&
    "richText" in cell &&
    Array.isArray((cell as { richText: { text: string }[] }).richText)
  ) {
    return (cell as { richText: { text: string }[] }).richText
      .map((r) => r.text)
      .join("")
      .trim();
  }
  if (
    typeof cell === "object" &&
    "result" in cell &&
    (cell as { result?: unknown }).result != null
  ) {
    return cellToString((cell as { result: ExcelJS.CellValue }).result);
  }
  return "";
}

function isLikelyEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

type BirthdayParse =
  | { ok: true; month: number; day: number; year: number }
  | { ok: false; reason: string };

function parseBirthday(cell: ExcelJS.CellValue): BirthdayParse {
  if (cell instanceof Date) {
    if (Number.isNaN(cell.getTime())) {
      return { ok: false, reason: "Birthday is an invalid date" };
    }
    return {
      ok: true,
      month: cell.getUTCMonth() + 1,
      day: cell.getUTCDate(),
      year: cell.getUTCFullYear(),
    };
  }

  const raw = cell == null ? "" : String(cell).trim();
  if (!raw) return { ok: false, reason: "Birthday is empty" };

  const match = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) {
    return {
      ok: false,
      reason: `Birthday '${raw}' must be in MM/DD/YYYY format`,
    };
  }
  const month = Number(match[1]);
  const day = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12) {
    return { ok: false, reason: `Birthday '${raw}' has an invalid month` };
  }
  const maxDay = new Date(year, month, 0).getDate();
  if (day < 1 || day > maxDay) {
    return {
      ok: false,
      reason: `Birthday '${raw}' has an invalid day for that month`,
    };
  }
  return { ok: true, month, day, year };
}
