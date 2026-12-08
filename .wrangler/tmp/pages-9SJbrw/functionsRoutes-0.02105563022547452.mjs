import { onRequestGet as __p__id__js_onRequestGet } from "/home/claude/outable/functions/p/[id].js"
import { onRequestGet as __t__id__js_onRequestGet } from "/home/claude/outable/functions/t/[id].js"
import { onRequest as __api___path___js_onRequest } from "/home/claude/outable/functions/api/[[path]].js"
import { onRequestGet as __sitemap_live_xml_js_onRequestGet } from "/home/claude/outable/functions/sitemap-live.xml.js"

export const routes = [
    {
      routePath: "/p/:id",
      mountPath: "/p",
      method: "GET",
      middlewares: [],
      modules: [__p__id__js_onRequestGet],
    },
  {
      routePath: "/t/:id",
      mountPath: "/t",
      method: "GET",
      middlewares: [],
      modules: [__t__id__js_onRequestGet],
    },
  {
      routePath: "/api/:path*",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api___path___js_onRequest],
    },
  {
      routePath: "/sitemap-live.xml",
      mountPath: "/",
      method: "GET",
      middlewares: [],
      modules: [__sitemap_live_xml_js_onRequestGet],
    },
  ]