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
    const first = fareProposalInput(draft, 5000);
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
    expect(fareProposalInput(draft, 5000)).toEqual(first);
});

test('rejects new customers, vendors and multi-stop routes', () => {
    const draft = ready();
    draft.customer.id = null;
    expect(fareProposalInput(draft, 5000)).toEqual({ ok: false, reason: 'passenger' });
    draft.customer.id = 'vendor_1';
    draft.customer.kind = 'vendor';
    expect(fareProposalInput(draft, 5000)).toEqual({ ok: false, reason: 'passenger' });
    draft.customer = ready().customer;
    draft.waypoints.splice(1, 0, { latitude: -20.3, longitude: -42.8, name: 'Stop' });
    expect(fareProposalInput(draft, 5000)).toEqual({ ok: false, reason: 'route' });
});

test('rejects invalid, zero and over-cap fares without rounding away extra digits', () => {
    const draft = ready();
    for (const value of ['', '0', '25,001', '1.234,56', '51,00', '-1']) {
        draft.fareAmount = value;
        expect(fareProposalInput(draft, 5000)).toEqual({ ok: false, reason: 'amount' });
    }
    draft.fareAmount = '25.5';
    expect(fareProposalInput(draft, 5000)).toMatchObject({ ok: true, body: { fare_amount: 2550 } });
});
