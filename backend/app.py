import os
import uuid
import json
import math
from datetime import datetime, timedelta
from functools import wraps
from werkzeug.utils import secure_filename
import jwt
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flask_mysqldb import MySQL

app = Flask(__name__)
CORS(app, supports_credentials=True)
bcrypt = Bcrypt(app)

# Configuration
app.config['MYSQL_HOST'] = 'localhost'
app.config['MYSQL_USER'] = 'root'
app.config['MYSQL_PASSWORD'] = 'Pavi@2006'
app.config['MYSQL_DB'] = 'urbanresolve'
app.config['MYSQL_CURSORCLASS'] = 'DictCursor'
app.config['SECRET_KEY'] = 'your-secret-key-here-change-this-for-production'
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024

# Allowed file extensions
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'mp4', 'mov', 'avi'}

mysql = MySQL(app)

# Ensure upload folder exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs(os.path.join(app.config['UPLOAD_FOLDER'], 'photos'), exist_ok=True)
os.makedirs(os.path.join(app.config['UPLOAD_FOLDER'], 'videos'), exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def get_priority(category):
    priority_map = {
        'drainage': 'high',
        'pothole': 'high',
        'garbage': 'medium',
        'streetlight': 'medium',
        'water_leakage': 'medium',
        'other': 'low'
    }
    return priority_map.get(category, 'low')

def calculate_distance(lat1, lon1, lat2, lon2):
    """Calculate distance between two coordinates in meters"""
    R = 6371000  # Earth's radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    
    a = math.sin(delta_phi/2) * math.sin(delta_phi/2) + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda/2) * math.sin(delta_lambda/2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    
    return R * c

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        try:
            token = token.split(' ')[1]
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            cur = mysql.connection.cursor()
            cur.execute("SELECT * FROM users WHERE id = %s", (data['user_id'],))
            current_user = cur.fetchone()
            cur.close()
        except Exception as e:
            print(f"Token error: {str(e)}")
            return jsonify({'message': 'Token is invalid!'}), 401
        return f(current_user, *args, **kwargs)
    return decorated

# ==================== SERVE UPLOADED FILES ====================
@app.route('/uploads/<path:filename>')
def uploaded_file(filename):
    """Serve uploaded files (images and videos)"""
    try:
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)
    except Exception as e:
        print(f"Error serving file: {str(e)}")
        return jsonify({'message': 'File not found'}), 404

# ==================== REGISTER ENDPOINT ====================
@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        name = data.get('name')
        email = data.get('email')
        phone = data.get('phone', '')
        password = data.get('password')
        location = data.get('location', '')
        
        if not name or not email or not password:
            return jsonify({'message': 'Name, email and password are required'}), 400
        
        cur = mysql.connection.cursor()
        cur.execute("SELECT * FROM users WHERE email = %s", (email,))
        if cur.fetchone():
            cur.close()
            return jsonify({'message': 'Email already registered'}), 400
        
        hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
        cur.execute("""
            INSERT INTO users (name, email, phone, password_hash, location, role)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (name, email, phone, hashed_password, location, 'user'))
        
        mysql.connection.commit()
        cur.close()
        return jsonify({'message': 'User created successfully'}), 201
    except Exception as e:
        print(f"Registration error: {str(e)}")
        return jsonify({'message': 'Registration failed'}), 500

# ==================== LOGIN ENDPOINT ====================
@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        cur = mysql.connection.cursor()
        cur.execute("SELECT * FROM users WHERE email = %s", (email,))
        user = cur.fetchone()
        cur.close()
        
        if not user or not bcrypt.check_password_hash(user['password_hash'], password):
            return jsonify({'message': 'Invalid credentials'}), 401
        
        # Create token with user role
        token = jwt.encode({
            'user_id': user['id'],
            'role': user['role'],
            'exp': datetime.utcnow() + timedelta(days=1)
        }, app.config['SECRET_KEY'])
        
        return jsonify({
            'token': token,
            'user': {
                'id': user['id'],
                'name': user['name'],
                'email': user['email'],
                'role': user['role']
            }
        })
    except Exception as e:
        print(f"Login error: {str(e)}")
        return jsonify({'message': 'Login failed'}), 500

# ==================== VERIFY TOKEN ENDPOINT ====================
@app.route('/api/verify-token', methods=['GET'])
@token_required
def verify_token(current_user):
    """Verify if token is valid and return user info"""
    return jsonify({
        'user': {
            'id': current_user['id'],
            'name': current_user['name'],
            'email': current_user['email'],
            'role': current_user['role']
        }
    })

# ==================== GET USER PROFILE ====================
@app.route('/api/user/profile', methods=['GET'])
@token_required
def get_profile(current_user):
    try:
        cur = mysql.connection.cursor()
        cur.execute("SELECT id, name, email, phone, location, role, created_at FROM users WHERE id = %s", (current_user['id'],))
        user = cur.fetchone()
        cur.close()
        
        if user:
            return jsonify({
                'name': user['name'],
                'email': user['email'],
                'phone': user['phone'],
                'location': user['location'],
                'role': user['role'],
                'memberSince': user['created_at'].strftime('%B %Y') if user['created_at'] else 'January 2024'
            }), 200
        else:
            return jsonify({'message': 'User not found'}), 404
    except Exception as e:
        print(f"Error getting profile: {str(e)}")
        return jsonify({'message': 'Failed to get profile'}), 500

# ==================== UPDATE USER PROFILE ====================
@app.route('/api/user/profile', methods=['PUT'])
@token_required
def update_profile(current_user):
    try:
        data = request.get_json()
        name = data.get('name')
        email = data.get('email')
        phone = data.get('phone')
        location = data.get('location')
        
        cur = mysql.connection.cursor()
        
        # Check if email already exists for another user
        if email and email != current_user['email']:
            cur.execute("SELECT * FROM users WHERE email = %s AND id != %s", (email, current_user['id']))
            if cur.fetchone():
                cur.close()
                return jsonify({'message': 'Email already in use'}), 400
        
        # Update user profile
        cur.execute("""
            UPDATE users 
            SET name = %s, email = %s, phone = %s, location = %s 
            WHERE id = %s
        """, (name, email, phone, location, current_user['id']))
        
        mysql.connection.commit()
        cur.close()
        
        return jsonify({'message': 'Profile updated successfully'}), 200
        
    except Exception as e:
        print(f"Error updating profile: {str(e)}")
        return jsonify({'message': 'Failed to update profile'}), 500

# ==================== GET ALL ISSUES ====================
@app.route('/api/issues', methods=['GET'])
@token_required
def get_issues(current_user):
    try:
        cur = mysql.connection.cursor()
        if current_user['role'] == 'admin':
            cur.execute("""
                SELECT i.*, u.name as user_name 
                FROM issues i 
                JOIN users u ON i.user_id = u.id 
                ORDER BY i.created_at DESC
            """)
        else:
            cur.execute("""
                SELECT i.*, u.name as user_name 
                FROM issues i 
                JOIN users u ON i.user_id = u.id 
                WHERE i.user_id = %s 
                ORDER BY i.created_at DESC
            """, (current_user['id'],))
        
        issues = cur.fetchall()
        for issue in issues:
            issue['media_paths'] = json.loads(issue['media_paths']) if issue['media_paths'] else []
        cur.close()
        return jsonify(issues)
    except Exception as e:
        print(f"Error fetching issues: {str(e)}")
        return jsonify([])

# ==================== CREATE ISSUE ====================
@app.route('/api/issues', methods=['POST'])
@token_required
def create_issue(current_user):
    try:
        title = request.form.get('title')
        category = request.form.get('category')
        description = request.form.get('description')
        latitude = request.form.get('latitude')
        longitude = request.form.get('longitude')
        location_text = request.form.get('location_text')
        
        # Validate required fields
        if not title or not category or not description:
            return jsonify({'message': 'Title, category and description are required'}), 400
        
        # Handle file uploads
        media_files = request.files.getlist('media')
        media_paths = []
        
        for file in media_files:
            if file and allowed_file(file.filename):
                filename = secure_filename(file.filename)
                unique_filename = f"{uuid.uuid4()}_{filename}"
                
                if filename.rsplit('.', 1)[1].lower() in {'mp4', 'mov', 'avi'}:
                    subfolder = 'videos'
                else:
                    subfolder = 'photos'
                
                file_path = os.path.join(subfolder, unique_filename)
                full_path = os.path.join(app.config['UPLOAD_FOLDER'], file_path)
                file.save(full_path)
                media_paths.append(file_path)
                print(f"File saved: {full_path}")
        
        priority = get_priority(category)
        
        cur = mysql.connection.cursor()
        cur.execute("""
            INSERT INTO issues (user_id, title, category, description, latitude, longitude, 
                              location_text, media_paths, priority, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (current_user['id'], title, category, description, latitude, longitude,
              location_text, json.dumps(media_paths), priority, 'pending'))
        
        mysql.connection.commit()
        issue_id = cur.lastrowid
        cur.close()
        
        return jsonify({'message': 'Issue created successfully', 'issue_id': issue_id}), 201
        
    except Exception as e:
        print(f"Error creating issue: {str(e)}")
        return jsonify({'message': f'Failed to create issue: {str(e)}'}), 500

# ==================== UPDATE ISSUE STATUS ====================
@app.route('/api/issues/<int:issue_id>/status', methods=['PUT'])
@token_required
def update_status(current_user, issue_id):
    if current_user['role'] != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    
    try:
        data = request.get_json()
        new_status = data.get('status')
        
        if new_status not in ['pending', 'in_progress', 'resolved']:
            return jsonify({'message': 'Invalid status'}), 400
        
        cur = mysql.connection.cursor()
        cur.execute("UPDATE issues SET status = %s WHERE id = %s", (new_status, issue_id))
        mysql.connection.commit()
        cur.close()
        
        return jsonify({'message': 'Status updated successfully'})
    except Exception as e:
        print(f"Error updating status: {str(e)}")
        return jsonify({'message': 'Failed to update status'}), 500

# ==================== GET SINGLE ISSUE ====================
@app.route('/api/issues/<int:issue_id>', methods=['GET'])
@token_required
def get_issue(current_user, issue_id):
    try:
        cur = mysql.connection.cursor()
        cur.execute("""
            SELECT i.*, u.name as user_name, u.email as user_email 
            FROM issues i 
            JOIN users u ON i.user_id = u.id 
            WHERE i.id = %s
        """, (issue_id,))
        
        issue = cur.fetchone()
        if issue:
            issue['media_paths'] = json.loads(issue['media_paths']) if issue['media_paths'] else []
            
            # Get comments
            cur.execute("""
                SELECT c.*, u.name as user_name 
                FROM comments c 
                JOIN users u ON c.user_id = u.id 
                WHERE c.issue_id = %s 
                ORDER BY c.created_at DESC
            """, (issue_id,))
            issue['comments'] = cur.fetchall()
            
            # Get likes count
            cur.execute("SELECT COUNT(*) as count FROM likes WHERE issue_id = %s", (issue_id,))
            issue['likes_count'] = cur.fetchone()['count']
            
            # Check if user liked
            cur.execute("SELECT * FROM likes WHERE issue_id = %s AND user_id = %s", 
                       (issue_id, current_user['id']))
            issue['user_liked'] = cur.fetchone() is not None
        
        cur.close()
        return jsonify(issue)
    except Exception as e:
        print(f"Error getting issue: {str(e)}")
        return jsonify({'message': 'Issue not found'}), 404

# ==================== LIKE/UNLIKE ISSUE ====================
@app.route('/api/issues/<int:issue_id>/like', methods=['POST'])
@token_required
def toggle_like(current_user, issue_id):
    try:
        cur = mysql.connection.cursor()
        cur.execute("SELECT * FROM likes WHERE issue_id = %s AND user_id = %s", 
                   (issue_id, current_user['id']))
        
        if cur.fetchone():
            cur.execute("DELETE FROM likes WHERE issue_id = %s AND user_id = %s", 
                       (issue_id, current_user['id']))
            liked = False
        else:
            cur.execute("INSERT INTO likes (issue_id, user_id) VALUES (%s, %s)", 
                       (issue_id, current_user['id']))
            liked = True
        
        mysql.connection.commit()
        cur.execute("SELECT COUNT(*) as count FROM likes WHERE issue_id = %s", (issue_id,))
        count = cur.fetchone()['count']
        cur.close()
        
        return jsonify({'liked': liked, 'count': count})
    except Exception as e:
        print(f"Error toggling like: {str(e)}")
        return jsonify({'message': 'Failed to toggle like'}), 500

# ==================== ADD COMMENT ====================
@app.route('/api/issues/<int:issue_id>/comments', methods=['POST'])
@token_required
def add_comment(current_user, issue_id):
    try:
        data = request.get_json()
        comment = data.get('comment')
        
        if not comment or not comment.strip():
            return jsonify({'message': 'Comment cannot be empty'}), 400
        
        cur = mysql.connection.cursor()
        cur.execute("""
            INSERT INTO comments (issue_id, user_id, comment) 
            VALUES (%s, %s, %s)
        """, (issue_id, current_user['id'], comment.strip()))
        mysql.connection.commit()
        comment_id = cur.lastrowid
        
        cur.execute("""
            SELECT c.*, u.name as user_name 
            FROM comments c 
            JOIN users u ON c.user_id = u.id 
            WHERE c.id = %s
        """, (comment_id,))
        new_comment = cur.fetchone()
        cur.close()
        
        return jsonify(new_comment), 201
    except Exception as e:
        print(f"Error adding comment: {str(e)}")
        return jsonify({'message': 'Failed to add comment'}), 500

# ==================== ADMIN STATS ====================
@app.route('/api/admin/stats', methods=['GET'])
@token_required
def get_admin_stats(current_user):
    if current_user['role'] != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    
    try:
        cur = mysql.connection.cursor()
        
        cur.execute("SELECT status, COUNT(*) as count FROM issues GROUP BY status")
        status_counts = {row['status']: row['count'] for row in cur.fetchall()}
        
        cur.execute("SELECT priority, COUNT(*) as count FROM issues GROUP BY priority")
        priority_counts = {row['priority']: row['count'] for row in cur.fetchall()}
        
        cur.execute("SELECT category, COUNT(*) as count FROM issues GROUP BY category")
        category_counts = {row['category']: row['count'] for row in cur.fetchall()}
        
        cur.execute("SELECT COUNT(*) as count FROM users WHERE role = 'user'")
        total_users = cur.fetchone()['count']
        
        cur.close()
        
        return jsonify({
            'status_counts': status_counts,
            'priority_counts': priority_counts,
            'category_counts': category_counts,
            'total_users': total_users,
            'total_issues': sum(status_counts.values())
        })
    except Exception as e:
        print(f"Error getting stats: {str(e)}")
        return jsonify({'message': 'Failed to fetch stats'}), 500

# ==================== ADMIN USERS ====================
@app.route('/api/admin/users', methods=['GET'])
@token_required
def get_users(current_user):
    if current_user['role'] != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    
    try:
        cur = mysql.connection.cursor()
        cur.execute("""
            SELECT id, name, email, phone, location, role, created_at 
            FROM users 
            ORDER BY created_at DESC
        """)
        users = cur.fetchall()
        cur.close()
        return jsonify(users)
    except Exception as e:
        print(f"Error getting users: {str(e)}")
        return jsonify([])

# ==================== DELETE USER (Admin only) ====================
@app.route('/api/admin/users/<int:user_id>', methods=['DELETE'])
@token_required
def delete_user(current_user, user_id):
    if current_user['role'] != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    
    try:
        # Don't allow admin to delete themselves
        if current_user['id'] == user_id:
            return jsonify({'message': 'Cannot delete your own account'}), 400
        
        cur = mysql.connection.cursor()
        
        # Check if user exists
        cur.execute("SELECT * FROM users WHERE id = %s", (user_id,))
        user_to_delete = cur.fetchone()
        
        if not user_to_delete:
            cur.close()
            return jsonify({'message': 'User not found'}), 404
        
        # Delete user (cascade will delete their issues, comments, likes)
        cur.execute("DELETE FROM users WHERE id = %s", (user_id,))
        mysql.connection.commit()
        cur.close()
        
        print(f"✅ Admin {current_user['name']} deleted user: {user_to_delete['name']} ({user_to_delete['email']})")
        return jsonify({'message': 'User deleted successfully'}), 200
        
    except Exception as e:
        print(f"Error deleting user: {str(e)}")
        return jsonify({'message': f'Failed to delete user: {str(e)}'}), 500

# ==================== NEARBY ISSUES ====================
@app.route('/api/nearby-issues', methods=['GET'])
@token_required
def get_nearby_issues(current_user):
    try:
        lat = float(request.args.get('lat'))
        lng = float(request.args.get('lng'))
        radius = float(request.args.get('radius', 5000))
        
        print(f"Getting nearby issues for lat={lat}, lng={lng}, radius={radius}")
        
        cur = mysql.connection.cursor()
        cur.execute("""
            SELECT i.*, u.name as user_name 
            FROM issues i 
            JOIN users u ON i.user_id = u.id 
            WHERE i.status != 'resolved' 
            AND i.latitude IS NOT NULL 
            AND i.longitude IS NOT NULL
        """)
        all_issues = cur.fetchall()
        cur.close()
        
        nearby = []
        for issue in all_issues:
            try:
                distance = calculate_distance(
                    lat, lng, 
                    float(issue['latitude']), 
                    float(issue['longitude'])
                )
                if distance <= radius:
                    issue_copy = dict(issue)
                    issue_copy['distance'] = round(distance, 2)
                    issue_copy['media_paths'] = json.loads(issue_copy['media_paths']) if issue_copy['media_paths'] else []
                    nearby.append(issue_copy)
            except Exception as e:
                print(f"Error calculating distance for issue {issue.get('id', 'unknown')}: {str(e)}")
                continue
        
        nearby.sort(key=lambda x: x['distance'])
        print(f"Found {len(nearby)} nearby issues")
        return jsonify(nearby)
        
    except Exception as e:
        print(f"Error getting nearby issues: {str(e)}")
        return jsonify([])

# ==================== CHECK DUPLICATE ====================
@app.route('/api/issues/check-duplicate', methods=['POST'])
@token_required
def check_duplicate(current_user):
    try:
        data = request.get_json()
        category = data.get('category')
        latitude = data.get('latitude')
        longitude = data.get('longitude')
        
        print(f"Checking duplicates for category={category}, lat={latitude}, lng={longitude}")
        
        if not latitude or not longitude:
            return jsonify({'has_duplicates': False, 'duplicates': []})
        
        cur = mysql.connection.cursor()
        cur.execute("""
            SELECT id, title, latitude, longitude, status, created_at
            FROM issues 
            WHERE category = %s 
            AND status != 'resolved'
            AND latitude IS NOT NULL 
            AND longitude IS NOT NULL
        """, (category,))
        
        all_similar_issues = cur.fetchall()
        cur.close()
        
        nearby_issues = []
        for issue in all_similar_issues:
            try:
                distance = calculate_distance(
                    float(latitude), float(longitude),
                    float(issue['latitude']), float(issue['longitude'])
                )
                if distance <= 100:
                    nearby_issues.append({
                        'id': issue['id'],
                        'title': issue['title'],
                        'distance': round(distance, 2)
                    })
            except Exception as e:
                print(f"Error calculating distance for duplicate check: {str(e)}")
                continue
        
        print(f"Found {len(nearby_issues)} duplicate issues nearby")
        
        return jsonify({
            'has_duplicates': len(nearby_issues) > 0,
            'duplicates': nearby_issues
        })
        
    except Exception as e:
        print(f"Error checking duplicate: {str(e)}")
        return jsonify({'has_duplicates': False, 'duplicates': []})

if __name__ == '__main__':
    app.run(debug=True, port=5000)