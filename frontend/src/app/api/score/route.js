// app/api/score/route.js
export async function POST(req) {
  const payload = await req.json();
  const upstream =
    "http://cognitive-load-balancer-alb-1970256280.ap-southeast-2.elb.amazonaws.com/score";

  try {
    const res = await fetch(upstream, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function GET() {
  return new Response(
    JSON.stringify({ detail: "Method Not Allowed", hint: "Use POST" }),
    {
      status: 405,
      headers: { "Content-Type": "application/json" },
    }
  );
}
