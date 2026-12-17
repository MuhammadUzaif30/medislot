// A tiny stand-in for the Stripe API, so payments can be tested without keys or a network.
// It covers only the Checkout Session calls the backend makes. Point STRIPE_API_URL at `url`.
import { once } from 'node:events';
import { createServer } from 'node:http';

export async function startFakeStripe(port = 0) {
  const sessions = new Map();
  const byIdempotencyKey = new Map();

  const reply = (res, status, body) => {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  const refuse = (res, status, code) =>
    reply(res, status, { error: { type: 'invalid_request_error', code, message: code } });

  function pay(id) {
    const session = sessions.get(id);
    Object.assign(session, { status: 'complete', payment_status: 'paid', url: null });
    return session;
  }

  function create(form, key) {
    if (byIdempotencyKey.has(key)) return byIdempotencyKey.get(key);
    const id = `cs_test_fake${sessions.size + 1}`;
    const session = {
      id,
      object: 'checkout.session',
      status: 'open',
      payment_status: 'unpaid',
      url: `${baseUrl}/pay/${id}`,
      currency: form.get('line_items[0][price_data][currency]'),
      amount_total: Number(form.get('line_items[0][price_data][unit_amount]')),
      metadata: { appointmentId: form.get('metadata[appointmentId]') },
      success_url: form.get('success_url').replace('{CHECKOUT_SESSION_ID}', id),
      cancel_url: form.get('cancel_url'),
    };
    sessions.set(id, session);
    byIdempotencyKey.set(key, session);
    return session;
  }

  const server = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;

    // The payment page: opening it offers the two ways back to the website
    const page = /^\/pay\/(\w+)(\/done)?$/.exec(req.url);
    if (page) {
      const session = sessions.get(page[1]);
      if (page[2]) {
        pay(session.id);
        res.writeHead(302, { location: session.success_url }).end();
        return;
      }
      res.writeHead(200, { 'content-type': 'text/html' });
      res.end(`<a id="pay" href="/pay/${session.id}/done">Pay</a>
        <a id="back" href="${session.cancel_url}">Back</a>`);
      return;
    }

    const [, id, action] = /^\/v1\/checkout\/sessions(?:\/(\w+))?(?:\/(\w+))?$/.exec(req.url) ?? [];
    if (req.method === 'POST' && !id) {
      reply(res, 200, create(new URLSearchParams(body), req.headers['idempotency-key']));
      return;
    }
    const session = sessions.get(id);
    if (!session) {
      refuse(res, 404, 'resource_missing');
    } else if (action === 'expire') {
      if (session.status !== 'open') {
        refuse(res, 400, 'session_not_open');
        return;
      }
      Object.assign(session, { status: 'expired', url: null });
      reply(res, 200, session);
    } else {
      reply(res, 200, session);
    }
  }).listen(port, '127.0.0.1');

  await once(server, 'listening');
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  /** A payment method that confirms later: checkout is finished, but no money has arrived. */
  const payLater = (id) => Object.assign(sessions.get(id), { status: 'complete', url: null });

  return { url: baseUrl, sessions, pay, payLater, close: () => server.close() };
}
