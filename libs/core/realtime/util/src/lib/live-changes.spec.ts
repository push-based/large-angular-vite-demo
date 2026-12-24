import { TestBed } from '@angular/core/testing';
import { Observable, Subject } from 'rxjs';
import { CHANGE_TOPIC, LiveChange, LiveChanges } from './live-changes';
import { Realtime } from './realtime';

describe(LiveChanges, () => {
  it('says once that several things happened together', async () => {
    const { changes, send } = createChanges();
    const heard = vi.fn<() => void>();
    changes.listen(({ listingId }) => listingId === 'demo:1', heard);

    send({ kind: 'bid', id: 'demo:7', listingId: 'demo:1' });
    send({ kind: 'listing', id: 'demo:1', listingId: 'demo:1' });
    await vi.advanceTimersByTimeAsync(200);
    expect(heard).toHaveBeenCalledTimes(1);

    send({ kind: 'bid', id: 'demo:8', listingId: 'demo:1' });
    await vi.advanceTimersByTimeAsync(200);
    expect(heard).toHaveBeenCalledTimes(2);
  });

  it('leaves out what is about something else, and what is broken', async () => {
    const { changes, send } = createChanges();
    const heard = vi.fn<() => void>();
    changes.listen(({ kind }) => kind === 'bid', heard);

    send({ kind: 'listing', id: 'demo:1' });
    send(null);
    await vi.advanceTimersByTimeAsync(200);

    expect(heard).not.toHaveBeenCalled();
  });

  it('says nothing any more to who left in between', async () => {
    const { changes, send } = createChanges();
    const heard = vi.fn<() => void>();
    const stop = changes.listen(() => true, heard);

    send({ kind: 'bid', id: 'demo:7' });
    stop();
    await vi.advanceTimersByTimeAsync(200);

    expect(heard).not.toHaveBeenCalled();
  });

  it('works without a live connection', () => {
    const changes = TestBed.inject(LiveChanges);

    expect(() =>
      changes.listen(() => true, vi.fn<() => void>())(),
    ).not.toThrow();
  });

  function createChanges() {
    vi.useFakeTimers();
    onTestFinished(() => {
      vi.useRealTimers();
    });
    const sent = new Subject<LiveChange | null>();
    const realtime: Pick<Realtime, 'on'> = {
      on: <Message>(topic: string) => {
        expect(topic).toBe(CHANGE_TOPIC);
        return sent as unknown as Observable<Message>;
      },
    };
    TestBed.configureTestingModule({
      providers: [{ provide: Realtime, useValue: realtime }],
    });
    return {
      changes: TestBed.inject(LiveChanges),
      send: (change: LiveChange | null) => sent.next(change),
    };
  }
});
