"""Decide which broken links to other sites are worth reporting.

Other sites are often down for a while, so a link is only reported once it has
been broken in every check for some time. The date since which each link is
broken is kept in a file from one check to the next; if that file is lost, links
are simply reported later. Used by ./check-broken-links.sh, which runs it in the
Docker image of the link checker:

  python3 track-broken-links.py ORIGIN RESULTS.csv STATE.json
"""

import csv
import datetime
import json
import os
import re
import sys

# The check is meant to run every week. These are a day less than one and two
# weeks, in case a check starts a little earlier than the previous one: a missing
# page is reported by the second check, any other error by the third.
DAYS_MISSING = 6
DAYS_OTHER = 13
MISSING = {404, 410}
# The site refuses link checkers; its page probably works in a browser.
REFUSED = {401, 403, 405, 406, 429, 451, 999}
# If more links than this are broken, the problem is probably our own network.
MAX_BROKEN_RATIO = 0.2


def read_results(path, origin):
    """Return the number of links to other sites, and those which are broken."""
    checked = set()
    broken = {}
    with open(path, encoding="utf-8", errors="replace", newline="") as file:
        lines = (line for line in file if not line.startswith("#"))
        for row in csv.DictReader(lines, delimiter=";"):
            if not row["url"] or row["url"].startswith(origin + "/"):
                continue
            url = row["urlname"] if ":" in row["urlname"] else row["url"]
            checked.add(url)
            if row["valid"] == "False":
                link = broken.setdefault(url, {"error": row["result"], "pages": set()})
                link["pages"].add(row["parentname"].removeprefix(origin))
    return len(checked), broken


def show(title, links):
    if not links:
        return
    print(f"\n{title}")
    for url, link in sorted(links.items()):
        since = f", since {link['since']}" if "since" in link else ""
        print(f"  {url}\n    {link['error']}{since}")
        pages = sorted(link["pages"])
        more = f" and {len(pages) - 3} more" if len(pages) > 3 else ""
        print(f"    on {', '.join(pages[:3])}{more}")


def main():
    origin, results_path, state_path = sys.argv[1:]
    today = datetime.date.today()
    count, broken = read_results(results_path, origin)
    print(f"{count} links to other sites checked, {len(broken)} did not work")

    if count == 0:
        sys.exit("No links were checked, which is not normal.")
    if len(broken) > count * MAX_BROKEN_RATIO:
        sys.exit("So many links are broken that the problem is probably the network"
                 " here. Nothing was recorded; please try again.")

    previous = {}
    if os.path.exists(state_path):
        with open(state_path, encoding="utf-8") as file:
            previous = json.load(file)

    refused, waiting, report = {}, {}, {}
    for url, link in broken.items():
        code = re.match(r"(\d{3})\b", link["error"])
        code = int(code[1]) if code else None
        if code in REFUSED:
            refused[url] = link
            continue
        link["since"] = previous.get(url, {}).get("since", today.isoformat())
        days = (today - datetime.date.fromisoformat(link["since"])).days
        limit = DAYS_MISSING if code in MISSING else DAYS_OTHER
        (report if days >= limit else waiting)[url] = link

    # Links which work again are not in the new file. Write it in one step, so
    # that it is never incomplete.
    state = {url: {"since": link["since"], "error": link["error"]}
             for url, link in sorted({**waiting, **report}.items())}
    with open(state_path + ".new", "w", encoding="utf-8") as file:
        json.dump(state, file, indent=2, ensure_ascii=False)
        file.write("\n")
    os.replace(state_path + ".new", state_path)

    show("Refused by the site, which may only dislike link checkers (not a failure):", refused)
    show("Not working, but perhaps only for now (not a failure yet):", waiting)
    show("BROKEN for too long, please fix:", report)
    print()
    sys.exit(1 if report else 0)


main()
