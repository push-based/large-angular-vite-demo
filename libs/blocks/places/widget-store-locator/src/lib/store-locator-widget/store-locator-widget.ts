import { Component, computed, inject, signal } from '@angular/core';
import { PlacesStore } from '@marketplace/blocks/places/data-access';
import { ErrorMessage } from '@marketplace/core/errors/ui';
import { TextPipe } from '@marketplace/core/localization/ui';
import { Texts } from '@marketplace/core/localization/util';
import { Maps, OwnPosition } from '@marketplace/core/maps/data-access';
import { injectWidget } from '@marketplace/core/widgets/util';
import { EmptyState } from '@marketplace/design-system/empty-state';
import { LoadingState } from '@marketplace/design-system/skeleton';
import { Coordinates, distanceBetween } from '@marketplace/toolkit/geometry';
import {
  formatQuantity,
  toReadable,
  unitSystemOf,
} from '@marketplace/toolkit/units';
import { NearbyStore } from '../nearby-store';
import {
  StoreLocatorOptions,
  readStoreLocatorOptions,
} from '../store-locator-options';
import { StoreLocatorView } from '../store-locator-view/store-locator-view';

/**
 * All stores in a list and on a map, the closest first once somebody says
 * where they are.
 */
@Component({
  selector: 'blocks-store-locator-widget',
  imports: [EmptyState, ErrorMessage, LoadingState, StoreLocatorView, TextPipe],
  template: `@if (stores.hasValue()) {
      @if (!stores.value().items.length) {
        <ds-empty-state
          [heading]="'There are no stores yet' | text"
          [level]="3"
        />
      } @else {
        <blocks-store-locator-view
          [options]="options"
          [stores]="nearby()"
          [services]="services()"
          [service]="service()"
          [from]="from()"
          [notFound]="notFound()"
          [isRefused]="position.state() === 'refused'"
          (looked)="look($event)"
          (lookedHere)="lookHere()"
          (serviceChosen)="service.set($event)"
        />
      }
    } @else if (stores.error()) {
      <core-error-message
        message="We couldn’t load the stores"
        (retry)="stores.reload()"
      />
    } @else {
      <ds-loading-state like="list" [label]="'Loading' | text" />
    }`,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
  `,
  host: {
    '[hidden]': `options.whenEmpty === 'hide' && ((stores.hasValue() && !stores.value().items.length))`,
  },
})
export class StoreLocatorWidget {
  private readonly widget = injectWidget<StoreLocatorOptions>();
  private readonly store = inject(PlacesStore);
  private readonly maps = inject(Maps);
  protected readonly position = inject(OwnPosition);
  private readonly texts = inject(Texts);
  protected readonly options = readStoreLocatorOptions(this.widget.options);
  protected readonly stores = this.store.stores(() => ({
    filters: { status: 'open' },
    sort: 'name',
    pageSize: 100,
  }));
  protected readonly from = signal<
    { name: string; coordinates: Coordinates } | undefined
  >(undefined);
  protected readonly notFound = signal('');
  protected readonly service = signal('');
  private readonly units = unitSystemOf(
    new Intl.Locale(this.texts.language()).region ?? '',
  );

  private readonly all = computed(() =>
    this.stores.hasValue() ? (this.stores.value()?.items ?? []) : [],
  );
  protected readonly services = computed(() =>
    [...new Set(this.all().flatMap(({ services }) => services))].sort(),
  );
  protected readonly nearby = computed((): readonly NearbyStore[] => {
    const from = this.from();
    const service = this.service();
    const fitting = this.all().filter(
      ({ services }) => !service || services.includes(service),
    );
    if (!from) return fitting.map((store) => ({ store }));
    return fitting
      .map((store) => ({
        store,
        meters: distanceBetween(from.coordinates, store.coordinates),
      }))
      .sort((one, other) => one.meters - other.meters)
      .map(({ store, meters }) => ({ store, distance: this.distance(meters) }));
  });

  protected async look(words: string): Promise<void> {
    if (!words.trim()) return this.forget();
    const [place] = await this.maps.find(words.trim()).catch(() => []);
    if (place)
      this.from.set({ name: place.label, coordinates: place.coordinates });
    this.notFound.set(place ? '' : words.trim());
  }

  protected async lookHere(): Promise<void> {
    const coordinates = await this.position.ask();
    if (coordinates) this.from.set({ name: '', coordinates });
    this.notFound.set('');
  }

  private forget(): void {
    this.from.set(undefined);
    this.notFound.set('');
  }

  private distance(meters: number): string {
    const { value, unit } = toReadable(
      { value: meters, unit: 'm' },
      this.units,
    );
    return formatQuantity(
      {
        value: value < 10 ? Math.round(value * 10) / 10 : Math.round(value),
        unit,
      },
      this.texts.language(),
    );
  }
}
