#!/usr/bin/env python3
"""Contract-level smoke tests; uses only an in-memory synthetic SQLite database."""
import base64
import json
import sqlite3


def main():
    blob = b"\x00NORYX\xff"
    snapshot = {
        "schema": "noryx.full.v3",
        "version": 3,
        "customers": [{"id": 7, "name": "Synthetic"}],
        "debts": [{"id": 11, "customerId": 7, "amount": 12.5}],
        "payments": [],
        "invoices": [],
        "financeEntries": [],
        "paymentMethods": [],
        "settings": {},
        "tradeRecords": [],
        "blob": {"__type": "blob", "encoding": "base64", "data": base64.b64encode(blob).decode()},
    }
    assert snapshot["schema"] == "noryx.full.v3"
    assert base64.b64decode(snapshot["blob"]["data"]) == blob

    con = sqlite3.connect(":memory:")
    con.executescript("""
        CREATE TABLE customers(id INTEGER PRIMARY KEY, userId TEXT, name TEXT);
        CREATE TABLE debts(id INTEGER PRIMARY KEY, userId TEXT, customerId INTEGER, amount REAL);
    """)
    con.execute("INSERT INTO customers VALUES (1, 'u', 'before')")
    con.execute("INSERT INTO debts VALUES (2, 'u', 1, 3.0)")
    con.commit()
    before = (
        con.execute("SELECT * FROM customers").fetchall(),
        con.execute("SELECT * FROM debts").fetchall(),
    )
    try:
        con.execute("BEGIN")
        con.execute("DELETE FROM debts WHERE userId='u'")
        con.execute("DELETE FROM customers WHERE userId='u'")
        con.execute("INSERT INTO customers VALUES (3, 'u', 'new')")
        raise RuntimeError("injected failure")
    except RuntimeError:
        con.rollback()
    after = (
        con.execute("SELECT * FROM customers").fetchall(),
        con.execute("SELECT * FROM debts").fetchall(),
    )
    assert after == before, (before, after)
    print("synthetic snapshot/BLOB/rollback contract: PASS")


if __name__ == "__main__":
    main()
