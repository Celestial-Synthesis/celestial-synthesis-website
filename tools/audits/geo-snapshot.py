"""Offline adapter for pinned GEO Optimizer; never overrides its network guards."""
import copy
import json
import sys
from dataclasses import asdict
from pathlib import Path

from bs4 import BeautifulSoup
from geo_optimizer.core import audit as a
from geo_optimizer.core.injection_detector import audit_prompt_injection
from geo_optimizer.core.trust_stack import audit_trust_stack
from geo_optimizer.models.results import CachedResponse, CdnAiCrawlerResult


snapshot = json.loads(Path(sys.argv[1]).read_text())


def response(path):
    item = snapshot["resources"][path]
    return CachedResponse(status_code=item["status"], text=item["text"],
                          content=item["text"].encode(), headers=item["headers"])


robots = a._audit_robots_from_response(response("/robots.txt"), bots=a.AI_BOTS)
llms = a._audit_llms_from_response(response("/llms.txt"), r_full=response("/llms-full.txt"),
                                  url=snapshot["base"] + "/llms.txt")
discovery = a._audit_ai_discovery_from_responses(*[response(path) for path in
    ["/.well-known/ai.txt", "/ai/summary.json", "/ai/faq.json", "/ai/service.json"]])
results = []
for page in snapshot["pages"]:
    soup = BeautifulSoup(page["text"], "html.parser")
    clean = copy.deepcopy(soup)
    for tag in clean(["script", "style", "noscript", "template"]):
        tag.decompose()
    url = snapshot["base"] + page["path"]
    schema = a.audit_schema(soup, url)
    meta = a.audit_meta_tags(soup, url)
    content = a.audit_content_quality(soup, url, soup_clean=clean)
    brand = a.audit_brand_entity(soup, schema, meta, content)
    negative = a.audit_negative_signals(soup, page["text"], content, meta, schema, soup_clean=clean)
    result = a._build_audit_result(
        base_url=url, robots=robots, llms=llms, schema=schema, meta=meta, content=content,
        http_status=page["status"], page_size=len(page["text"].encode()), soup=soup, soup_clean=clean,
        signals=a.audit_signals(soup, schema), ai_discovery=discovery,
        cdn_check=CdnAiCrawlerResult(), js_rendering=a.audit_js_rendering(soup, page["text"]),
        brand_entity=brand, webmcp=a.audit_webmcp_readiness(soup, page["text"], schema, discovery),
        negative_signals=negative, prompt_injection=audit_prompt_injection(soup, page["text"]),
        trust_stack=audit_trust_stack(soup=soup, base_url=url, response_headers=page["headers"],
            brand_entity=brand, schema=schema, meta=meta, content=content, negative_signals=negative),
        google_ai=a.run_google_ai_checks(soup, final_url=url, http_status=page["status"],
            headers=page["headers"], robots=robots, schemas=schema.raw_schemas),
        score_version=2, load_plugins=False)
    results.append(asdict(result))
Path(sys.argv[2]).write_text(json.dumps({
    "tool": "geo-optimizer-skill 4.20.0", "rubric": "upstream v2, unchanged",
    "scope": "Local server HTML snapshots. Public HTTPS, CDN bot access, search indexing and AI citations are unverified. This is a heuristic readiness score, not a ranking prediction.",
    "results": results}, indent=2, default=str))
for result in results:
    print(f'{result["score"]}/100 {result["url"]}')
