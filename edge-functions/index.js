// 根路径 `/` 的处理器，逻辑与 [[default]].js 相同（见该文件说明）。

const ORIGIN = "https://wb0ouyvxwjs.q38lkywlws.workers.dev";

function buildHeaders(request, env) {
  const headers = new Headers(request.headers);
  const eo = request.eo || {};
  const geo = eo.geo || {};
  const ip =
    eo.clientIp ||
    request.headers.get("eo-client-ip") ||
    request.headers.get("x-real-ip") ||
    "";

  for (const name of [
    "x-proxy-key",
    "x-proxy-client-ip",
    "x-real-ip",
    "x-geo-country",
    "x-geo-region",
    "x-geo-city",
    "x-geo-lat",
    "x-geo-lon",
    "x-geo-asn",
    "x-geo-as-org",
  ]) {
    headers.delete(name);
  }
  headers.delete("host");
  headers.delete("content-length");
  headers.delete("accept-encoding");

  // 注意：Cloudflare 会用自己的值覆盖 X-Real-IP，所以用自定义头传递真实客户端 IP
  if (ip) headers.set("X-Proxy-Client-IP", ip);
  if (env && env.PROXY_KEY) headers.set("X-Proxy-Key", String(env.PROXY_KEY));

  const setIf = (name, value) => {
    if (value !== undefined && value !== null && value !== "") headers.set(name, String(value));
  };
  setIf("X-Geo-Country", geo.countryCodeAlpha2);
  setIf("X-Geo-Region", geo.regionName);
  setIf("X-Geo-City", geo.cityName);
  setIf("X-Geo-Lat", geo.latitude);
  setIf("X-Geo-Lon", geo.longitude);
  setIf("X-Geo-ASN", geo.asn);
  setIf("X-Geo-AS-Org", geo.cisp);
  return headers;
}

export default async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const target = ORIGIN + url.pathname + url.search;
  const method = request.method;
  const headers = buildHeaders(request, env);

  let body;
  if (method !== "GET" && method !== "HEAD") {
    body = await request.arrayBuffer();
  }

  let upstream;
  try {
    upstream = await fetch(target, { method, headers, body, redirect: "manual" });
  } catch (e) {
    return new Response("Bad Gateway", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const out = new Headers(upstream.headers);
  out.delete("transfer-encoding");
  out.delete("connection");
  out.delete("keep-alive");
  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: out,
  });
}
