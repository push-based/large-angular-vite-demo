import { Pipe, PipeTransform } from '@angular/core';
import { RelativeTimeUnit, relativeTime } from '@marketplace/toolkit/dates';
import { writeOnce } from './write-once';

/**
 * `{{ bid.placedAt | ago }}` says "3 minutes ago", and "now" in the first one.
 * It is worked out at every check, so what loads again by itself stays right.
 */
@Pipe({ name: 'ago', pure: false })
export class AgoPipe implements PipeTransform {
  private readonly write = writeOnce(
    (texts, value: number, unit: RelativeTimeUnit) =>
      new Intl.RelativeTimeFormat(texts.language(), {
        numeric: 'auto',
      }).format(value, unit),
  );

  transform(moment: Date | string | null | undefined): string {
    if (!moment) return '';
    const { value, unit } = relativeTime(new Date(moment), new Date());
    return this.write(unit === 'second' ? 0 : value, unit);
  }
}
