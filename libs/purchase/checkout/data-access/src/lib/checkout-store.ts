import {
  ResourceRef,
  Service,
  Signal,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  ApiClient,
  ListRequest,
  Page,
  reloadOn,
} from '@marketplace/core/api/util';
import { MarketStore } from '@marketplace/core/configuration/util';
import { Notifications } from '@marketplace/core/notifications/util';
import { NextStep } from '@marketplace/core/processes/util';
import {
  AddressLoader,
  AddressRepository,
} from '@marketplace/entities/address/data-access';
import { Address } from '@marketplace/entities/address/model';
import { ListingLoader } from '@marketplace/entities/listing/data-access';
import { Listing } from '@marketplace/entities/listing/model';
import { OfferLoader } from '@marketplace/entities/offer/data-access';
import { Offer, amountOnTheTable } from '@marketplace/entities/offer/model';
import {
  OrderLoader,
  OrderRepository,
} from '@marketplace/entities/order/data-access';
import {
  Order,
  OrderDraft,
  OrderStatus,
  nextOrderStatuses,
} from '@marketplace/entities/order/model';
import { PaymentsStore } from '@marketplace/purchase/payments/data-access';

/** What can be done here. Others may do more elsewhere. */
const STEPS: readonly NextStep<OrderStatus>[] = [
  { value: 'paid', label: 'Mark as paid' },
  { value: 'cancelled', label: 'Cancel', isFinal: true },
];

/** What became of a form somebody sent. */
export interface SentForm {
  readonly id: string;
  readonly kind: string;
  readonly about?: string;
  readonly answers: Readonly<Record<string, unknown>>;
  readonly status: string;
  readonly sentAt: string;
}

/** From a full bag to a paid order. */
@Service()
export class CheckoutStore {
  private readonly ordersLoader = inject(OrderLoader);
  private readonly addressesLoader = inject(AddressLoader);
  private readonly listingsLoader = inject(ListingLoader);
  private readonly offersLoader = inject(OfferLoader);
  private readonly addressRepository = inject(AddressRepository);
  private readonly repository = inject(OrderRepository);
  private readonly notifications = inject(Notifications);
  private readonly api = inject(ApiClient);
  private readonly market = inject(MarketStore);
  private readonly paymentsStore = inject(PaymentsStore);
  private readonly version = signal(0);

  /** Orders, a page at a time. Loads again when something changed here, and nothing while there is no request. */
  list(
    request: () => ListRequest | undefined = () => ({}),
  ): ResourceRef<Page<Order> | undefined> {
    const found = this.ordersLoader.list(() => {
      const asked = request();
      return asked && { side: 'buying', ...asked };
    });
    return reloadOn(found, this.version);
  }

  one(id: () => string | undefined): ResourceRef<Order | undefined> {
    return this.ordersLoader.one(id);
  }

  /** How many there are, such as `count({ status: 'placed' })`. */
  count(
    filters: Readonly<Record<string, string>> = {},
  ): Signal<number | undefined> {
    const page = this.list(() => ({ filters, pageSize: 1 }));
    return computed(() => (page.hasValue() ? page.value()?.total : undefined));
  }

  /** What can be done with this one now. */
  steps(order: Order): readonly NextStep<OrderStatus>[] {
    const next = nextOrderStatuses(order);
    return STEPS.filter(({ value }) => next.includes(value));
  }

  async move(order: Order, status: OrderStatus): Promise<Order> {
    const moved = await this.repository.change(order.id, { status });
    this.refresh();
    return moved;
  }

  async place(draft: OrderDraft): Promise<Order> {
    const order = await this.repository.create(draft);
    this.refresh();
    return order;
  }

  async change(id: string, changes: Partial<OrderDraft>): Promise<Order> {
    const order = await this.repository.change(id, changes);
    this.refresh();
    return order;
  }

  /** Lists that are open load again, also where this one leaves traces. */
  refresh(): void {
    this.version.update((version) => version + 1);
    this.paymentsStore.refresh();
  }

  /** Two people agreed on it, and now somebody pays. */
  offer(id: () => string | undefined): ResourceRef<Offer | undefined> {
    return this.offersLoader.one(id);
  }

  /** Orders it for what both agreed on. The backend knows then that the offer is paid. */
  async payOffer(offer: Offer): Promise<Order> {
    const { items } = await this.addressRepository.list({ pageSize: 1 });
    return this.place({
      buyerId: offer.buyerId,
      sellerId: offer.sellerId,
      lines: [
        {
          listingId: offer.listingId,
          listingName: offer.listingName,
          quantity: 1,
          price: amountOnTheTable(offer),
        },
      ],
      addressId: items[0]?.id ?? '',
      deliveryMode: 'parcel',
    });
  }

  addresses(
    request: () => ListRequest | undefined = () => ({}),
  ): ResourceRef<Page<Address> | undefined> {
    return this.addressesLoader.list(request);
  }

  address(id: () => string | undefined): ResourceRef<Address | undefined> {
    return this.addressesLoader.one(id);
  }

  listings(
    request: () => ListRequest | undefined = () => ({}),
  ): ResourceRef<Page<Listing> | undefined> {
    return this.listingsLoader.list(request);
  }

  listing(id: () => string | undefined): ResourceRef<Listing | undefined> {
    return this.listingsLoader.one(id);
  }

  /**
   * Sends what somebody filled in.
   *
   * @param what the form, such as `checkout`
   * @param about the id of what it is about, if anything
   */
  async send(
    what: string,
    answers: Readonly<Record<string, unknown>>,
    about?: string,
  ): Promise<SentForm> {
    const sent = await this.api.post<SentForm>(
      `markets/${this.market.configuration().market}/requests`,
      {
        kind: `purchase/checkout/${what}`,
        about,
        answers,
      },
    );
    this.notifications.push({
      topic: 'order.placed',
      text: 'Your order is in. Thank you!',
      tone: 'success',
    });
    this.refresh();
    return sent;
  }
}
