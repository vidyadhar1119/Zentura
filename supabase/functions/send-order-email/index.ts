import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { to, userName, orderId, items, total } = await req.json();

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not set in secrets");
    }

    // 1. Fixed: Changed .json('') to .join('')
    const itemList = items.map((item: any) =>
      `<tr>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.emoji} ${item.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align:center;">×${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align:right;">₹${(item.price * item.quantity).toLocaleString('en-IN')}</td>
      </tr>`
    ).join('');

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff;">
        <div style="background: #2874f0; padding: 24px 32px;">
          <h1 style="color: white; margin: 0; font-size: 1.5rem;">
            Shop<span style="color: #ffe500;">Vibe</span>
          </h1>
        </div>
        <div style="padding: 32px;">
          <h2 style="color: #212121; margin-bottom: 8px;">Order Confirmed! ✅</h2>
          <p style="color: #717171;">Hi ${userName}, your order has been placed successfully.</p>
          <div style="background: #f9f9f9; border-radius: 8px; padding: 16px; margin: 20px 0;">
            <p style="margin: 0; font-size: 0.85rem; color: #717171;">ORDER ID</p>
              <p style="margin: 4px 0 0; font-weight: 700; color: #212121;">#${orderId.slice(0,8).toUpperCase()}</p>
          </div>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <thead>
              <tr style="background: #f0f0f0;">
                <th style="padding: 10px 8px; text-align: left; font-size: 0.8rem; color: #717171;">ITEM</th>
                <th style="padding: 10px 8px; text-align: center; font-size: 0.8rem; color: #717171;">QTY</th>
                <th style="padding: 10px 8px; text-align: right; font-size: 0.8rem; color: #717171;">PRICE</th>
              </tr>
            </thead>
            <tbody>${itemList}</tbody> <!-- 2. Fixed: Changed itemsList to itemList -->
            <tfoot>
              <tr>
                <td colspan="2" style="padding: 12px 8px; font-weight: 700; font-size: 1rem;">Total Paid</td>
                <td style="padding: 12px 8px; font-weight: 800; font-size: 1rem; text-align: right; color: #2874f0;">₹${total.toLocaleString('en-IN')}</td>
              </tr>
            </tfoot>
          </table>
          <p style="color: #717171; font-size: 0.9rem;">Expected delivery: <strong>3-5 business days</strong></p>
          <p style="color: #717171; font-size: 0.85rem; margin-top: 24px; padding-top: 16px; border-top: 1px solid #eee;">
            Thank you for shopping with ShopVibe!
          </p>
        </div>
      </div>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "ShopVibe <onboarding@resend.dev>",
        to: [to],
        subject: "✅ Your ShopVibe order is confirmed!",
        html: emailHtml,
      }),
    });

    const data = await res.json();

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Email function error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }   
}); 