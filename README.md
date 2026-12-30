# goclick-edgeone

EdgeOne Makers 反向代理项目：把 `https://goclick.cc.cd` 的请求转发到 Cloudflare Worker。

## 结构

- `edge-functions/[[default]].js`：所有路径的反向代理
- `edge-functions/index.js`：根路径 `/` 的反向代理

## 环境变量

在 Makers 项目设置里配置：

- `PROXY_KEY`：与 Cloudflare Worker 的 `PROXY_KEY` secret 一致，用于让 Worker 信任代理传来的真实 IP 和地理位置头

## 说明

- 边缘函数请求体上限 1MB，Worker 端已支持分片上传（管理页自动按 512KB 分片）
- 代理会把 EdgeOne 的 `request.eo.clientIp` / `request.eo.geo` 转成 `X-Proxy-Client-IP`、`X-Geo-*` 头传给 Worker（不用 `X-Real-IP`，因为 Cloudflare 会覆盖它）
