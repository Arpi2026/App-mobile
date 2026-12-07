#!/usr/bin/env python3
"""Zet een IXtasterk-printversie (PDF) om naar een module-JSON voor de website.

Gebruik:  python3 tools/pdf_naar_module.py boekje.pdf content/modules/slug.json

Werkt op basis van de opmaak van de bestaande boekjes:
  34pt = titel, 24pt = hoofdstuk, 14pt = kop, 11.5pt = tussenkop,
  11.3pt = lopende tekst, 9.7pt = ouderinfo, 8pt = voettekst.
"""
import html
import json
import re
import sys

import pdfplumber


def read_lines(path):
    out = []
    with pdfplumber.open(path) as pdf:
        for pi, page in enumerate(pdf.pages):
            cur = None
            for w in page.extract_words(extra_attrs=["size", "fontname"], use_text_flow=True):
                bold = "Bold" in w["fontname"]
                size = round(w["size"], 1)
                if cur and abs(w["top"] - cur["top"]) < 2 and cur["size"] == size:
                    if cur["segs"][-1][1] == bold:
                        cur["segs"][-1][0] += " " + w["text"]
                    else:
                        cur["segs"].append([w["text"], bold])
                else:
                    if cur:
                        out.append(cur)
                    cur = {"page": pi, "top": w["top"], "bottom": w["bottom"], "size": size,
                           "segs": [[w["text"], bold]]}
            if cur:
                out.append(cur)
    prev = None
    for l in out:
        l["text"] = " ".join(s[0] for s in l["segs"]).strip()
        l["gap"] = (l["top"] - prev["bottom"]) if prev and prev["page"] == l["page"] else 99
        prev = l
    return [l for l in out if l["size"] != 8.0]


def segs_html(segs):
    parts = []
    for text, bold in segs:
        t = html.escape(text)
        parts.append(f"<strong>{t}</strong>" if bold else t)
    return " ".join(parts)


def join_html(a, b):
    return (a + " " + b).replace("</strong> <strong>", " ")


Q_RE = re.compile(r"^O(\d\d) - (.*)$")
OPT_RE = re.compile(r"^☐ ([A-E])\. (.*)$")
ANS_OPT_RE = re.compile(r"^([A-E])\. (.*)$")
CONT = 9  # max. regelafstand binnen één alinea


def parse(path):
    lines = read_lines(path)
    mod = {"title": "", "chapters": [], "backpack": {"cards": [], "tool": None}, "parent_info": []}
    answers = {}
    mode = "cover"
    chapter = None
    blocks = None
    i = 0
    last = None  # laatste blok-type voor samenvoegen
    ans = None
    ans_part = None  # 'label' | 'expl' | 'take' | 'extra'
    bp_cur = None

    while i < len(lines):
        l = lines[i]
        s, t = l["size"], l["text"]

        if s == 34.0:
            mod["title"] = (mod["title"] + " " + t).strip()
            i += 1
            continue

        if s == 24.0:
            title = t
            while i + 1 < len(lines) and lines[i + 1]["size"] == 24.0 and lines[i + 1]["gap"] < 15:
                i += 1
                title += " " + lines[i]["text"]
            if title.startswith("Antwoorden, vervolgen"):
                mode = "answers"
            elif title.startswith("Extra uitleg en informatie"):
                mode = "parent"
            elif title.startswith("Jouw denk-rugzak"):
                mode = "backpack"
            else:
                mode = "lesson"
                chapter = {"title": title, "blocks": []}
                if title.startswith("Nieuwe situaties"):
                    chapter["kind"] = "practice"
                mod["chapters"].append(chapter)
                blocks = chapter["blocks"]
                last = None
            i += 1
            continue

        if mode == "cover":
            i += 1
            continue

        if mode == "lesson":
            if s in (9.0, 10.0):  # labels van een afbeelding
                i += 1
                continue
            if s == 14.0:
                blocks.append({"type": "h", "text": re.sub(r"^Extra situatie: ", "", t),
                               **({"extra": True} if t.startswith("Extra situatie:") else {})})
                last = "h"
            elif s == 11.5:
                blocks.append({"type": "sub", "text": t})
                last = "sub"
            else:
                m = Q_RE.match(t)
                o = OPT_RE.match(t)
                if m:
                    blocks.append({"type": "q", "id": "O" + m.group(1), "prompt": m.group(2), "options": []})
                    last = "q"
                elif o and last in ("q", "opt"):
                    blocks[-1]["options"].append({"key": o.group(1), "text": o.group(2)})
                    last = "opt"
                elif last == "opt" and l["gap"] < CONT:
                    blocks[-1]["options"][-1]["text"] += " " + t
                elif last == "q" and t.startswith("Kies "):
                    blocks[-1]["instruction"] = t
                    m2 = re.search(r"Kies (twee|drie|2|3)", t)
                    if m2:
                        blocks[-1]["pick"] = {"twee": 2, "drie": 3, "2": 2, "3": 3}[m2.group(1)]
                elif last == "q" and l["gap"] < CONT:
                    blocks[-1]["prompt"] += " " + t
                elif t.startswith("• "):
                    item = segs_html([[l["segs"][0][0][2:], l["segs"][0][1]]] + l["segs"][1:])
                    if last == "list":
                        blocks[-1]["items"].append(item)
                    else:
                        blocks.append({"type": "list", "items": [item]})
                    last = "list"
                elif last == "list" and l["gap"] < CONT:
                    blocks[-1]["items"][-1] = join_html(blocks[-1]["items"][-1], segs_html(l["segs"]))
                elif last == "p" and l["gap"] < CONT:
                    blocks[-1]["html"] = join_html(blocks[-1]["html"], segs_html(l["segs"]))
                else:
                    blocks.append({"type": "p", "html": segs_html(l["segs"])})
                    last = "p"
            i += 1
            continue

        if mode == "answers":
            if s == 14.0:
                m = Q_RE.match(t)
                if m:
                    ans = {"options": {}, "takeaway": "", "extra": []}
                    answers["O" + m.group(1)] = ans
                    ans_part = None
                i += 1
                continue
            if s == 8.5 or ans is None:
                i += 1
                continue
            first_bold = l["segs"][0][1]
            om = ANS_OPT_RE.match(t)
            if om and first_bold:
                key = om.group(1)
                ans["options"][key] = {"label": om.group(2), "expl": ""}
                ans_part = ("label", key)
            elif t.startswith("Dit neem je mee:"):
                ans["takeaway"] = t[len("Dit neem je mee:"):].strip()
                ans_part = ("take", None)
            elif ans_part and ans_part[0] == "label" and first_bold and len(l["segs"]) == 1 and l["gap"] < CONT:
                ans["options"][ans_part[1]]["label"] += " " + t
            elif ans_part and ans_part[0] in ("label", "expl"):
                k = ans_part[1]
                e = ans["options"][k]["expl"]
                ans["options"][k]["expl"] = (e + " " + t).strip() if (e == "" or l["gap"] < CONT) else e + "\n\n" + t
                ans_part = ("expl", k)
            elif ans_part and ans_part[0] == "take" and l["gap"] < CONT:
                ans["takeaway"] += " " + t
            else:
                ans["extra"].append(t)
            i += 1
            continue

        if mode == "backpack":
            if s == 11.5:
                bp_cur = {"title": t, "text": "", "items": []}
                mod["backpack"]["cards"].append(bp_cur)
            elif bp_cur is not None:
                if t.startswith("• "):
                    bp_cur["items"].append(t[2:])
                elif bp_cur["items"] and l["gap"] < CONT:
                    bp_cur["items"][-1] += " " + t
                else:
                    bp_cur["text"] = (bp_cur["text"] + " " + t).strip()
            i += 1
            continue

        if mode == "parent":
            if s == 11.5:
                mod["parent_info"].append({"type": "h", "text": t})
            elif mod["parent_info"] and mod["parent_info"][-1]["type"] == "p" and l["gap"] < CONT:
                mod["parent_info"][-1]["text"] += " " + t
            else:
                mod["parent_info"].append({"type": "p", "text": t})
            i += 1
            continue
        i += 1

    # gereedschap = de rugzakkaart met opsommingstekens
    cards = mod["backpack"]["cards"]
    tools = [c for c in cards if c["items"]]
    if tools:
        mod["backpack"]["tool"] = tools[-1]
        mod["backpack"]["cards"] = [c for c in cards if not c["items"]]

    # uitleg koppelen aan vragen
    problems = []
    seen = set()
    for ch in mod["chapters"]:
        for b in ch["blocks"]:
            if b["type"] != "q":
                continue
            seen.add(b["id"])
            a = answers.get(b["id"])
            if not a:
                problems.append(f"{b['id']}: geen antwoorddeel")
                continue
            for o in b["options"]:
                ao = a["options"].get(o["key"])
                if not ao or not ao["expl"]:
                    problems.append(f"{b['id']}{o['key']}: geen uitleg")
                    continue
                o["explanation"] = ao["expl"]
            if a["takeaway"]:
                b["takeaway"] = a["takeaway"]
            if a["extra"]:
                b["followup"] = a["extra"]
            if len(b["options"]) != len(a["options"]):
                problems.append(f"{b['id']}: {len(b['options'])} keuzes in les, {len(a['options'])} in antwoorden")
    for k in answers:
        if k not in seen:
            problems.append(f"{k}: antwoord zonder vraag")
    return mod, problems


if __name__ == "__main__":
    mod, problems = parse(sys.argv[1])
    with open(sys.argv[2], "w", encoding="utf-8") as f:
        json.dump(mod, f, ensure_ascii=False, indent=1)
    nq = sum(1 for c in mod["chapters"] for b in c["blocks"] if b["type"] == "q")
    tool = (mod["backpack"]["tool"] or {}).get("title")
    print(f"{mod['title']}: {len(mod['chapters'])} hoofdstukken, {nq} vragen, tool={tool}, problemen={len(problems)}")
    for p in problems:
        print("   ", p)
