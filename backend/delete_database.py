import mysql.connector

try:
    # Connect without selecting a database
    db = mysql.connector.connect(
        host="localhost",
        user="root",
        password="Pavi@2006"
    )
    
    cursor = db.cursor()
    
    # Drop the database if it exists
    cursor.execute("DROP DATABASE IF EXISTS urbanresolve")
    print("✅ Database 'urbanresolve' deleted successfully!")
    
    cursor.close()
    db.close()
    
except Exception as e:
    print(f"❌ Error: {e}")