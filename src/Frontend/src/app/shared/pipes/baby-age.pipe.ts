import { Pipe, PipeTransform } from '@angular/core';
import { BabyModel } from '../../core/state/baby.store';

export interface CalendarAge {
  years: number;
  months: number;
  days: number;
}

@Pipe({
  name: 'babyAge',
  standalone: true
})
export class BabyAgePipe implements PipeTransform {
  transform(baby: BabyModel | null | undefined, referenceDate: Date = new Date()): string {
    if (!baby?.birthDate) return '';

    const birthUtc = this.parseCalendarDateUtc(baby.birthDate);
    if (birthUtc === null) return '';

    const refUtc = Date.UTC(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate()
    );

    const chronoAge = this.calculateCalendarAge(birthUtc, refUtc);
    const baseText = this.formatAge(chronoAge);

    const gestationalWeeks = baby.gestationalWeeks ?? 40;
    const gestationalDays = baby.gestationalDays ?? 0;

    if (gestationalWeeks > 0 && gestationalWeeks < 37) {
      const prematureDays = Math.max(0, 40 * 7 - (gestationalWeeks * 7 + gestationalDays));
      const correctedBirthUtc = birthUtc + prematureDays * 86400000;
      const correctedAge = this.calculateCalendarAge(correctedBirthUtc, refUtc);
      return `${baseText} (Corrigida: ${this.formatAge(correctedAge)})`;
    }

    return baseText;
  }

  private parseCalendarDateUtc(value: string): number | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]) - 1;
      const day = Number(match[3]);
      return Date.UTC(year, month, day);
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return null;
    return Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate());
  }

  private calculateCalendarAge(startUtc: number, endUtc: number): CalendarAge {
    if (endUtc <= startUtc) {
      return { years: 0, months: 0, days: 0 };
    }

    const startDate = new Date(startUtc);
    const endDate = new Date(endUtc);

    const sy = startDate.getUTCFullYear();
    const sm = startDate.getUTCMonth();
    const sd = startDate.getUTCDate();

    const ey = endDate.getUTCFullYear();
    const em = endDate.getUTCMonth();
    const ed = endDate.getUTCDate();

    let totalMonths = (ey - sy) * 12 + (em - sm);
    if (ed < sd) {
      totalMonths -= 1;
    }
    totalMonths = Math.max(0, totalMonths);

    const anchorYear = sy + Math.floor((sm + totalMonths) / 12);
    const anchorMonth = (sm + totalMonths) % 12;
    const lastDayOfAnchorMonth = new Date(Date.UTC(anchorYear, anchorMonth + 1, 0)).getUTCDate();
    const anchorDay = Math.min(sd, lastDayOfAnchorMonth);

    const anchorUtc = Date.UTC(anchorYear, anchorMonth, anchorDay);
    const days = Math.max(0, Math.round((endUtc - anchorUtc) / 86400000));

    return {
      years: Math.floor(totalMonths / 12),
      months: totalMonths % 12,
      days
    };
  }

  private formatAge(age: CalendarAge): string {
    if (age.years >= 1) {
      return `${age.years}a ${age.months}m ${age.days}d`;
    }
    return `${age.months}m ${age.days}d`;
  }
}
