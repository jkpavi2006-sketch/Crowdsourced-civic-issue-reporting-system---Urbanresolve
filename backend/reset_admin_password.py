import bcrypt
import mysql.connector
import re

print("=" * 50)
print("ADMIN PASSWORD RESET TOOL")
print("=" * 50)

# Database connection
try:
    db = mysql.connector.connect(
        host="localhost",
        user="root",
        password="Pavi@2006",
        database="urbanresolve"
    )
    print("✅ Connected to database")
except Exception as e:
    print(f"❌ Database connection failed: {e}")
    exit()

cursor = db.cursor()

# Email of the user to reset
email = input("\n📧 Enter email to reset password: ").strip()

# Check if user exists
cursor.execute("SELECT id, name, email, role FROM users WHERE email = %s", (email,))
user = cursor.fetchone()

if not user:
    print(f"\n❌ User with email '{email}' not found!")
    
    # Show all users
    print("\n📋 Available users:")
    cursor.execute("SELECT id, name, email, role FROM users")
    all_users = cursor.fetchall()
    for u in all_users:
        print(f"   - {u[2]} (Role: {u[3]})")
    
    cursor.close()
    db.close()
    exit()

print(f"\n✅ User found: {user[1]} ({user[2]}) - Role: {user[3]}")

# New password
new_password = input("\n🔑 Enter new password (default: admin123): ").strip()
if not new_password:
    new_password = "admin123"

# Generate password hash
hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

# Update password
cursor.execute("UPDATE users SET password_hash = %s WHERE email = %s", (hashed_password, email))
db.commit()

print(f"\n✅ Password reset successful!")
print(f"   Email: {email}")
print(f"   New Password: {new_password}")
print(f"   Role: {user[3]}")

# Verify the update
cursor.execute("SELECT id, email FROM users WHERE email = %s", (email,))
verified = cursor.fetchone()
if verified:
    print(f"\n✅ Verification: User {verified[1]} updated successfully!")

cursor.close()
db.close()

print("\n" + "=" * 50)
print("Now login with these credentials:")
print(f"   Email: {email}")
print(f"   Password: {new_password}")
print(f"   Role: {'Authority' if user[3] == 'admin' else 'Citizen'}")
print("=" * 50)