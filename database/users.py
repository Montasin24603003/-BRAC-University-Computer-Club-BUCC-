import sqlite3

DATABASE="medvision.db"

def create_users():

    conn=sqlite3.connect(DATABASE)

    cur=conn.cursor()

    cur.execute("""

    CREATE TABLE IF NOT EXISTS users(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        fullname TEXT,

        email TEXT UNIQUE,

        password TEXT

    )

    """)

    conn.commit()

    conn.close()

create_users()