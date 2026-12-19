"""Faithful Python port of SyncMutationRepository.replaceTradeRecords (new merge)
used to verify the behaviour offline with sqlite3."""
import json, sqlite3, time, uuid

def canon(text):
    try:
        return json.dumps(json.loads(text), sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    except Exception:
        return text

def pos(o, k):
    v = o.get(k)
    try:
        v = int(v)
    except Exception:
        return None
    return v if v > 0 else None

def setup():
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE trade_records(id INTEGER PRIMARY KEY, userId, entityType, recordId, payload, createdAt, modifiedAt, deletedAt, UNIQUE(userId,entityType,recordId))")
    db.execute("CREATE TABLE sync_outbox(eventId PRIMARY KEY, uid, entityType, operation, recordSyncId, payloadJson, modifiedAt, state DEFAULT 'pending')")
    return db

def replace(db, uid, records, now=None):
    now = now or int(time.time() * 1000)
    changed = 0
    for r in records:
        e, rid = r.get("entityType", ""), str(r.get("recordId", ""))
        if not e or not rid:
            continue
        p = r.get("payload") or {}
        dele = pos(r, "deletedAt") or pos(p, "deletedAt")
        mod = pos(r, "modifiedAt") or pos(p, "modifiedAt") or now
        row = db.execute("SELECT payload,modifiedAt,deletedAt FROM trade_records WHERE userId=? AND entityType=? AND recordId=?", (uid, e, rid)).fetchone()
        eff = max(mod, dele or 0)
        if row:
            ep, em, ed = row[0] or "{}", row[1] or 0, row[2]
            if ((ed is not None) == (dele is not None)) and canon(ep) == canon(json.dumps(p)):
                continue
            if eff < em:
                continue
            if ed is not None and dele is None and mod <= em:
                continue
            db.execute("UPDATE trade_records SET payload=?,modifiedAt=?,deletedAt=? WHERE userId=? AND entityType=? AND recordId=?", (json.dumps(p), eff, dele, uid, e, rid))
            op = "DELETE" if dele else "UPDATE"
        else:
            db.execute("INSERT INTO trade_records(userId,entityType,recordId,payload,createdAt,modifiedAt,deletedAt) VALUES(?,?,?,?,?,?,?)", (uid, e, rid, json.dumps(p), pos(r, "createdAt") or now, eff, dele))
            op = "DELETE" if dele else "CREATE"
        key = f"{e}:{rid}"
        db.execute("UPDATE sync_outbox SET state='superseded' WHERE entityType='trade_record' AND recordSyncId=? AND state='pending'", (key,))
        db.execute("INSERT INTO sync_outbox(eventId,entityType,operation,recordSyncId,payloadJson,modifiedAt) VALUES(?,?,?,?,?,?)", (str(uuid.uuid4()), "trade_record", op, key, json.dumps(p), eff))
        changed += 1
    return changed

def native_rows(db, uid):
    """What Android.getTradeRecords returns."""
    return [dict(entityType=e, recordId=r, payload=json.loads(p), modifiedAt=m, deletedAt=d)
            for e, r, p, m, d in db.execute("SELECT entityType,recordId,payload,modifiedAt,deletedAt FROM trade_records WHERE userId=?", (uid,))]

def events(db):
    return db.execute("SELECT operation,recordSyncId,state FROM sync_outbox").fetchall()

ok = True
def check(name, cond):
    global ok
    ok &= bool(cond)
    print(("PASS " if cond else "FAIL ") + name)

U = "u1"
T0 = 1_764_000_000_000
# 45 records restored from the cloud (like user 2)
cloud = [dict(entityType=k, recordId=f"{k}_{i}", payload={"id": f"{k}_{i}", "name": f"n{i}", "qty": i, "modifiedAt": T0 + i}, modifiedAt=T0 + i, createdAt=T0)
         for i, k in enumerate(["products"] * 15 + ["sales"] * 15 + ["purchases"] * 15)]

# Scenario 1: restore done, then a stale page (empty cache) saves an empty snapshot
db = setup(); replace(db, U, cloud); db.execute("DELETE FROM sync_outbox")
replace(db, U, [])
check("empty stale snapshot keeps all 45 rows", len([r for r in native_rows(db, U) if not r["deletedAt"]]) == 45)
check("empty stale snapshot emits no events", events(db) == [])

# Scenario 2: stale page knows only 3 old products and adds one new sale
stale = [dict(cloud[i]) for i in range(3)]
new_sale = dict(entityType="sales", recordId="sales_new", payload={"id": "sales_new", "qty": 9}, modifiedAt=T0 + 10_000, createdAt=T0 + 10_000)
replace(db, U, stale + [new_sale])
ev = events(db)
check("partial snapshot keeps the 45 restored rows + new one", len([r for r in native_rows(db, U) if not r["deletedAt"]]) == 46)
check("partial snapshot emits exactly one CREATE and no DELETE", [e[0] for e in ev] == ["CREATE"])
db.execute("DELETE FROM sync_outbox")

# Scenario 3: full unchanged re-save (key order differs) -> no events
reordered = [dict(r, payload=dict(reversed(list(r["payload"].items())))) for r in native_rows(db, U)]
replace(db, U, reordered)
check("unchanged full re-save emits no events", events(db) == [])

# Scenario 4: real edit and real soft delete (deletedAt without modifiedAt bump, like trade-company.js)
rows = native_rows(db, U)
edit = dict(rows[0]); edit["payload"] = dict(edit["payload"], name="edited"); edit["modifiedAt"] = T0 + 20_000
dele = dict(rows[1]); dele["deletedAt"] = T0 + 20_001
replace(db, U, [edit, dele])
ops = sorted(e[0] for e in events(db))
check("real edit -> UPDATE, real delete -> DELETE", ops == ["DELETE", "UPDATE"])
check("deleted row is soft-deleted, not removed", db.execute("SELECT COUNT(*) FROM trade_records").fetchone()[0] == 46)
db.execute("DELETE FROM sync_outbox")

# Scenario 5: stale page tries to resurrect deleted row with its old version
old = dict(rows[1]); old.pop("deletedAt", None)
replace(db, U, [old])
check("stale copy cannot resurrect a deleted row", events(db) == [] and db.execute("SELECT deletedAt FROM trade_records WHERE recordId=?", (rows[1]["recordId"],)).fetchone()[0] is not None)

# Scenario 6: stale older version cannot overwrite newer content
older = dict(rows[0]); older["payload"] = dict(older["payload"], name="old"); older["modifiedAt"] = T0
replace(db, U, [older])
check("older version ignored", events(db) == [] and json.loads(db.execute("SELECT payload FROM trade_records WHERE recordId=?", (rows[0]["recordId"],)).fetchone()[0])["name"] == "edited")

# Scenario 7: two quick edits of the same record -> only the newest stays pending
e1 = dict(edit, payload=dict(edit["payload"], name="e1"), modifiedAt=T0 + 30_000)
e2 = dict(edit, payload=dict(edit["payload"], name="e2"), modifiedAt=T0 + 30_001)
replace(db, U, [e1]); replace(db, U, [e2])
st = [e[2] for e in events(db)]
check("older pending event superseded", st == ["superseded", "pending"])

print("\nALL PASS" if ok else "\nSOME FAILED")
