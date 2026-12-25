# Analytics decision pending approval

**Recommendation:** Leave tracking off for launch. If aggregate traffic and
real-world loading data are needed, prefer Cloudflare Web Analytics after
privacy review and explicit approval. No provider account, tracking script,
cookie or event collector is required by this application.

| Option | Cost and setup | Metrics | Privacy considerations |
| --- | --- | --- | --- |
| No app analytics | Free, no integration | Local lab timings only | No extra third-party requests. GitHub still handles hosting requests. |
| [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/) | Free offering, account and manual JavaScript beacon on Pages, no DNS migration | Visits, page views, referrers and Web Vitals | Cookieless measurement. A third party receives network requests and page metadata. |
| [GoatCounter](https://github.com/arp242/goatcounter) | Hosted free option subject to eligibility, account and snippet. Verify eligibility for a branded project before use. | Pages, referrers, devices and custom event counts | Cookieless but uses a hash for visit estimation. Review session processing and retention. |

Both snippets can run on static hosting. The lessons share one URL, so page
views cannot show lesson completion. Reloads, blockers and sampling can skew
counts. Do not infer student learning from visits. Before integrating, confirm
current terms and pricing, scope collection to this project path, assess
student privacy, retention, consent and disclosure requirements, and review
the provider's data flows. Keep identifiers, code, memory values and free text
out of analytics. Any future aggregate event handling belongs outside the
simulation engine and needs a separate decision.

## Approval checklist

Analytics remains disabled. Before any integration, verify current service
terms, free-tier eligibility, student and minor privacy obligations, and
applicable consent requirements. Review the data processing agreement,
IP and referrer handling, retention, subprocessors, international transfers
and deletion procedures. Document the decision and obtain explicit approval
before creating accounts or sending any visitor data.
