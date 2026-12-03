# Cloud Bites — handoff notes

Short vertical explainer videos for cloud concepts. This folder was started in the
wrong repository (a glamping website) and is meant to be moved to its real home.

## Decisions already made by the owner

- Format: **9:16 (1080×1920), 30–60 seconds, captions only** (no voiceover, no music needed).
- Language: **AWS terms** (Route 53, CloudFront, ALB, EC2 …), service names as plain text only — no AWS logos.
- Tone: clean, easy to follow, engaging. **Not overly technical.** One idea per video.
- Levels: 200 = what & why (one everyday analogy), 300 = how it works (parts + trade-offs),
  400 = under the hood (scale, failure modes, clever tricks).
- Release order: **all the 200s first**, in the order of the table below.
- Every video follows the same shape: hook (0–3s) → analogy (~15s) → the AWS version (~15s) → one takeaway (~5s).
- The owner approved a **new look** (no earlier style to match) and asked for video #1 as a sample before the rest.
- Extra request: also make **a few sample videos that explain concepts with League of Legends analogies**
  (champions, abilities, passives, items) to see how that feels. See "League of Legends samples" below.

## What exists in this folder

| File | Status |
|---|---|
| `package.json`, `.gitignore` | Done. Dependencies: `gsap`, `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono`. Run `npm install`. |
| `shared/theme.css` | Done, **not yet seen rendered**. Colours, fonts, header, stepper, stop label, "ON AWS" chip, captions, hook headline. |
| `shared/kit.js` | Done, **not yet run**. One paused GSAP timeline + helpers (`header`, `caption`, `stopLabel`, `awsChip`, `sceneIn/Out`, `pop`, `mood`, `ready`). Exposes `window.__seek(t)` and `window.__duration`. |
| `render.js` | Done, **not yet run**. Serves the folder locally, steps the page frame by frame with Playwright, pipes PNGs to ffmpeg. `--stills 1,5,9` and `--sheet 12` make review images. |
| `episodes/001-url-journey/` | **Empty.** `index.html` and `episode.js` still need to be written (storyboard below). |
| `out/` | Empty. No video has been rendered yet. |

Known to-dos in the kit:
- `Kit.mood()` tweens the CSS variables `--washA` / `--washB` on the background wash, but they have no
  starting value. Add `gsap.set(wash, { '--washA': 'rgba(155,140,255,0.22)', '--washB': 'rgba(52,224,194,0.13)' })`
  right after `wash` is created.
- Nothing has been looked at in a browser. Expect to tune sizes and spacing once frames are rendered.
- GSAP on SVG: give groups drawn around their own (0,0) `svgOrigin: '0 0'` before scaling or rotating,
  set start states with `gsap.set`, and use only `.to()` tweens in the timeline so seeking stays exact.
- No CSS animations or timers anywhere — everything must be a function of the timeline time.

`index.html` for an episode is just this shell:

```html
<link rel="stylesheet" href="/shared/theme.css">
<div id="frame"><div id="bg"></div>
  <svg id="stage" viewBox="0 0 1080 1920" width="1080" height="1920"></svg>
  <div id="ui"></div></div>
<script src="/node_modules/gsap/dist/gsap.min.js"></script>
<script src="/shared/kit.js"></script>
<script src="episode.js"></script>
```

## The look

- Canvas 1080×1920. **Safe area:** keep content between y 190 and y 1500; below y 850 keep it left of x 940
  (platform buttons sit on the right). Header y≈196, stepper y≈280, stop label y≈388, stage y 480–1100,
  "ON AWS" chip y≈1128, captions y 1282–1500.
- Background: deep navy (`#070B18` → `#0E1533`), two soft colour washes that drift slowly, faint dot grid, vignette.
- One colour per idea, reused everywhere (stepper bar, stop label, caption highlight, background wash):
  violet `#9B8CFF`, teal `#34E0C2`, amber `#FFC14D`, coral `#FF7A90`. Green `#5BE49B` for "good/free",
  AWS chip orange `#FF9D2E`. Text `#F5F7FF`, muted `#9AA3C7`. Cards `#141C3B` / `#1D2754`.
- Type: Plus Jakarta Sans 800 for headlines and captions (captions 64px, max two lines, highlighted words in
  the idea's colour, words rise in one after another). JetBrains Mono for URLs and IP addresses.
- Illustration: flat rounded shapes drawn in SVG, two or three tones each, no outlines-only icons, no emoji.
- Recurring mascot: a small white **envelope with two dot eyes** — the "request". It hops into each scene
  from above, reacts, and leaves downward, so the viewer always has one thing to follow.
- Header: series mark + "CLOUD BITES" (placeholder name, owner may rename), episode number, "LEVEL 200" pill.
  Under it a stepper with one bar per step that fills while that step plays.
- Reading pace: about 3 words per second, each caption on screen at least 3 seconds.

## Video #1 storyboard — "What happens when you hit Enter?" (~51s)

Analogy: your request is a letter making four stops. Use `example.com` and the documentation
address `203.0.113.10`.

| Time | On screen | Caption |
|---|---|---|
| 0.0–2.5 | Big headline "What happens when you hit **Enter?**" (visible from frame 0). Browser bar types `example.com`. An Enter keycap pops in and is pressed at 2.15s with a ring pulse. | — |
| 2.5–6.3 | Headline and key leave, bar slides up, the envelope pops out of the bar and looks around; dots draw a route downward; the 4 stepper bars pop in. | "Your request sets off like a **letter** with **4 quick stops**." |
| 6.9–15.0 | **Stop 1 · The phonebook** (violet). Open phonebook; envelope shows a "?" bubble; a magnifier scans the rows and finds a match; a result pill shows `example.com → 203.0.113.10` (digits scramble then settle); the address flies onto the envelope as a tag. Chip: **ON AWS · Route 53**. | "First, your letter needs an **address**." → "The internet's phonebook turns the **name** into a **number**." |
| 15.0–23.0 | **Stop 2 · The nearby store** (teal). Storefront with a "LOCAL COPIES" sign, photo and video tiles in the window, a map pin "close to you". Copies fly out of the window back up toward the viewer; the originals stay. Chip: **ON AWS · CloudFront**. | "Next: a **store close to you** with ready-made copies." → "Photos and videos come straight from here. **Close means fast.**" |
| 23.0–31.4 | **Stop 3 · The traffic cop** (amber). A round cop with a cap above three servers; two show a full red load bar "BUSY", one shows "FREE" in green. The cop's arrow swings left (busy, shakes), middle (busy), right (free, glows); the envelope travels down that lane into the server. Chip: **ON AWS · Load Balancer**. | "Need something **fresh**? Your letter travels on." → "A traffic cop sends it to a server that **isn't busy**." |
| 31.4–39.4 | **Stop 4 · The server** (coral). Envelope drops into a big server's slot; lights blink, a gear spins, a progress bar fills; a web page slides out and assembles piece by piece (header, picture, text lines, button), then a green check. Chip: **ON AWS · EC2**. | "That server does the **real work**." → "It **builds your page** and sends it back." |
| 39.4–43.4 | Route map: You (phone) at the top, then four numbered, coloured stops with both names (Phonebook / Route 53, Nearby store / CloudFront, Traffic cop / Load Balancer, Server / EC2). The finished page zips up the line; each stop pulses as it passes; the phone lights up with the page. | "The page races back **the same way**…" |
| 43.4–47.0 | Stopwatch ring sweeps in four coloured segments while a number counts to 0.3 seconds. A row of four chips recaps Route 53 → CloudFront → Load Balancer → EC2. | "…and the whole trip takes **less than a second**." |
| 47.2–51.0 | Hold. | "Next up: **DNS**, the internet's phonebook." |

## 200 series — 44 videos, in release order

| # | Topic | AWS services | The analogy |
|---|---|---|---|
| 1 | What happens when you type a URL | Route 53, CloudFront, ALB, EC2 | Following one letter through the mail |
| 2 | DNS | Route 53 | The internet's phonebook |
| 3 | IP addresses & subnets | VPC subnets, Elastic IP | Street addresses and neighborhoods |
| 4 | TCP vs UDP | NLB (TCP/UDP listeners) | Tracked mail vs postcards |
| 5 | VPCs | VPC, Internet Gateway, NAT Gateway | Your gated neighborhood in the cloud |
| 6 | Virtual machines | EC2 | A computer inside a computer |
| 7 | CPU vs GPU | EC2 C-family vs G/P-family | A few chefs vs a thousand line cooks |
| 8 | Scaling up vs scaling out | EC2 Auto Scaling | A bigger truck vs more trucks |
| 9 | Load balancers | ELB (ALB / NLB) | The traffic cop |
| 10 | Forward vs reverse proxy | NAT Gateway vs ALB/CloudFront | Who's hiding: you, or the server? |
| 11 | CDNs | CloudFront | Local stores instead of one far-away warehouse |
| 12 | API gateways | API Gateway | The hotel front desk |
| 13 | Rate limiting | API Gateway throttling, WAF rate rules | The club bouncer |
| 14 | Serverless | Lambda | A light that only turns on when you walk in |
| 15 | Spot instances | EC2 Spot | Standby airline seats, cheap but you can get bumped |
| 16 | Block vs file vs object storage | EBS, EFS, S3 | Hard drive vs shared folder vs giant locker room |
| 17 | SQL vs NoSQL | RDS/Aurora vs DynamoDB | Spreadsheet vs folder of index cards |
| 18 | Database indexes | RDS, DynamoDB GSIs | The index at the back of a book |
| 19 | Caching | ElastiCache, DAX | A sticky note on your monitor |
| 20 | Replication & backups | RDS Multi-AZ, AWS Backup | Photocopies stored in another building |
| 21 | Sharding | DynamoDB partitions | Splitting one library into branches |
| 22 | Containers vs VMs | ECS, EKS vs EC2 | Shipping containers vs whole ships |
| 23 | Container images | ECR | A meal kit: recipe plus ingredients |
| 24 | Container orchestration | ECS, EKS | The orchestra conductor |
| 25 | How containers talk | ECS Service Connect, EKS Services | Apartment numbers in one building |
| 26 | Deployment strategies | CodeDeploy (blue/green, canary) | Changing the engine mid-flight |
| 27 | Service mesh | VPC Lattice, Istio on EKS | A personal assistant for every service |
| 28 | Queues vs pub/sub | SQS vs SNS | A to-do list vs a radio broadcast |
| 29 | Event streaming | Kinesis, MSK | A conveyor belt you can rewind |
| 30 | ETL pipelines | Glue | The prep kitchen before service |
| 31 | OLTP vs OLAP | RDS vs Redshift | The cashier vs the accountant |
| 32 | Data lake vs warehouse | S3 + Athena vs Redshift | A raw pantry vs an organized fridge |
| 33 | Latency vs throughput | CloudWatch metrics | Car speed vs number of highway lanes |
| 34 | Observability | CloudWatch, X-Ray | Your car's dashboard |
| 35 | SLOs & error budgets | CloudWatch Application Signals | A promise you can measure |
| 36 | Timeouts, retries & circuit breakers | SDK retries, Step Functions | Don't keep calling a phone that's off |
| 37 | High availability | Availability Zones, Regions | Carrying a spare tire |
| 38 | Authentication vs authorization | Cognito, IAM | Your ID vs your concert ticket |
| 39 | Least privilege | IAM roles & policies | Keycards that only open your doors |
| 40 | Encryption & HTTPS | KMS, ACM | A locked box only the receiver can open |
| 41 | Hashing vs encryption | KMS, password storage | A blender vs a lockbox |
| 42 | Secrets management | Secrets Manager | Don't hide the key under the doormat |
| 43 | Firewalls, WAF & DDoS | Security Groups, WAF, Shield | Guards at different gates |
| 44 | Zero trust | Verified Access | "Never trust, always verify" |

The owner has seen this list but has not yet cut or reordered it.

## 300 and 400 angles (for later rounds)

| Topic | 300 — how it works | 400 — under the hood |
|---|---|---|
| Virtual machines | Hypervisors sharing CPU and memory | Hardware offload, noisy neighbors |
| Serverless | Cold starts, pay-per-use, concurrency | Tiny VMs that boot in milliseconds, warm pools |
| Scaling | Scaling triggers, cooldowns, min/max | Predictive scaling, scale-to-zero, thundering herd |
| CPU vs GPU | Which jobs suit each | Memory bandwidth, batching, why AI needs GPUs |
| Spot instances | Handling interruptions, checkpointing | Spreading across instance types to stay up |
| DNS | Resolvers, record types, TTL | Anycast, DNS failover, caching gotchas |
| IP addresses & subnets | Public vs private, CIDR blocks | NAT, IPv4 running out, IPv6 |
| TCP vs UDP | Handshakes, retransmits | Congestion control, head-of-line blocking, QUIC |
| Typing a URL | DNS → TCP → TLS → HTTP | HTTP/2 multiplexing, HTTP/3 |
| VPCs | Subnets, route tables, security groups | Peering, transit hubs, private endpoints |
| CDNs | Cache hit/miss, TTL, invalidation | Edge compute, origin shielding, cache keys |
| Forward vs reverse proxy | Filtering, caching, TLS termination | Proxy chains, header spoofing, connection pooling |
| Load balancers | L4 vs L7, algorithms, health checks | Consistent hashing, connection draining, global load balancing |
| API gateways | Auth, routing, throttling, transforms | Gateway vs service mesh, backend-for-frontend |
| Rate limiting | Token bucket vs leaky bucket | Distributed rate limiting across many servers |
| Service mesh | mTLS, retries, observability for free | Sidecar vs sidecar-less (eBPF), the latency cost |
| Block/file/object storage | Use cases and performance | Erasure coding, "eleven nines" durability |
| SQL vs NoSQL | Schemas, joins, access patterns | Consistency models, CAP theorem |
| Database indexes | B-trees, why writes get slower | B-trees vs LSM trees |
| Caching | Cache-aside, TTL, LRU eviction | Cache stampede, hot keys, invalidation pain |
| Replication & backups | Sync vs async, RPO/RTO | Quorums, split brain, multi-region |
| Sharding | Partition keys, hot partitions | Resharding, consistent hashing |
| OLTP vs OLAP | Row vs column storage | Compression, vectorized queries |
| Lake vs warehouse | Schema-on-read vs schema-on-write | Open table formats (Iceberg), separating storage from compute |
| ETL pipelines | Batch jobs, orchestration | Idempotency, backfills, change data capture |
| Queues vs pub/sub | Decoupling, retries, dead-letter queues | At-least-once delivery, idempotent consumers, backpressure |
| Event streaming | Topics, partitions, consumer groups | Ordering, exactly-once, retention |
| Containers vs VMs | Images, namespaces, cgroups | Shared kernel risks, sandboxed runtimes |
| Container images | Layers, build caching | Multi-stage builds, slim images, supply-chain security |
| Orchestration | Pods, deployments, services | Reconciliation loops, the scheduler |
| Container networking | Services, ingress | CNI plugins, kube-proxy vs eBPF |
| Deployment strategies | Rolling, blue/green, canary | Feature flags, automatic rollback on SLOs |
| Latency vs throughput | p50 / p99 percentiles | Tail latency amplification, Little's Law |
| Observability | The three pillars, distributed tracing | Sampling, high cardinality, OpenTelemetry |
| SLOs & error budgets | Picking good SLIs | Burn-rate alerting |
| Timeouts & retries | Exponential backoff + jitter | Retry storms, bulkheads |
| High availability | Availability zones, active-passive | Active-active, cell-based architecture |
| AuthN vs AuthZ | OAuth, tokens, JWTs | OIDC flows, token theft, refresh rotation |
| Encryption & HTTPS | TLS handshake, certificates, at rest vs in transit | Envelope encryption, key rotation, mTLS |
| Hashing vs encryption | Salting passwords | bcrypt/argon2, why slow hashes are good |
| Least privilege | Roles, policies | Policy evaluation, permission boundaries |
| Firewalls, WAF & DDoS | WAF rules, network vs app-layer attacks | Anycast absorption, bot mitigation |
| Zero trust | Identity-aware proxies | Device posture, continuous verification |
| Secrets management | Vaults, rotation | Dynamic secrets, workload identity |

## League of Legends samples (requested, not started)

The owner wants a few trial videos where the analogy comes from League of Legends instead of everyday
life, to see how it feels. Same format, same look, same AWS mapping. Candidate pairings (pick the two or
three that read most clearly, and check each ability's current behaviour before scripting):

- **Rate limiting (token bucket)** — abilities that store charges and refill over time (Teemo's mushrooms, Corki's missiles): spend a charge per request, wait when empty.
- **Scaling up vs scaling out** — one champion growing huge with stacks (Cho'Gath, Nasus) vs summoning more units (Azir's soldiers, Yorick's ghouls).
- **Backups / point-in-time restore** — Ekko's ultimate rewinding him to where he was a few seconds ago.
- **High availability / failover** — Guardian Angel or Anivia's egg: the fight continues after a death.
- **Firewall / WAF** — Yasuo's Wind Wall or a spell shield (Banshee's Veil) blocking the bad thing before it lands.
- **Reverse proxy** — a clone standing in front of the real champion (Shaco, LeBlanc, Wukong).
- **Circuit breaker** — Zhonya's Hourglass: stop taking hits for a moment instead of dying.
- **Latency** — ping, literally.

Use champion, ability and item **names as text** with original, simple shapes in this series' style.
Do not use Riot's artwork, logos, icons, splash art or sound, and do not present the videos as official.
