#!/usr/bin/env python3
"""Zet module-JSON om naar leesbare/bewerkbare tekst en terug.

  python3 tools/module_tekst.py naar-tekst content/modules/x.json x.txt
  python3 tools/module_tekst.py naar-json  x.txt content/modules/x.json

Opmaak van het tekstbestand:
  # Titel module
  ## Hoofdstuk            (## ! Hoofdstuk = oefenhoofdstuk "Nieuwe situaties")
  ### Kop                 (### + Kop = extra situatie)
  #### Tussenkop
  - lijstpunt
  ? O01 | vraag            (optioneel daarna: ! instructie | 2  -> kies-2)
  A) keuzetekst
  => uitleg (mag meerdere regels, lege regel = nieuwe alinea niet toegestaan; gebruik // voor alinea)
  * Dit neem je mee-tekst
  gewone regel = alinea (**vet** toegestaan)
  [[beeld: naam]]         afbeelding/oefening (stip, vormen, glas)
  [rugzak] / [ouders] sectie aan het eind
"""
import html
import json
import re
import sys


def h2md(s):
    s = s.replace("<strong>", "**").replace("</strong>", "**")
    return html.unescape(s)


def md2h(s):
    s = html.escape(s, quote=False)
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)


def to_text(mod):
    out = [f"# {mod['title']}", ""]
    for ch in mod["chapters"]:
        out += [("## ! " if ch.get("kind") == "practice" else "## ") + ch["title"], ""]
        for b in ch["blocks"]:
            t = b["type"]
            if t == "h":
                out += [("### + " if b.get("extra") else "### ") + b["text"], ""]
            elif t == "sub":
                out += ["#### " + b["text"], ""]
            elif t == "p":
                out += [h2md(b["html"]), ""]
            elif t == "visual":
                out += [f"[[beeld: {b['name']}]]", ""]
            elif t == "list":
                out += ["- " + h2md(i) for i in b["items"]] + [""]
            elif t == "q":
                out.append(f"? {b['id']} | {b['prompt']}")
                if b.get("instruction"):
                    out.append(f"! {b['instruction']} | {b.get('pick', 1)}")
                for o in b["options"]:
                    out.append(f"{o['key']}) {o['text']}")
                    out.append("=> " + o.get("explanation", "").replace("\n\n", " // "))
                if b.get("takeaway"):
                    out.append("* " + b["takeaway"])
                out.append("")
    out += ["[rugzak]", ""]
    for c in mod["backpack"]["cards"]:
        out += [f"#### {c['title']}", c["text"], ""]
    tool = mod["backpack"].get("tool")
    if tool:
        out += [f"### {tool['title']}", tool["text"]] + ["- " + i for i in tool["items"]] + [""]
    out += ["[ouders]", ""]
    for p in mod["parent_info"]:
        out += [("#### " + p["text"]) if p["type"] == "h" else p["text"], ""]
    return "\n".join(out)


def to_json(txt):
    mod = {"title": "", "chapters": [], "backpack": {"cards": [], "tool": None}, "parent_info": []}
    section = "les"
    ch = q = opt = None
    card = None
    for raw in txt.splitlines():
        line = raw.rstrip()
        if not line:
            opt = None if q is None else opt
            continue
        if line == "[rugzak]":
            section, q = "rugzak", None
            continue
        if line == "[ouders]":
            section = "ouders"
            continue
        if section == "rugzak":
            if line.startswith("#### "):
                card = {"title": line[5:], "text": "", "items": []}
                mod["backpack"]["cards"].append(card)
            elif line.startswith("### "):
                card = {"title": line[4:], "text": "", "items": []}
                mod["backpack"]["tool"] = card
            elif line.startswith("- "):
                card["items"].append(line[2:])
            else:
                card["text"] = (card["text"] + " " + line).strip()
            continue
        if section == "ouders":
            if line.startswith("#### "):
                mod["parent_info"].append({"type": "h", "text": line[5:]})
            else:
                mod["parent_info"].append({"type": "p", "text": line})
            continue
        if line.startswith("# "):
            mod["title"] = line[2:]
            continue
        if line.startswith("## "):
            t = line[3:]
            ch = {"title": t[2:] if t.startswith("! ") else t, "blocks": []}
            if t.startswith("! "):
                ch["kind"] = "practice"
            mod["chapters"].append(ch)
            q = None
            continue
        blocks = ch["blocks"]
        if line.startswith("? "):
            qid, prompt = line[2:].split(" | ", 1)
            q = {"type": "q", "id": qid.strip(), "prompt": prompt.strip(), "options": []}
            blocks.append(q)
            continue
        if q is not None:
            m = re.match(r"^([A-E])\) (.*)$", line)
            if line.startswith("! "):
                ins, pick = line[2:].rsplit(" | ", 1)
                q["instruction"], q["pick"] = ins, int(pick)
                continue
            if m:
                opt = {"key": m.group(1), "text": m.group(2), "explanation": ""}
                q["options"].append(opt)
                continue
            if line.startswith("=> "):
                opt["explanation"] = line[3:].replace(" // ", "\n\n")
                continue
            if line.startswith("* "):
                q["takeaway"] = line[2:]
                continue
            q = None
        m = re.match(r"^\[\[beeld: ([a-z0-9-]+)\]\]$", line)
        if m:
            blocks.append({"type": "visual", "name": m.group(1)})
        elif line.startswith("#### "):
            blocks.append({"type": "sub", "text": line[5:]})
        elif line.startswith("### + "):
            blocks.append({"type": "h", "text": line[6:], "extra": True})
        elif line.startswith("### "):
            blocks.append({"type": "h", "text": line[4:]})
        elif line.startswith("- "):
            if blocks and blocks[-1]["type"] == "list":
                blocks[-1]["items"].append(md2h(line[2:]))
            else:
                blocks.append({"type": "list", "items": [md2h(line[2:])]})
        else:
            blocks.append({"type": "p", "html": md2h(line)})
    return mod


if __name__ == "__main__":
    cmd, src, dst = sys.argv[1:4]
    if cmd == "naar-tekst":
        open(dst, "w", encoding="utf-8").write(to_text(json.load(open(src, encoding="utf-8"))))
    else:
        json.dump(to_json(open(src, encoding="utf-8").read()), open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
