#!/usr/bin/env python3
"""Regenerate learn-refs.js from the chapter markdown.

Pulls every markdown table out of chapters/*.md and emits them as pre-rendered HTML
grouped by quiz topic slug, so the Learn tab's cheat sheets stay in sync with the
reading material. Run from the app directory:  python3 scripts/build-refs.py
"""
import re, glob, os, json

CH2TOPIC = {
 "02-Resource-Hierarchy":"resource-hierarchy","03-IAM-Fundamentals":"iam","04-APIs-and-Quotas":"apis-quotas-billing",
 "05-Service-Accounts":"service-accounts","06-Billing":"apis-quotas-billing","07-GCP-Interfaces":"gcp-interfaces",
 "08-App-Engine":"app-engine","09-Cloud-Run-and-Functions":"cloud-run-functions","10-Managed-Databases":"managed-databases",
 "11-AlloyDB-Bigtable-FileStorage":"bigtable-alloydb-storage","12-BigQuery-Firebase-PubSub":"bigquery-pubsub",
 "13-Block-Storage":"block-storage","14-Compute-Engine-VM-Config":"compute-engine",
 "15-Instance-Templates-and-Groups":"instance-groups","16-Load-Balancing":"load-balancing","17-VM-Manager":"vm-manager-access",
 "18-GKE-Fundamentals":"gke-kubernetes","19-Kubernetes-Core-Concepts":"gke-kubernetes","20-VPC-Networking":"vpc-networking",
 "21-Infrastructure-as-Code":"infrastructure-as-code","22-Compute-Access-and-Disk-Management":"vm-manager-access",
 "23-Cloud-Storage":"cloud-storage","24-Cloud-Operations-Suite":"cloud-operations",
 "25-Cloud-Identity-and-IAM-Operations":"cloud-identity-iam-ops","26-Data-Analytics-and-ETL-Services":"data-analytics-etl",
 "27-Advanced-Networking-and-Connectivity":"advanced-networking","28-Compute-Hardening-and-Specialized-Instances":"compute-hardening",
 "29-Specialized-Platform-Services":"specialized-platform","30-Predefined-IAM-Role-Reference":"iam",
 "31-gcloud-CLI-and-Command-Reference":"gcp-interfaces","32-Reliability-DR-and-Deployment-Strategies":"instance-groups",
 "33-Security-and-Governance-Services":"iam","01-Course-and-Exam-Overview":"gcp-interfaces","00-Executive-Summary":"gcp-interfaces",
}

def inline(x):
    x = re.sub(r'`([^`]+)`', r'<code>\1</code>', x)
    x = re.sub(r'\*\*([^*]+)\*\*', r'<b>\1</b>', x)
    x = re.sub(r'\[\[([^\]|]+)\|([^\]]+)\]\]', r'\2', x)
    x = re.sub(r'\[\[([^\]]+)\]\]', r'\1', x)
    x = re.sub(r'\*([^*]+)\*', r'<i>\1</i>', x)
    return x

def md2html(block):
    rows = [r for r in block.split('\n') if r.strip().startswith('|')]
    if len(rows) < 2:
        return ''
    cells = lambda r: [c.strip() for c in r.strip().strip('|').split('|')]
    head = cells(rows[0]); body = [cells(r) for r in rows[2:]]
    h = '<tr>' + ''.join(f'<th>{inline(c)}</th>' for c in head) + '</tr>'
    b = ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in body)
    return f'<table class="ref-table"><thead>{h}</thead><tbody>{b}</tbody></table>'

def main():
    out = []
    for f in sorted(glob.glob('chapters/*.md')):
        slug = os.path.basename(f)[:-3]
        lines = open(f, encoding='utf-8').read().split('\n')
        i, heading = 0, None
        while i < len(lines):
            L = lines[i]
            if L.startswith('##'):
                heading = L.lstrip('#').strip()
            if L.strip().startswith('|') and i+1 < len(lines) and re.match(r'^\|[\s:\-|]+\|$', lines[i+1].strip()):
                blk = [L]; j = i+1
                while j < len(lines) and lines[j].strip().startswith('|'):
                    blk.append(lines[j]); j += 1
                html = md2html('\n'.join(blk))
                if html:
                    out.append({"t": CH2TOPIC.get(slug, "gcp-interfaces"), "c": slug,
                                "s": heading or slug, "h": html})
                i = j; continue
            i += 1
    with open('learn-refs.js', 'w', encoding='utf-8') as fh:
        fh.write("/* Auto-generated from chapters/*.md — tables only, zero prose.\n"
                 "   Regenerate with scripts/build-refs.py after editing chapters. */\n")
        fh.write("const REF_TABLES = " + json.dumps(out, ensure_ascii=False, indent=0) + ";\n")
    print(f"wrote learn-refs.js with {len(out)} tables")

if __name__ == "__main__":
    main()
