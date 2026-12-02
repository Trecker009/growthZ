"""Builds an inline SVG sprite from assets/icons and injects it into index.html
between <!--sprite:start--> and <!--sprite:end-->.
- brand/: official full-colour logos (Iconify `logos` set + simple-icons for Snapchat/Amazon/BigQuery)
- ui/: Lucide outline icons, forced to a true 3px stroke with vector-effect=non-scaling-stroke
"""
import re, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
icons = root / "assets/icons"
BRAND = {
 "google":"google-icon","googleads":"google-ads","meta":"meta-icon","facebook":"facebook",
 "instagram":"instagram-icon","tiktok":"tiktok-icon","linkedin":"linkedin-icon","reddit":"reddit-icon",
 "openai":"openai-icon","shopify":"shopify","salesforce":"salesforce",
 "ga":"google-analytics","slack":"slack-icon","whatsapp":"whatsapp-icon",
 "youtube":"youtube-icon","claude":"logos_claude-icon","perplexity":"logos_perplexity-icon","grok":"logos_grok-icon","gemini":"logos_google-gemini-icon",
}
def parts(svg):
    vb = re.search(r'viewBox="([^"]+)"', svg).group(1)
    inner = re.sub(r'^.*?<svg[^>]*>', '', svg, flags=re.S)
    inner = re.sub(r'</svg>\s*$', '', inner, flags=re.S)
    return vb, inner
out = []
for key, fn in BRAND.items():
    vb, inner = parts((icons/"brand"/f"{fn}.svg").read_text())
    ids = set(re.findall(r'id="([^"]+)"', inner))
    for i in ids:
        inner = inner.replace(f'id="{i}"', f'id="{key}-{i}"').replace(f'#{i})', f'#{key}-{i})').replace(f'"#{i}"', f'"#{key}-{i}"')
    out.append(f'<symbol id="b-{key}" viewBox="{vb}">{inner}</symbol>')
# Snapchat: official yellow tile, white ghost with black outline
_, ghost = parts((icons/"brand"/"simple-icons_snapchat.svg").read_text())
gd = re.search(r'd="([^"]+)"', ghost).group(1)
out.append(f'<symbol id="b-snapchat" viewBox="0 0 24 24"><rect width="24" height="24" rx="5.5" fill="#FFFC00"/>'
           f'<path transform="translate(3.6 3.4) scale(.7)" d="{gd}" fill="#fff" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/></symbol>')
# Amazon: black "a", orange smile + arrow (clip split)
_, amz = parts((icons/"brand"/"simple-icons_amazon.svg").read_text())
ad = re.search(r'd="([^"]+)"', amz).group(1)
out.append(f'<symbol id="b-amazon" viewBox="0 0 24 24"><defs><clipPath id="amz-top"><rect width="24" height="16.9"/></clipPath>'
           f'<clipPath id="amz-bot"><rect y="16.9" width="24" height="8"/></clipPath></defs>'
           f'<path d="{ad}" fill="#221F1F" clip-path="url(#amz-top)"/><path d="{ad}" fill="#FF9900" clip-path="url(#amz-bot)"/></symbol>')
# BigQuery: Google Cloud blue
_, bq = parts((icons/"brand"/"simple-icons_googlebigquery.svg").read_text())
out.append(f'<symbol id="b-bigquery" viewBox="0 0 24 24">{bq.replace("currentColor", "#669DF6")}</symbol>')
# HubSpot sprocket in brand orange; Stripe "S" on its indigo app tile
_, hs = parts((icons/"brand"/"simple-icons_hubspot.svg").read_text())
out.append(f'<symbol id="b-hubspot" viewBox="0 0 24 24">{hs.replace("currentColor", "#FF7A59")}</symbol>')
_, st = parts((icons/"brand"/"simple-icons_stripe.svg").read_text())
out.append(f'<symbol id="b-stripe" viewBox="0 0 24 24"><rect width="24" height="24" rx="5.5" fill="#635BFF"/><g transform="translate(4.2 4.2) scale(.65)">{st.replace("currentColor", "#fff")}</g></symbol>')
# UI icons -> 3px non-scaling stroke
for f in sorted((icons/"ui").glob("*.svg")):
    vb, inner = parts(f.read_text())
    inner = inner.replace('stroke-width="2"', 'stroke-width="3"')
    inner = re.sub(r'<(path|circle|rect|line|polyline|polygon|ellipse)\b', r'<\1 vector-effect="non-scaling-stroke"', inner)
    out.append(f'<symbol id="i-{f.stem}" viewBox="{vb}">{inner}</symbol>')
sprite = ('<svg class="sprite" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'
          '<defs><linearGradient id="gz-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#015FF8"/>'
          '<stop offset=".55" stop-color="#5B45FF"/><stop offset="1" stop-color="#A15EFF"/></linearGradient></defs>'
          + "".join(out) + '</svg>')
html = root / "index.html"
src = html.read_text()
new = re.sub(r'<!--sprite:start-->.*?<!--sprite:end-->', lambda m: f'<!--sprite:start-->{sprite}<!--sprite:end-->', src, flags=re.S)
html.write_text(new)
print(f"sprite: {len(out)} symbols, {len(sprite)//1024} KB")
