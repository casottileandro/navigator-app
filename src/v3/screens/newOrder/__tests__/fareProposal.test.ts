import { emptyDraft, fareProposalInput } from '../model';

const ready = () => {
    const draft = emptyDraft();
    draft.customer = { id: 'contact_1', kind: 'contact', name: 'Maria', phone: '', email: '' };
    draft.waypoints = [
        { latitude: -20.4, longitude: -42.9, name: 'Oratórios' },
        { latitude: -20.4, longitude: -42.8, name: 'Ponte Nova' },
    ];
    draft.fareAmount = '25,00';
    return draft;
};

test('sends BRL cents with a stable idempotency key and the registered passenger', () => {
    const draft = ready();
    const first = fareProposalInput(draft);
    expect(first).toEqual({
        ok: true,
        key: `driver-fare-${draft.id}`,
        body: {
            customer_id: 'contact_1',
            fare_amount: 2500,
            pickup: { latitude: -20.4, longitude: -42.9, label: 'Oratórios' },
            dropoff: { latitude: -20.4, longitude: -42.8, label: 'Ponte Nova' },
        },
    });
    expect(fareProposalInput(draft)).toEqual(first);
});

test('rejects new customers, vendors and multi-stop routes', () => {
    const draft = ready();
    draft.customer.id = null;
    expect(fareProposalInput(draft)).toEqual({ ok: false, reason: 'passenger' });
    draft.customer.id = 'vendor_1';
    draft.customer.kind = 'vendor';
    expect(fareProposalInput(draft)).toEqual({ ok: false, reason: 'passenger' });
    draft.customer = ready().customer;
    draft.waypoints.splice(1, 0, { latitude: -20.3, longitude: -42.8, name: 'Stop' });
    expect(fareProposalInput(draft)).toEqual({ ok: false, reason: 'route' });
});

test('rejects invalid and zero fares without rounding away extra digits', () => {
    const draft = ready();
    for (const value of ['', '0', '25,001', '1.234,56', '-1']) {
        draft.fareAmount = value;
        expect(fareProposalInput(draft)).toEqual({ ok: false, reason: 'amount' });
    }
    draft.fareAmount = '1000000,00';
    expect(fareProposalInput(draft)).toMatchObject({ ok: true, body: { fare_amount: 100000000 } });
    draft.fareAmount = '25.5';
    expect(fareProposalInput(draft)).toMatchObject({ ok: true, body: { fare_amount: 2550 } });
});
