import Stripe from "npm:stripe@14.25.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const FORMSPREE_ENDPOINT = "https://formspree.io/f/mjgnbpve";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeSecretKey) {
      return new Response(
        JSON.stringify({ error: "Stripe is not configured. Add your STRIPE_SECRET_KEY." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2024-06-20",
      httpClient: Stripe.createFetchHttpClient(),
    });

    const { items, email, customer } = await req.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return new Response(
        JSON.stringify({ error: "No items in cart" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const lineItems = items.map((item: {
      name: string;
      price: number;
      quantity: number;
      variant?: string;
    }) => ({
      price_data: {
        currency: "gbp",
        product_data: {
          name: item.name,
          description: item.variant || undefined,
        },
        // price is already in pence
        unit_amount: item.price,
      },
      quantity: item.quantity,
    }));

    // Flat delivery: £19.90 per product line (not per quantity)
    const DELIVERY_PER_LINE = 1990;
    const TAX_PER_ITEM = 1290;

    // Add delivery as a single line item
    lineItems.push({
      price_data: {
        currency: "gbp",
        product_data: { name: "Delivery (Standard)" },
        unit_amount: DELIVERY_PER_LINE,
      },
      quantity: 1,
    });

    // Add tax (£12.90 per item unit)
    const totalUnits = items.reduce((s: number, i: { quantity: number }) => s + i.quantity, 0);
    lineItems.push({
      price_data: {
        currency: "gbp",
        product_data: { name: "VAT (Tax)" },
        unit_amount: TAX_PER_ITEM,
      },
      quantity: totalUnits,
    });

    const origin = req.headers.get("origin") || "http://localhost:5173";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: `${origin}/#/checkout?status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/#/checkout?status=cancelled`,
      customer_email: email || undefined,
      billing_address_collection: "required",
      shipping_address_collection: {
        allowed_countries: ["GB", "US", "AU", "CA", "IE", "DE", "FR", "ES", "IT", "NL", "BE", "AT", "CZ", "DK", "FI", "NO", "PL", "PT", "SE", "CH"],
      },
      metadata: {
        customer_name: customer?.name || "",
        customer_phone: customer?.phone || "",
      },
    });

    // Send notification email via Formspree
    try {
      const formData = new FormData();
      formData.append("_subject", `New Order — ${session.id}`);
      formData.append("email", email || "N/A");
      formData.append("customer_name", customer?.name || "N/A");
      formData.append("customer_phone", customer?.phone || "N/A");
      formData.append("stripe_session_id", session.id);
      formData.append("order_total", (session.amount_total ?? 0).toString());
      formData.append("items", JSON.stringify(items));
      formData.append("message", `New order placed. Stripe Session: ${session.id}. Items: ${items.length}. Total: £${((session.amount_total ?? 0) / 100).toFixed(2)}`);

      await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      });
    } catch {
      // Formspree failure shouldn't block checkout
    }

    return new Response(
      JSON.stringify({ url: session.url, sessionId: session.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
