from flask import *
import pymysql
from flask_cors import CORS
import pymysql.cursors
import os
import requests
import datetime
import base64
from requests.auth import HTTPBasicAuth

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'static/images'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# DATABASE CONNECTION
def get_connection():
    return pymysql.connect(
        user='root',
        host='localhost',
        password='', 
        database='sokoplus',
        cursorclass=pymysql.cursors.DictCursor
    )


# ===================== AUTH =====================

@app.route("/api/signup", methods=['POST'])
def signup():
    username = request.form['username']
    email    = request.form['email']
    phone    = request.form['phone']
    password = request.form['password']
    role     = request.form.get('role', 'user')

    connection = get_connection()
    cursor     = connection.cursor()

    sql = "INSERT INTO users(username, email, phone, password, role) VALUES(%s,%s,%s,%s,%s)"
    cursor.execute(sql, (username, email, phone, password, role))
    connection.commit()

    return jsonify({'message': 'Account created successfully!'})


@app.route("/api/signin", methods=['POST'])
def signin():
    email    = request.form['email']
    password = request.form['password']

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("SELECT * FROM users WHERE email=%s AND password=%s", (email, password))
    user = cursor.fetchone()

    if not user:
        return jsonify({'message': 'Login Failed. Check your email and password.'})

    return jsonify({'message': 'Login Success', 'user': user})


# ===================== USERS =====================

@app.route("/api/get_users")
def get_users():
    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("SELECT id, username, email, phone, role, created_at FROM users")
    return jsonify(cursor.fetchall())


@app.route("/api/delete_user", methods=['POST'])
def delete_user():
    user_id = request.form['user_id']

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("DELETE FROM users WHERE id=%s", (user_id,))
    connection.commit()

    return jsonify({'message': 'User removed'})


# ===================== PRODUCTS =====================

@app.route("/api/add_product", methods=['POST'])
def add_product():
    product_name        = request.form['product_name']
    product_description = request.form['product_description']
    product_cost        = request.form['product_cost']
    category            = request.form.get('category', '')
    photo               = request.files['product_photo']

    filename   = photo.filename
    photo_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    photo.save(photo_path)

    connection = get_connection()
    cursor     = connection.cursor()

    sql = """INSERT INTO product_details(product_name, product_description, product_cost, category, product_photo) 
             VALUES(%s,%s,%s,%s,%s)"""
    cursor.execute(sql, (product_name, product_description, product_cost, category, filename))
    connection.commit()

    return jsonify({'message': 'Product added successfully'})


@app.route("/api/get_products")
def get_products():
    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("SELECT * FROM product_details")
    return jsonify(cursor.fetchall())


@app.route("/api/get_single_product")
def get_single_product():
    product_id = request.args.get('product_id')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("SELECT * FROM product_details WHERE id=%s", (product_id,))
    return jsonify(cursor.fetchone())


@app.route("/api/update_product", methods=['POST'])
def update_product():
    product_id          = request.form['product_id']
    product_name        = request.form['product_name']
    product_description = request.form['product_description']
    product_cost        = request.form['product_cost']
    category            = request.form.get('category', '')

    connection = get_connection()
    cursor     = connection.cursor()

    # update photo only if a new one was uploaded
    if 'product_photo' in request.files and request.files['product_photo'].filename:
        photo      = request.files['product_photo']
        filename   = photo.filename
        photo_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        photo.save(photo_path)

        sql = """UPDATE product_details 
                 SET product_name=%s, product_description=%s, product_cost=%s, category=%s, product_photo=%s 
                 WHERE id=%s"""
        cursor.execute(sql, (product_name, product_description, product_cost, category, filename, product_id))
    else:
        sql = """UPDATE product_details 
                 SET product_name=%s, product_description=%s, product_cost=%s, category=%s 
                 WHERE id=%s"""
        cursor.execute(sql, (product_name, product_description, product_cost, category, product_id))

    connection.commit()
    return jsonify({'message': 'Product updated'})


@app.route("/api/delete_product", methods=['POST'])
def delete_product():
    product_id = request.form['product_id']

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("DELETE FROM product_details WHERE id=%s", (product_id,))
    connection.commit()

    return jsonify({'message': 'Product deleted'})


@app.route("/api/search_products")
def search_products():
    keyword = request.args.get('keyword', '')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute(
        "SELECT * FROM product_details WHERE product_name LIKE %s OR product_description LIKE %s",
        (f'%{keyword}%', f'%{keyword}%')
    )
    return jsonify(cursor.fetchall())


# ===================== SERVICES =====================

@app.route("/api/add_service", methods=['POST'])
def add_service():
    seller_id   = request.form['seller_id']
    title       = request.form['title']
    description = request.form['description']
    price       = request.form['price']
    category    = request.form.get('category', '')

    connection = get_connection()
    cursor     = connection.cursor()

    sql = "INSERT INTO services(seller_id, title, description, price, category) VALUES(%s,%s,%s,%s,%s)"
    cursor.execute(sql, (seller_id, title, description, price, category))
    connection.commit()

    return jsonify({'message': 'Service posted successfully'})


@app.route("/api/get_services")
def get_services():
    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("SELECT * FROM services")
    return jsonify(cursor.fetchall())


@app.route("/api/get_seller_services")
def get_seller_services():
    seller_id = request.args.get('seller_id')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("SELECT * FROM services WHERE seller_id=%s", (seller_id,))
    return jsonify(cursor.fetchall())


@app.route("/api/delete_service", methods=['POST'])
def delete_service():
    service_id = request.form['service_id']

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("DELETE FROM services WHERE id=%s", (service_id,))
    connection.commit()

    return jsonify({'message': 'Service deleted'})


# ===================== ORDERS =====================

@app.route("/api/create_order", methods=['POST'])
def create_order():
    user_id = request.form['user_id']

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("INSERT INTO orders(user_id, status) VALUES(%s, 'Pending')", (user_id,))
    connection.commit()

    order_id = cursor.lastrowid

    # notify buyer
    cursor.execute(
        "INSERT INTO notifications (user_id, type, title, body) VALUES (%s, 'Order', 'Order Placed', %s)",
        (user_id, f'Your order #{order_id} has been placed successfully.')
    )
    connection.commit()
    connection.close()

    return jsonify({'order_id': order_id})


@app.route("/api/add_order_item", methods=['POST'])
def add_order_item():
    order_id   = request.form['order_id']
    product_id = request.form['product_id']
    quantity   = request.form['quantity']

    connection = get_connection()
    cursor     = connection.cursor()

    # get product price
    cursor.execute("SELECT product_cost FROM product_details WHERE id=%s", (product_id,))
    product = cursor.fetchone()
    price   = product['product_cost'] if product else 0

    cursor.execute(
        "INSERT INTO order_items(order_id, product_id, quantity, price) VALUES(%s,%s,%s,%s)",
        (order_id, product_id, quantity, price)
    )

    # update order total
    cursor.execute(
        "UPDATE orders SET amount=(SELECT SUM(price*quantity) FROM order_items WHERE order_id=%s) WHERE id=%s",
        (order_id, order_id)
    )
    connection.commit()

    return jsonify({'message': 'Item added to order'})


@app.route("/api/get_orders")
def get_orders():
    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("SELECT * FROM orders ORDER BY id DESC")
    return jsonify(cursor.fetchall())


@app.route("/api/get_user_orders")
def get_user_orders():
    user_id = request.args.get('user_id')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("SELECT * FROM orders WHERE user_id=%s ORDER BY id DESC", (user_id,))
    return jsonify(cursor.fetchall())


@app.route("/api/track_order")
def track_order():
    order_id = request.args.get('order_id')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("SELECT * FROM orders WHERE id=%s", (order_id,))
    return jsonify(cursor.fetchone())


@app.route("/api/update_delivery", methods=['POST'])
def update_delivery():
    order_id = request.form['order_id']
    status   = request.form['status']

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("UPDATE orders SET status=%s WHERE id=%s", (status, order_id))
    connection.commit()

    return jsonify({'message': 'Delivery status updated'})


@app.route("/api/cancel_order", methods=['POST'])
def cancel_order():
    order_id = request.form['order_id']

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("UPDATE orders SET status='Cancelled' WHERE id=%s", (order_id,))
    connection.commit()

    return jsonify({'message': 'Order cancelled'})


# ===================== REVIEWS =====================

@app.route("/api/add_review", methods=['POST'])
def add_review():
    user_id    = request.form['user_id']
    service_id = request.form['service_id']
    rating     = request.form['rating']
    comment    = request.form['comment']

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute(
        "INSERT INTO reviews(user_id, service_id, rating, comment) VALUES(%s,%s,%s,%s)",
        (user_id, service_id, rating, comment)
    )
    connection.commit()

    return jsonify({'message': 'Review submitted successfully'})


@app.route("/api/get_reviews")
def get_reviews():
    service_id = request.args.get('service_id')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("SELECT * FROM reviews WHERE service_id=%s ORDER BY id DESC", (service_id,))
    return jsonify(cursor.fetchall())


# ===================== DASHBOARD =====================

@app.route("/api/dashboard")
def dashboard():
    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("SELECT COUNT(*) AS total FROM users")
    total_users = cursor.fetchone()['total']

    cursor.execute("SELECT COUNT(*) AS total FROM product_details")
    total_products = cursor.fetchone()['total']

    cursor.execute("SELECT COUNT(*) AS total FROM orders")
    total_orders = cursor.fetchone()['total']

    cursor.execute("SELECT COUNT(*) AS total FROM services")
    total_services = cursor.fetchone()['total']

    cursor.execute("SELECT COALESCE(SUM(amount),0) AS total FROM orders WHERE status='Paid'")
    total_revenue = float(cursor.fetchone()['total'])

    cursor.execute("SELECT status, COUNT(*) AS count FROM orders GROUP BY status")
    orders_by_status = cursor.fetchall()

    cursor.execute("SELECT * FROM orders ORDER BY id DESC LIMIT 10")
    recent_orders = cursor.fetchall()

    cursor.execute("""
        SELECT pd.product_name AS name, SUM(oi.quantity) AS sales
        FROM order_items oi
        JOIN product_details pd ON pd.id = oi.product_id
        GROUP BY oi.product_id, pd.product_name
        ORDER BY sales DESC
        LIMIT 10
    """)
    top_products = cursor.fetchall()

    return jsonify({
        'total_users':      total_users,
        'total_products':   total_products,
        'total_orders':     total_orders,
        'total_services':   total_services,
        'total_revenue':    total_revenue,
        'orders_by_status': orders_by_status,
        'recent_orders':    recent_orders,
        'top_products':     top_products,
    })


# ===================== MPESA =====================

@app.route('/api/mpesa_payment', methods=['POST'])
def mpesa_payment():
    amount   = request.form['amount']
    phone    = request.form['phone']
    order_id = request.form['order_id']

    consumer_key    = "YOUR_KEY"
    consumer_secret = "YOUR_SECRET"

    api_URL = "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials"
    r            = requests.get(api_URL, auth=HTTPBasicAuth(consumer_key, consumer_secret))
    access_token = "Bearer " + r.json()['access_token']

    timestamp = datetime.datetime.today().strftime('%Y%m%d%H%M%S')
    passkey   = 'YOUR_PASSKEY'
    shortcode = "174379"
    password  = base64.b64encode((shortcode + passkey + timestamp).encode()).decode()

    payload = {
        "BusinessShortCode": shortcode,
        "Password":          password,
        "Timestamp":         timestamp,
        "TransactionType":   "CustomerPayBillOnline",
        "Amount":            amount,
        "PartyA":            phone,
        "PartyB":            shortcode,
        "PhoneNumber":       phone,
        "CallBackURL":       "https://yourdomain/api/payment_callback",
        "AccountReference":  str(order_id),
        "TransactionDesc":   "Order Payment"
    }

    headers = {"Authorization": access_token}

    requests.post(
        "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
        json=payload,
        headers=headers
    )

    return jsonify({"message": "Check phone to complete payment"})


@app.route('/api/payment_callback', methods=['POST'])
def payment_callback():
    data = request.json

    try:
        order_id = data['Body']['stkCallback']['CallbackMetadata']['Item'][1]['Value']
    except:
        order_id = None

    if order_id:
        connection = get_connection()
        cursor     = connection.cursor()

        cursor.execute("UPDATE orders SET status='Paid' WHERE id=%s", (order_id,))
        connection.commit()

    return jsonify({"message": "Payment received"})




# ===================== CHAT =====================

@app.route("/api/get_contacts", methods=['GET'])
def get_contacts():
    user_id = request.args.get('user_id')

    connection = get_connection()
    cursor     = connection.cursor()

    # get all users except self, with their last message
    cursor.execute("""
        SELECT u.id, u.username, u.email, u.role,
               m.message   AS last_message,
               m.created_at AS last_time,
               SUM(CASE WHEN m.receiver_id = %s AND m.is_read = 0 THEN 1 ELSE 0 END) AS unread_count
        FROM users u
        LEFT JOIN messages m ON (
            (m.sender_id = u.id   AND m.receiver_id = %s) OR
            (m.sender_id = %s     AND m.receiver_id = u.id)
        )
        WHERE u.id != %s
        GROUP BY u.id, u.username, u.email, u.role, m.message, m.created_at
        ORDER BY last_time DESC
    """, (user_id, user_id, user_id, user_id))

    contacts = cursor.fetchall()
    con.close() if False else connection.close()
    return jsonify(contacts)


@app.route("/api/get_messages", methods=['GET'])
def get_messages():
    sender_id   = request.args.get('sender_id')
    receiver_id = request.args.get('receiver_id')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("""
        SELECT m.*, u.username AS sender_name
        FROM messages m
        JOIN users u ON u.id = m.sender_id
        WHERE (m.sender_id = %s AND m.receiver_id = %s)
           OR (m.sender_id = %s AND m.receiver_id = %s)
        ORDER BY m.created_at ASC
    """, (sender_id, receiver_id, receiver_id, sender_id))

    messages = cursor.fetchall()

    # mark messages as read
    cursor.execute("""
        UPDATE messages SET is_read = 1
        WHERE receiver_id = %s AND sender_id = %s AND is_read = 0
    """, (sender_id, receiver_id))

    connection.commit()
    connection.close()
    return jsonify(messages)


@app.route("/api/send_message", methods=['POST'])
def send_message():
    sender_id   = request.form['sender_id']
    receiver_id = request.form['receiver_id']
    message     = request.form['message']

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute(
        "INSERT INTO messages (sender_id, receiver_id, message) VALUES (%s, %s, %s)",
        (sender_id, receiver_id, message)
    )
    connection.commit()
    msg_id = cursor.lastrowid

    # fetch the inserted message to return it
    cursor.execute("SELECT * FROM messages WHERE id = %s", (msg_id,))
    new_msg = cursor.fetchone()
    connection.close()

    return jsonify({'message': 'Message sent', 'data': new_msg})


@app.route("/api/get_unread_count", methods=['GET'])
def get_unread_count():
    user_id = request.args.get('user_id')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute(
        "SELECT COUNT(*) AS count FROM messages WHERE receiver_id = %s AND is_read = 0",
        (user_id,)
    )
    result = cursor.fetchone()
    connection.close()

    return jsonify({'count': result['count']})





# ===================== PROFILE =====================

@app.route("/api/get_profile", methods=['GET'])
def get_profile():
    user_id = request.args.get('user_id')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute(
        "SELECT id, username, email, phone, role, profile_photo, bio, location, website, facebook, instagram, twitter, created_at FROM users WHERE id = %s",
        (user_id,)
    )
    user = cursor.fetchone()
    connection.close()

    return jsonify(user)


@app.route("/api/update_profile", methods=['POST'])
def update_profile():
    user_id   = request.form['user_id']
    bio       = request.form.get('bio', '')
    location  = request.form.get('location', '')
    website   = request.form.get('website', '')
    facebook  = request.form.get('facebook', '')
    instagram = request.form.get('instagram', '')
    twitter   = request.form.get('twitter', '')
    photo_filename = None

    # save profile photo if uploaded
    if 'profile_photo' in request.files:
        file = request.files['profile_photo']
        if file and file.filename:
            filename       = f"profile_{user_id}_{file.filename}"
            photo_path     = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(photo_path)
            photo_filename = filename

    connection = get_connection()
    cursor     = connection.cursor()

    if photo_filename:
        cursor.execute("""
            UPDATE users SET bio=%s, location=%s, website=%s,
            facebook=%s, instagram=%s, twitter=%s, profile_photo=%s
            WHERE id=%s
        """, (bio, location, website, facebook, instagram, twitter, photo_filename, user_id))
    else:
        cursor.execute("""
            UPDATE users SET bio=%s, location=%s, website=%s,
            facebook=%s, instagram=%s, twitter=%s
            WHERE id=%s
        """, (bio, location, website, facebook, instagram, twitter, user_id))

    connection.commit()
    connection.close()

    return jsonify({'message': 'Profile updated successfully'})

# ===================== NOTIFICATIONS =====================

@app.route("/api/get_notifications", methods=['GET'])
def get_notifications():
    user_id = request.args.get('user_id')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute(
        "SELECT * FROM notifications WHERE user_id = %s ORDER BY id DESC",
        (user_id,)
    )
    notifications = cursor.fetchall()
    connection.close()

    return jsonify(notifications)


@app.route("/api/add_notification", methods=['POST'])
def add_notification():
    user_id = request.form['user_id']
    type_   = request.form.get('type', 'Order')
    title   = request.form['title']
    body    = request.form.get('body', '')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute(
        "INSERT INTO notifications (user_id, type, title, body) VALUES (%s, %s, %s, %s)",
        (user_id, type_, title, body)
    )
    connection.commit()
    connection.close()

    return jsonify({'message': 'Notification sent'})


@app.route("/api/mark_notifications_read", methods=['POST'])
def mark_notifications_read():
    user_id = request.form['user_id']

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute(
        "UPDATE notifications SET is_read = 1 WHERE user_id = %s",
        (user_id,)
    )
    connection.commit()
    connection.close()

    return jsonify({'message': 'All marked as read'})


@app.route("/api/delete_notification", methods=['POST'])
def delete_notification():
    notification_id = request.form['notification_id']

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("DELETE FROM notifications WHERE id = %s", (notification_id,))
    connection.commit()
    connection.close()

    return jsonify({'message': 'Notification deleted'})



# ===================== ORDER ITEMS =====================

@app.route("/api/get_order_items", methods=['GET'])
def get_order_items():
    order_id = request.args.get('order_id')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("""
        SELECT oi.*, pd.product_name, pd.product_photo
        FROM order_items oi
        LEFT JOIN product_details pd ON pd.id = oi.product_id
        WHERE oi.order_id = %s
    """, (order_id,))
    items = cursor.fetchall()
    connection.close()

    return jsonify(items)


# ===================== SELLER VERIFICATION =====================

@app.route("/api/update_seller_status", methods=['POST'])
def update_seller_status():
    user_id = request.form['user_id']
    status  = request.form['status']

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute(
        "UPDATE users SET seller_status = %s WHERE id = %s",
        (status, user_id)
    )
    connection.commit()

    # notify the seller
    msg = "Your seller account has been approved! You can now list products." if status == "approved" else "Your seller application was not approved. Contact support for details."
    cursor.execute(
        "INSERT INTO notifications (user_id, type, title, body) VALUES (%s, 'User', %s, %s)",
        (user_id, f"Seller Account {status.title()}", msg)
    )
    connection.commit()
    connection.close()

    return jsonify({'message': f'Seller {status}'})


# ===================== REPORTS =====================

@app.route("/api/submit_report", methods=['POST'])
def submit_report():
    reporter_id   = request.form['reporter_id']
    reported_id   = request.form['reported_id']
    reported_type = request.form['reported_type']
    reason        = request.form['reason']
    details       = request.form.get('details', '')

    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("""
        INSERT INTO reports (reporter_id, reported_id, reported_type, reason, details)
        VALUES (%s, %s, %s, %s, %s)
    """, (reporter_id, reported_id, reported_type, reason, details))
    connection.commit()

    # notify admin
    cursor.execute("SELECT id FROM users WHERE role='admin' LIMIT 1")
    admin = cursor.fetchone()
    if admin:
        cursor.execute(
            "INSERT INTO notifications (user_id, type, title, body) VALUES (%s, 'Alert', 'New Report Submitted', %s)",
            (admin['id'], f"A {reported_type} has been reported for: {reason}")
        )
        connection.commit()

    connection.close()
    return jsonify({'message': 'Report submitted'})


@app.route("/api/get_reports", methods=['GET'])
def get_reports():
    connection = get_connection()
    cursor     = connection.cursor()

    cursor.execute("""
        SELECT r.*, u.username AS reporter_name
        FROM reports r
        LEFT JOIN users u ON u.id = r.reporter_id
        ORDER BY r.id DESC
    """)
    reports = cursor.fetchall()
    connection.close()

    return jsonify(reports)


# ===================== SALES REPORTS =====================

@app.route("/api/get_reports", methods=['GET'])
def get_sales_reports():
    period = request.args.get('period', 'week')

    connection = get_connection()
    cursor     = connection.cursor()

    if period == 'today':
        date_filter = "DATE(created_at) = CURDATE()"
        prev_filter = "DATE(created_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)"
    elif period == 'month':
        date_filter = "YEAR(created_at) = YEAR(NOW()) AND MONTH(created_at) = MONTH(NOW())"
        prev_filter = "YEAR(created_at) = YEAR(DATE_SUB(NOW(), INTERVAL 1 MONTH)) AND MONTH(created_at) = MONTH(DATE_SUB(NOW(), INTERVAL 1 MONTH))"
    elif period == 'year':
        date_filter = "YEAR(created_at) = YEAR(NOW())"
        prev_filter = "YEAR(created_at) = YEAR(NOW()) - 1"
    else:  # week
        date_filter = "created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)"
        prev_filter = "created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY) AND created_at < DATE_SUB(NOW(), INTERVAL 7 DAY)"

    cursor.execute(f"SELECT COALESCE(SUM(amount),0) AS rev FROM orders WHERE status='Paid' AND {date_filter}")
    revenue = float(cursor.fetchone()['rev'])

    cursor.execute(f"SELECT COALESCE(SUM(amount),0) AS rev FROM orders WHERE status='Paid' AND {prev_filter}")
    prev_revenue = float(cursor.fetchone()['rev'])

    cursor.execute(f"SELECT COUNT(*) AS cnt FROM orders WHERE {date_filter}")
    orders = cursor.fetchone()['cnt']

    cursor.execute(f"SELECT COUNT(*) AS cnt FROM orders WHERE {prev_filter}")
    prev_orders = cursor.fetchone()['cnt']

    cursor.execute(f"SELECT COUNT(*) AS cnt FROM users WHERE {date_filter}")
    new_users = cursor.fetchone()['cnt']

    cursor.execute(f"SELECT COALESCE(SUM(quantity),0) AS cnt FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE {date_filter.replace('created_at','o.created_at')}")
    products_sold = cursor.fetchone()['cnt']

    cursor.execute(f"SELECT DATE(created_at) AS date, COUNT(*) AS count FROM orders WHERE {date_filter} GROUP BY DATE(created_at) ORDER BY date")
    daily = cursor.fetchall()

    cursor.execute(f"""
        SELECT pd.product_name AS name, SUM(oi.quantity) AS sales
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        JOIN product_details pd ON pd.id = oi.product_id
        WHERE {date_filter.replace('created_at','o.created_at')}
        GROUP BY oi.product_id, pd.product_name
        ORDER BY sales DESC LIMIT 5
    """)
    top_products = cursor.fetchall()
    connection.close()

    def pct_change(curr, prev):
        if prev == 0: return None
        return round(((curr - prev) / prev) * 100)

    return jsonify({
        'revenue':        revenue,
        'orders':         orders,
        'new_users':      new_users,
        'products_sold':  products_sold,
        'revenue_change': pct_change(revenue, prev_revenue),
        'orders_change':  pct_change(orders,  prev_orders),
        'users_change':   None,
        'items_change':   None,
        'daily':          daily,
        'top_products':   top_products,
    })



# ===================== WISHLIST =====================

@app.route("/api/get_wishlist", methods=['GET'])
def get_wishlist():
    user_id = request.args.get('user_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        SELECT w.*, pd.product_name, pd.product_cost, pd.product_photo, pd.category
        FROM wishlist w
        JOIN product_details pd ON pd.id = w.product_id
        WHERE w.user_id = %s ORDER BY w.id DESC
    """, (user_id,))
    items = cursor.fetchall(); connection.close()
    return jsonify(items)

@app.route("/api/toggle_wishlist", methods=['POST'])
def toggle_wishlist():
    user_id = request.form['user_id']; product_id = request.form['product_id']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT id FROM wishlist WHERE user_id=%s AND product_id=%s", (user_id, product_id))
    existing = cursor.fetchone()
    if existing:
        cursor.execute("DELETE FROM wishlist WHERE user_id=%s AND product_id=%s", (user_id, product_id))
        msg = "removed"
    else:
        cursor.execute("INSERT INTO wishlist (user_id, product_id) VALUES (%s, %s)", (user_id, product_id))
        msg = "added"
    connection.commit(); connection.close()
    return jsonify({'message': msg, 'in_wishlist': msg == 'added'})

@app.route("/api/check_wishlist", methods=['GET'])
def check_wishlist():
    user_id = request.args.get('user_id'); product_id = request.args.get('product_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT id FROM wishlist WHERE user_id=%s AND product_id=%s", (user_id, product_id))
    result = cursor.fetchone(); connection.close()
    return jsonify({'in_wishlist': result is not None})


# ===================== ADDRESSES =====================

@app.route("/api/get_addresses", methods=['GET'])
def get_addresses():
    user_id = request.args.get('user_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT * FROM addresses WHERE user_id=%s ORDER BY is_default DESC, id DESC", (user_id,))
    addresses = cursor.fetchall(); connection.close()
    return jsonify(addresses)

@app.route("/api/add_address", methods=['POST'])
def add_address():
    user_id = request.form['user_id']
    label   = request.form.get('label', 'Home')
    street  = request.form.get('street', '')
    area    = request.form.get('area', '')
    city    = request.form.get('city', 'Nairobi')
    is_default = request.form.get('is_default', '0')
    connection = get_connection(); cursor = connection.cursor()
    if is_default == '1':
        cursor.execute("UPDATE addresses SET is_default=0 WHERE user_id=%s", (user_id,))
    cursor.execute(
        "INSERT INTO addresses (user_id, label, street, area, city, is_default) VALUES (%s,%s,%s,%s,%s,%s)",
        (user_id, label, street, area, city, is_default)
    )
    connection.commit(); connection.close()
    return jsonify({'message': 'Address saved'})

@app.route("/api/delete_address", methods=['POST'])
def delete_address():
    address_id = request.form['address_id']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("DELETE FROM addresses WHERE id=%s", (address_id,))
    connection.commit(); connection.close()
    return jsonify({'message': 'Address deleted'})


# ===================== PROMO CODES =====================

@app.route("/api/validate_promo", methods=['POST'])
def validate_promo():
    code    = request.form['code']
    user_id = request.form['user_id']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        SELECT * FROM promo_codes
        WHERE code=%s AND is_active=1
        AND (expires_at IS NULL OR expires_at > NOW())
        AND used_count < max_uses
    """, (code,))
    promo = cursor.fetchone()
    if not promo:
        connection.close()
        return jsonify({'valid': False, 'message': 'Invalid or expired promo code'})
    # check user hasn't used it already
    cursor.execute("SELECT id FROM promo_usage WHERE promo_id=%s AND user_id=%s", (promo['id'], user_id))
    if cursor.fetchone():
        connection.close()
        return jsonify({'valid': False, 'message': 'You have already used this promo code'})
    connection.close()
    return jsonify({'valid': True, 'discount_pct': float(promo['discount_pct']), 'message': f"{promo['discount_pct']}% discount applied!"})

@app.route("/api/create_promo", methods=['POST'])
def create_promo():
    code         = request.form['code']
    discount_pct = request.form.get('discount_pct', 10)
    max_uses     = request.form.get('max_uses', 100)
    expires_at   = request.form.get('expires_at', None)
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO promo_codes (code, discount_pct, max_uses, expires_at) VALUES (%s,%s,%s,%s)",
        (code, discount_pct, max_uses, expires_at)
    )
    connection.commit(); connection.close()
    return jsonify({'message': 'Promo code created'})

@app.route("/api/get_promos", methods=['GET'])
def get_promos():
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT * FROM promo_codes ORDER BY id DESC")
    promos = cursor.fetchall(); connection.close()
    return jsonify(promos)


# ===================== PRODUCT REVIEWS =====================

@app.route("/api/add_product_review", methods=['POST'])
def add_product_review():
    user_id    = request.form['user_id']
    product_id = request.form['product_id']
    order_id   = request.form.get('order_id', None)
    rating     = request.form.get('rating', 5)
    comment    = request.form.get('comment', '')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO product_reviews (user_id, product_id, order_id, rating, comment) VALUES (%s,%s,%s,%s,%s)",
        (user_id, product_id, order_id, rating, comment)
    )
    # update average rating on product
    cursor.execute("""
        UPDATE product_details
        SET avg_rating = (SELECT AVG(rating) FROM product_reviews WHERE product_id=%s)
        WHERE id=%s
    """, (product_id, product_id))
    # notify seller
    cursor.execute("SELECT seller_id FROM product_details WHERE id=%s", (product_id,))
    prod = cursor.fetchone()
    if prod and prod['seller_id']:
        cursor.execute(
            "INSERT INTO notifications (user_id, type, title, body) VALUES (%s,'Review','New Product Review',  %s)",
            (prod['seller_id'], f'You received a {rating}-star review on your product.')
        )
    connection.commit(); connection.close()
    return jsonify({'message': 'Review submitted'})

@app.route("/api/get_product_reviews", methods=['GET'])
def get_product_reviews():
    product_id = request.args.get('product_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        SELECT pr.*, u.username FROM product_reviews pr
        JOIN users u ON u.id = pr.user_id
        WHERE pr.product_id=%s ORDER BY pr.id DESC
    """, (product_id,))
    reviews = cursor.fetchall(); connection.close()
    return jsonify(reviews)


# ===================== SELLER RATINGS =====================

@app.route("/api/rate_seller", methods=['POST'])
def rate_seller():
    seller_id = request.form['seller_id']
    buyer_id  = request.form['buyer_id']
    rating    = request.form.get('rating', 5)
    comment   = request.form.get('comment', '')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        INSERT INTO seller_ratings (seller_id, buyer_id, rating, comment)
        VALUES (%s,%s,%s,%s)
        ON DUPLICATE KEY UPDATE rating=%s, comment=%s
    """, (seller_id, buyer_id, rating, comment, rating, comment))
    connection.commit(); connection.close()
    return jsonify({'message': 'Seller rated'})

@app.route("/api/get_seller_rating", methods=['GET'])
def get_seller_rating():
    seller_id = request.args.get('seller_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        SELECT AVG(rating) AS avg_rating, COUNT(*) AS total
        FROM seller_ratings WHERE seller_id=%s
    """, (seller_id,))
    result = cursor.fetchone(); connection.close()
    return jsonify({'avg_rating': float(result['avg_rating'] or 0), 'total': result['total']})


# ===================== FOLLOWS =====================

@app.route("/api/toggle_follow", methods=['POST'])
def toggle_follow():
    follower_id = request.form['follower_id']
    seller_id   = request.form['seller_id']
    connection  = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT id FROM follows WHERE follower_id=%s AND seller_id=%s", (follower_id, seller_id))
    existing = cursor.fetchone()
    if existing:
        cursor.execute("DELETE FROM follows WHERE follower_id=%s AND seller_id=%s", (follower_id, seller_id))
        msg = "unfollowed"
    else:
        cursor.execute("INSERT INTO follows (follower_id, seller_id) VALUES (%s,%s)", (follower_id, seller_id))
        # notify seller
        cursor.execute("SELECT username FROM users WHERE id=%s", (follower_id,))
        follower = cursor.fetchone()
        if follower:
            cursor.execute(
                "INSERT INTO notifications (user_id, type, title, body) VALUES (%s,'User','New Follower',%s)",
                (seller_id, f"{follower['username']} started following your store.")
            )
        msg = "following"
    connection.commit(); connection.close()
    return jsonify({'message': msg, 'following': msg == 'following'})

@app.route("/api/get_followers", methods=['GET'])
def get_followers():
    seller_id = request.args.get('seller_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        SELECT u.id, u.username, u.email FROM follows f
        JOIN users u ON u.id = f.follower_id
        WHERE f.seller_id=%s
    """, (seller_id,))
    followers = cursor.fetchall(); connection.close()
    return jsonify(followers)

@app.route("/api/check_follow", methods=['GET'])
def check_follow():
    follower_id = request.args.get('follower_id')
    seller_id   = request.args.get('seller_id')
    connection  = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT id FROM follows WHERE follower_id=%s AND seller_id=%s", (follower_id, seller_id))
    result = cursor.fetchone(); connection.close()
    return jsonify({'following': result is not None})


# ===================== REFERRALS =====================

import random, string

def generate_referral_code(username):
    suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=5))
    return f"{username[:4].upper()}{suffix}"

@app.route("/api/get_referral_code", methods=['GET'])
def get_referral_code():
    user_id = request.args.get('user_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT code FROM referrals WHERE user_id=%s", (user_id,))
    result = cursor.fetchone()
    if result:
        connection.close()
        return jsonify({'code': result['code']})
    # generate one
    cursor.execute("SELECT username FROM users WHERE id=%s", (user_id,))
    user = cursor.fetchone()
    code = generate_referral_code(user['username'] if user else "USER")
    cursor.execute("INSERT INTO referrals (user_id, code) VALUES (%s,%s)", (user_id, code))
    connection.commit(); connection.close()
    return jsonify({'code': code})


# ===================== REORDER =====================

@app.route("/api/reorder", methods=['POST'])
def reorder():
    user_id  = request.form['user_id']
    order_id = request.form['order_id']
    connection = get_connection(); cursor = connection.cursor()
    # create new order
    cursor.execute("INSERT INTO orders (user_id, status) VALUES (%s, 'Pending')", (user_id,))
    new_order_id = cursor.lastrowid
    # copy items from old order
    cursor.execute("SELECT * FROM order_items WHERE order_id=%s", (order_id,))
    items = cursor.fetchall()
    for item in items:
        cursor.execute(
            "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (%s,%s,%s,%s)",
            (new_order_id, item['product_id'], item['quantity'], item['price'])
        )
        # reduce stock
        cursor.execute(
            "UPDATE product_details SET stock_qty = GREATEST(0, stock_qty - %s) WHERE id=%s",
            (item['quantity'], item['product_id'])
        )
    # notify buyer
    cursor.execute(
        "INSERT INTO notifications (user_id, type, title, body) VALUES (%s,'Order','Order Reordered',%s)",
        (user_id, f'Your reorder #{new_order_id} has been placed.')
    )
    connection.commit(); connection.close()
    return jsonify({'message': 'Reorder placed', 'order_id': new_order_id})


# ===================== STOCK MANAGEMENT =====================

@app.route("/api/update_stock", methods=['POST'])
def update_stock():
    product_id = request.form['product_id']
    stock_qty  = request.form['stock_qty']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("UPDATE product_details SET stock_qty=%s WHERE id=%s", (stock_qty, product_id))
    connection.commit(); connection.close()
    return jsonify({'message': 'Stock updated'})

@app.route("/api/get_low_stock", methods=['GET'])
def get_low_stock():
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT * FROM product_details WHERE stock_qty <= 5 ORDER BY stock_qty ASC")
    products = cursor.fetchall(); connection.close()
    return jsonify(products)


# ===================== USER SUSPENSION =====================

@app.route("/api/toggle_suspend_user", methods=['POST'])
def toggle_suspend_user():
    user_id = request.form['user_id']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT is_suspended FROM users WHERE id=%s", (user_id,))
    user = cursor.fetchone()
    new_status = 0 if user['is_suspended'] else 1
    cursor.execute("UPDATE users SET is_suspended=%s WHERE id=%s", (new_status, user_id))
    if new_status == 1:
        cursor.execute(
            "INSERT INTO notifications (user_id, type, title, body) VALUES (%s,'Alert','Account Suspended','Your account has been suspended. Contact support for details.')",
            (user_id,)
        )
    connection.commit(); connection.close()
    return jsonify({'message': 'suspended' if new_status else 'unsuspended', 'is_suspended': new_status})


# ===================== BROADCAST NOTIFICATION =====================

@app.route("/api/broadcast_notification", methods=['POST'])
def broadcast_notification():
    title = request.form['title']
    body  = request.form.get('body', '')
    ntype = request.form.get('type', 'Alert')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT id FROM users WHERE is_suspended=0")
    users = cursor.fetchall()
    for user in users:
        cursor.execute(
            "INSERT INTO notifications (user_id, type, title, body) VALUES (%s,%s,%s,%s)",
            (user['id'], ntype, title, body)
        )
    connection.commit(); connection.close()
    return jsonify({'message': f'Broadcast sent to {len(users)} users'})


# ===================== PRODUCT APPROVAL =====================

@app.route("/api/get_pending_products", methods=['GET'])
def get_pending_products():
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        SELECT pd.*, u.username AS seller_name
        FROM product_details pd
        LEFT JOIN users u ON u.id = pd.seller_id
        WHERE pd.is_approved = 0 ORDER BY pd.id DESC
    """)
    products = cursor.fetchall(); connection.close()
    return jsonify(products)

@app.route("/api/approve_product", methods=['POST'])
def approve_product():
    product_id = request.form['product_id']
    approved   = request.form.get('approved', '1')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("UPDATE product_details SET is_approved=%s WHERE id=%s", (approved, product_id))
    cursor.execute("SELECT seller_id, product_name FROM product_details WHERE id=%s", (product_id,))
    prod = cursor.fetchone()
    if prod and prod['seller_id']:
        msg = f"Your product '{prod['product_name']}' has been {'approved' if approved=='1' else 'rejected'}."
        cursor.execute(
            "INSERT INTO notifications (user_id, type, title, body) VALUES (%s,'Order',%s,%s)",
            (prod['seller_id'], 'Product ' + ('Approved' if approved=='1' else 'Rejected'), msg)
        )
    connection.commit(); connection.close()
    return jsonify({'message': 'Product status updated'})


# ===================== ONBOARDING =====================

@app.route("/api/complete_onboarding", methods=['POST'])
def complete_onboarding():
    user_id = request.form['user_id']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("UPDATE users SET onboarding_done=1 WHERE id=%s", (user_id,))
    connection.commit(); connection.close()
    return jsonify({'message': 'Onboarding complete'})


# ===================== SELLER DASHBOARD STATS =====================

@app.route("/api/seller_dashboard", methods=['GET'])
def seller_dashboard():
    seller_id = request.args.get('seller_id')
    connection = get_connection(); cursor = connection.cursor()

    # total products
    cursor.execute("SELECT COUNT(*) AS cnt FROM product_details WHERE seller_id=%s", (seller_id,))
    total_products = cursor.fetchone()['cnt']

    # total orders for seller's products
    cursor.execute("""
        SELECT COUNT(DISTINCT o.id) AS cnt
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        JOIN product_details pd ON pd.id = oi.product_id
        WHERE pd.seller_id=%s
    """, (seller_id,))
    total_orders = cursor.fetchone()['cnt']

    # pending orders
    cursor.execute("""
        SELECT COUNT(DISTINCT o.id) AS cnt
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        JOIN product_details pd ON pd.id = oi.product_id
        WHERE pd.seller_id=%s AND o.status='Pending'
    """, (seller_id,))
    pending_orders = cursor.fetchone()['cnt']

    # total earnings
    cursor.execute("""
        SELECT COALESCE(SUM(oi.price * oi.quantity), 0) AS total
        FROM order_items oi
        JOIN product_details pd ON pd.id = oi.product_id
        JOIN orders o ON o.id = oi.order_id
        WHERE pd.seller_id=%s AND o.status IN ('Paid','Delivered')
    """, (seller_id,))
    total_earnings = float(cursor.fetchone()['total'])

    # avg rating
    cursor.execute("SELECT AVG(rating) AS avg FROM seller_ratings WHERE seller_id=%s", (seller_id,))
    avg_rating = float(cursor.fetchone()['avg'] or 0)

    # followers
    cursor.execute("SELECT COUNT(*) AS cnt FROM follows WHERE seller_id=%s", (seller_id,))
    followers = cursor.fetchone()['cnt']

    # recent orders
    cursor.execute("""
        SELECT DISTINCT o.id, o.status, o.amount, o.created_at
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        JOIN product_details pd ON pd.id = oi.product_id
        WHERE pd.seller_id=%s
        ORDER BY o.id DESC LIMIT 5
    """, (seller_id,))
    recent_orders = cursor.fetchall()

    connection.close()
    return jsonify({
        'total_products': total_products,
        'total_orders':   total_orders,
        'pending_orders': pending_orders,
        'total_earnings': total_earnings,
        'avg_rating':     round(avg_rating, 1),
        'followers':      followers,
        'recent_orders':  recent_orders,
    })


# ===================== SEARCH HISTORY =====================

@app.route("/api/save_search", methods=['POST'])
def save_search():
    user_id = request.form['user_id']
    keyword = request.form['keyword'].strip()
    if not keyword: return jsonify({'message': 'empty'})
    connection = get_connection(); cursor = connection.cursor()
    # keep only last 10 searches per user
    cursor.execute("""
        INSERT INTO search_history (user_id, keyword) VALUES (%s,%s)
        ON DUPLICATE KEY UPDATE searched_at=NOW()
    """, (user_id, keyword))
    # trim to 10
    cursor.execute("""
        DELETE FROM search_history WHERE user_id=%s
        AND id NOT IN (
            SELECT id FROM (
                SELECT id FROM search_history WHERE user_id=%s
                ORDER BY searched_at DESC LIMIT 10
            ) t
        )
    """, (user_id, user_id))
    connection.commit(); connection.close()
    return jsonify({'message': 'saved'})

@app.route("/api/get_search_history", methods=['GET'])
def get_search_history():
    user_id = request.args.get('user_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        SELECT keyword FROM search_history
        WHERE user_id=%s ORDER BY searched_at DESC LIMIT 10
    """, (user_id,))
    history = [r['keyword'] for r in cursor.fetchall()]
    connection.close()
    return jsonify(history)

@app.route("/api/clear_search_history", methods=['POST'])
def clear_search_history():
    user_id = request.form['user_id']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("DELETE FROM search_history WHERE user_id=%s", (user_id,))
    connection.commit(); connection.close()
    return jsonify({'message': 'cleared'})



# ===================== JWT AUTH =====================
import jwt as pyjwt
import datetime
from functools import wraps

JWT_SECRET = "sokoPlus_secret_2026"

def generate_token(user_id, role):
    payload = {
        "user_id": user_id,
        "role":    role,
        "exp":     datetime.datetime.utcnow() + datetime.timedelta(days=30)
    }
    return pyjwt.encode(payload, JWT_SECRET, algorithm="HS256")

def require_token(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get("Authorization", "").replace("Bearer ", "")
        if not token:
            return jsonify({"error": "Token required"}), 401
        try:
            data = pyjwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            request.user_id = data["user_id"]
            request.role    = data["role"]
        except pyjwt.ExpiredSignatureError:
            return jsonify({"error": "Token expired"}), 401
        except Exception:
            return jsonify({"error": "Invalid token"}), 401
        return f(*args, **kwargs)
    return decorated


# ===================== EXPERT PROFILES =====================

@app.route("/api/get_experts", methods=['GET'])
def get_experts():
    specialty = request.args.get('specialty', '')
    county    = request.args.get('county', '')
    connection = get_connection(); cursor = connection.cursor()
    query = """
        SELECT ep.*, u.username, u.email, u.profile_photo
        FROM expert_profiles ep
        JOIN users u ON u.id = ep.user_id
        WHERE ep.is_verified = 1
    """
    params = []
    if specialty:
        query += " AND ep.specialty = %s"; params.append(specialty)
    if county:
        query += " AND ep.county = %s"; params.append(county)
    query += " ORDER BY ep.years_experience DESC"
    cursor.execute(query, params)
    experts = cursor.fetchall(); connection.close()
    return jsonify(experts)

@app.route("/api/get_expert_profile", methods=['GET'])
def get_expert_profile():
    user_id = request.args.get('user_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        SELECT ep.*, u.username, u.email, u.profile_photo
        FROM expert_profiles ep JOIN users u ON u.id = ep.user_id
        WHERE ep.user_id = %s
    """, (user_id,))
    expert = cursor.fetchone(); connection.close()
    return jsonify(expert)

@app.route("/api/create_expert_profile", methods=['POST'])
def create_expert_profile():
    user_id          = request.form['user_id']
    specialty        = request.form['specialty']
    bio              = request.form.get('bio', '')
    license_number   = request.form.get('license_number', '')
    years_experience = request.form.get('years_experience', 0)
    county           = request.form.get('county', '')
    consultation_fee = request.form.get('consultation_fee', 0)
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        INSERT INTO expert_profiles
            (user_id, specialty, bio, license_number, years_experience, county, consultation_fee)
        VALUES (%s,%s,%s,%s,%s,%s,%s)
        ON DUPLICATE KEY UPDATE
            specialty=%s, bio=%s, license_number=%s,
            years_experience=%s, county=%s, consultation_fee=%s
    """, (user_id, specialty, bio, license_number, years_experience, county, consultation_fee,
          specialty, bio, license_number, years_experience, county, consultation_fee))
    # update role to expert
    cursor.execute("UPDATE users SET role='expert' WHERE id=%s", (user_id,))
    connection.commit(); connection.close()
    return jsonify({'message': 'Expert profile created. Awaiting verification.'})

@app.route("/api/verify_expert", methods=['POST'])
def verify_expert():
    expert_id = request.form['expert_id']
    verified  = request.form.get('verified', '1')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("UPDATE expert_profiles SET is_verified=%s WHERE user_id=%s", (verified, expert_id))
    # notify
    msg = "Your expert profile has been verified! You can now answer questions." if verified=='1'           else "Your expert profile was not approved. Contact support."
    cursor.execute(
        "INSERT INTO notifications (user_id, type, title, body) VALUES (%s,'User','Expert Verification',%s)",
        (expert_id, msg)
    )
    connection.commit(); connection.close()
    return jsonify({'message': f'Expert {"verified" if verified=="1" else "rejected"}'})


# ===================== Q&A FORUM =====================

@app.route("/api/get_questions", methods=['GET'])
def get_questions():
    category = request.args.get('category', '')
    status   = request.args.get('status', '')
    connection = get_connection(); cursor = connection.cursor()
    query = """
        SELECT q.*, u.username AS farmer_name, u.profile_photo,
               (SELECT COUNT(*) FROM answers a WHERE a.question_id = q.id) AS answer_count
        FROM questions q JOIN users u ON u.id = q.farmer_id
        WHERE 1=1
    """
    params = []
    if category: query += " AND q.category=%s"; params.append(category)
    if status:   query += " AND q.status=%s";   params.append(status)
    query += " ORDER BY q.id DESC"
    cursor.execute(query, params)
    questions = cursor.fetchall(); connection.close()
    return jsonify(questions)

@app.route("/api/get_question", methods=['GET'])
def get_question():
    question_id = request.args.get('question_id')
    connection = get_connection(); cursor = connection.cursor()
    # increment views
    cursor.execute("UPDATE questions SET views = views + 1 WHERE id=%s", (question_id,))
    cursor.execute("""
        SELECT q.*, u.username AS farmer_name, u.profile_photo
        FROM questions q JOIN users u ON u.id = q.farmer_id
        WHERE q.id=%s
    """, (question_id,))
    question = cursor.fetchone()
    cursor.execute("""
        SELECT a.*, u.username AS expert_name, u.profile_photo,
               ep.specialty, ep.is_verified
        FROM answers a
        JOIN users u ON u.id = a.expert_id
        LEFT JOIN expert_profiles ep ON ep.user_id = a.expert_id
        WHERE a.question_id=%s ORDER BY a.is_accepted DESC, a.upvotes DESC
    """, (question_id,))
    answers = cursor.fetchall()
    connection.commit(); connection.close()
    return jsonify({'question': question, 'answers': answers})

@app.route("/api/post_question", methods=['POST'])
def post_question():
    farmer_id = request.form['farmer_id']
    title     = request.form['title']
    body      = request.form['body']
    category  = request.form.get('category', 'General')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO questions (farmer_id, title, body, category) VALUES (%s,%s,%s,%s)",
        (farmer_id, title, body, category)
    )
    connection.commit()
    qid = cursor.lastrowid
    connection.close()
    return jsonify({'message': 'Question posted', 'question_id': qid})

@app.route("/api/post_answer", methods=['POST'])
def post_answer():
    question_id = request.form['question_id']
    expert_id   = request.form['expert_id']
    body        = request.form['body']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO answers (question_id, expert_id, body) VALUES (%s,%s,%s)",
        (question_id, expert_id, body)
    )
    cursor.execute("UPDATE questions SET status='answered' WHERE id=%s", (question_id,))
    # notify farmer
    cursor.execute("SELECT farmer_id, title FROM questions WHERE id=%s", (question_id,))
    q = cursor.fetchone()
    if q:
        cursor.execute(
            "INSERT INTO notifications (user_id, type, title, body) VALUES (%s,'Review','Your Question Was Answered',%s)",
            (q['farmer_id'], f'An expert answered your question: "{q["title"][:50]}"')
        )
    connection.commit(); connection.close()
    return jsonify({'message': 'Answer posted'})

@app.route("/api/accept_answer", methods=['POST'])
def accept_answer():
    answer_id   = request.form['answer_id']
    question_id = request.form['question_id']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("UPDATE answers SET is_accepted=0 WHERE question_id=%s", (question_id,))
    cursor.execute("UPDATE answers SET is_accepted=1 WHERE id=%s", (answer_id,))
    cursor.execute("UPDATE questions SET status='closed' WHERE id=%s", (question_id,))
    connection.commit(); connection.close()
    return jsonify({'message': 'Answer accepted'})

@app.route("/api/upvote_answer", methods=['POST'])
def upvote_answer():
    user_id   = request.form['user_id']
    answer_id = request.form['answer_id']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT id FROM answer_upvotes WHERE user_id=%s AND answer_id=%s", (user_id, answer_id))
    if cursor.fetchone():
        cursor.execute("DELETE FROM answer_upvotes WHERE user_id=%s AND answer_id=%s", (user_id, answer_id))
        cursor.execute("UPDATE answers SET upvotes = upvotes - 1 WHERE id=%s", (answer_id,))
        msg = "removed"
    else:
        cursor.execute("INSERT INTO answer_upvotes (user_id, answer_id) VALUES (%s,%s)", (user_id, answer_id))
        cursor.execute("UPDATE answers SET upvotes = upvotes + 1 WHERE id=%s", (answer_id,))
        msg = "added"
    connection.commit(); connection.close()
    return jsonify({'message': msg})


# ===================== EXPERT POSTS / TIPS =====================

@app.route("/api/get_expert_posts", methods=['GET'])
def get_expert_posts():
    category  = request.args.get('category', '')
    expert_id = request.args.get('expert_id', '')
    connection = get_connection(); cursor = connection.cursor()
    query = """
        SELECT ep.*, u.username AS expert_name, u.profile_photo,
               epr.specialty, epr.is_verified
        FROM expert_posts ep
        JOIN users u ON u.id = ep.expert_id
        LEFT JOIN expert_profiles epr ON epr.user_id = ep.expert_id
        WHERE 1=1
    """
    params = []
    if category:  query += " AND ep.category=%s";  params.append(category)
    if expert_id: query += " AND ep.expert_id=%s"; params.append(expert_id)
    query += " ORDER BY ep.id DESC"
    cursor.execute(query, params)
    posts = cursor.fetchall(); connection.close()
    return jsonify(posts)

@app.route("/api/post_expert_tip", methods=['POST'])
def post_expert_tip():
    expert_id = request.form['expert_id']
    title     = request.form['title']
    body      = request.form['body']
    category  = request.form.get('category', 'General')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO expert_posts (expert_id, title, body, category) VALUES (%s,%s,%s,%s)",
        (expert_id, title, body, category)
    )
    connection.commit(); connection.close()
    return jsonify({'message': 'Tip posted'})

@app.route("/api/like_post", methods=['POST'])
def like_post():
    user_id = request.form['user_id']
    post_id = request.form['post_id']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT id FROM post_likes WHERE user_id=%s AND post_id=%s", (user_id, post_id))
    if cursor.fetchone():
        cursor.execute("DELETE FROM post_likes WHERE user_id=%s AND post_id=%s", (user_id, post_id))
        cursor.execute("UPDATE expert_posts SET likes = likes - 1 WHERE id=%s", (post_id,))
        msg = "unliked"
    else:
        cursor.execute("INSERT INTO post_likes (user_id, post_id) VALUES (%s,%s)", (user_id, post_id))
        cursor.execute("UPDATE expert_posts SET likes = likes + 1 WHERE id=%s", (post_id,))
        msg = "liked"
    connection.commit(); connection.close()
    return jsonify({'message': msg})


# ===================== CONSULTATIONS =====================

@app.route("/api/request_consultation", methods=['POST'])
def request_consultation():
    farmer_id = request.form['farmer_id']
    expert_id = request.form['expert_id']
    topic     = request.form['topic']
    message   = request.form.get('message', '')
    connection = get_connection(); cursor = connection.cursor()
    # get expert fee
    cursor.execute("SELECT consultation_fee FROM expert_profiles WHERE user_id=%s", (expert_id,))
    ep  = cursor.fetchone()
    fee = float(ep['consultation_fee']) if ep else 0
    cursor.execute(
        "INSERT INTO consultations (farmer_id, expert_id, topic, message, fee) VALUES (%s,%s,%s,%s,%s)",
        (farmer_id, expert_id, topic, message, fee)
    )
    # notify expert
    cursor.execute("SELECT username FROM users WHERE id=%s", (farmer_id,))
    farmer = cursor.fetchone()
    cursor.execute(
        "INSERT INTO notifications (user_id, type, title, body) VALUES (%s,'Order','New Consultation Request',%s)",
        (expert_id, f"{farmer['username']} requested a consultation: {topic[:80]}")
    )
    connection.commit(); connection.close()
    return jsonify({'message': 'Consultation request sent'})

@app.route("/api/get_consultations", methods=['GET'])
def get_consultations():
    user_id = request.args.get('user_id')
    role    = request.args.get('role', 'farmer')
    connection = get_connection(); cursor = connection.cursor()
    if role == 'expert':
        cursor.execute("""
            SELECT c.*, u.username AS farmer_name FROM consultations c
            JOIN users u ON u.id = c.farmer_id WHERE c.expert_id=%s ORDER BY c.id DESC
        """, (user_id,))
    else:
        cursor.execute("""
            SELECT c.*, u.username AS expert_name, ep.specialty FROM consultations c
            JOIN users u ON u.id = c.expert_id
            LEFT JOIN expert_profiles ep ON ep.user_id = c.expert_id
            WHERE c.farmer_id=%s ORDER BY c.id DESC
        """, (user_id,))
    consultations = cursor.fetchall(); connection.close()
    return jsonify(consultations)

@app.route("/api/update_consultation", methods=['POST'])
def update_consultation():
    consultation_id = request.form['consultation_id']
    status          = request.form['status']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("UPDATE consultations SET status=%s WHERE id=%s", (status, consultation_id))
    # notify farmer
    cursor.execute("SELECT farmer_id, topic FROM consultations WHERE id=%s", (consultation_id,))
    c = cursor.fetchone()
    if c:
        cursor.execute(
            "INSERT INTO notifications (user_id, type, title, body) VALUES (%s,'Order','Consultation Update',%s)",
            (c['farmer_id'], f"Your consultation '{c['topic'][:60]}' was {status}.")
        )
    connection.commit(); connection.close()
    return jsonify({'message': f'Consultation {status}'})


# ===================== FARMER GROUPS =====================

@app.route("/api/get_groups", methods=['GET'])
def get_groups():
    county   = request.args.get('county', '')
    category = request.args.get('category', '')
    connection = get_connection(); cursor = connection.cursor()
    query = """
        SELECT fg.*, u.username AS creator_name
        FROM farmer_groups fg JOIN users u ON u.id = fg.creator_id WHERE 1=1
    """
    params = []
    if county:   query += " AND fg.county=%s";   params.append(county)
    if category: query += " AND fg.category=%s"; params.append(category)
    query += " ORDER BY fg.member_count DESC"
    cursor.execute(query, params)
    groups = cursor.fetchall(); connection.close()
    return jsonify(groups)

@app.route("/api/create_group", methods=['POST'])
def create_group():
    creator_id  = request.form['creator_id']
    name        = request.form['name']
    description = request.form.get('description', '')
    county      = request.form.get('county', '')
    category    = request.form.get('category', 'General')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO farmer_groups (name, description, county, category, creator_id) VALUES (%s,%s,%s,%s,%s)",
        (name, description, county, category, creator_id)
    )
    group_id = cursor.lastrowid
    cursor.execute("INSERT INTO group_members (group_id, user_id, role) VALUES (%s,%s,'admin')", (group_id, creator_id))
    connection.commit(); connection.close()
    return jsonify({'message': 'Group created', 'group_id': group_id})

@app.route("/api/join_group", methods=['POST'])
def join_group():
    group_id = request.form['group_id']
    user_id  = request.form['user_id']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT id FROM group_members WHERE group_id=%s AND user_id=%s", (group_id, user_id))
    if cursor.fetchone():
        cursor.execute("DELETE FROM group_members WHERE group_id=%s AND user_id=%s", (group_id, user_id))
        cursor.execute("UPDATE farmer_groups SET member_count = member_count - 1 WHERE id=%s", (group_id,))
        msg = "left"
    else:
        cursor.execute("INSERT INTO group_members (group_id, user_id) VALUES (%s,%s)", (group_id, user_id))
        cursor.execute("UPDATE farmer_groups SET member_count = member_count + 1 WHERE id=%s", (group_id,))
        msg = "joined"
    connection.commit(); connection.close()
    return jsonify({'message': msg})

@app.route("/api/get_group_posts", methods=['GET'])
def get_group_posts():
    group_id = request.args.get('group_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        SELECT gp.*, u.username FROM group_posts gp
        JOIN users u ON u.id = gp.user_id
        WHERE gp.group_id=%s ORDER BY gp.id DESC
    """, (group_id,))
    posts = cursor.fetchall(); connection.close()
    return jsonify(posts)

@app.route("/api/post_to_group", methods=['POST'])
def post_to_group():
    group_id = request.form['group_id']
    user_id  = request.form['user_id']
    message  = request.form['message']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("INSERT INTO group_posts (group_id, user_id, message) VALUES (%s,%s,%s)", (group_id, user_id, message))
    connection.commit(); connection.close()
    return jsonify({'message': 'Posted'})


# ===================== FARM JOURNAL =====================

@app.route("/api/get_journal", methods=['GET'])
def get_journal():
    user_id = request.args.get('user_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT * FROM farm_journal WHERE user_id=%s ORDER BY id DESC", (user_id,))
    entries = cursor.fetchall(); connection.close()
    return jsonify(entries)

@app.route("/api/add_journal_entry", methods=['POST'])
def add_journal_entry():
    user_id    = request.form['user_id']
    title      = request.form.get('title', '')
    activity   = request.form['activity']
    category   = request.form.get('category', 'General')
    field_name = request.form.get('field_name', '')
    weather    = request.form.get('weather', '')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO farm_journal (user_id, title, activity, category, field_name, weather) VALUES (%s,%s,%s,%s,%s,%s)",
        (user_id, title, activity, category, field_name, weather)
    )
    connection.commit(); connection.close()
    return jsonify({'message': 'Journal entry saved'})

@app.route("/api/delete_journal_entry", methods=['POST'])
def delete_journal_entry():
    entry_id = request.form['entry_id']
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("DELETE FROM farm_journal WHERE id=%s", (entry_id,))
    connection.commit(); connection.close()
    return jsonify({'message': 'Entry deleted'})


# ===================== LIVESTOCK =====================

@app.route("/api/get_livestock", methods=['GET'])
def get_livestock():
    user_id = request.args.get('user_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT * FROM livestock WHERE user_id=%s ORDER BY animal_type, name", (user_id,))
    animals = cursor.fetchall(); connection.close()
    return jsonify(animals)

@app.route("/api/add_livestock", methods=['POST'])
def add_livestock():
    user_id     = request.form['user_id']
    animal_type = request.form['animal_type']
    name        = request.form.get('name', '')
    tag_number  = request.form.get('tag_number', '')
    breed       = request.form.get('breed', '')
    dob         = request.form.get('dob', None)
    weight_kg   = request.form.get('weight_kg', None)
    notes       = request.form.get('notes', '')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO livestock (user_id, animal_type, name, tag_number, breed, dob, weight_kg, notes) VALUES (%s,%s,%s,%s,%s,%s,%s,%s)",
        (user_id, animal_type, name, tag_number, breed, dob, weight_kg, notes)
    )
    connection.commit(); connection.close()
    return jsonify({'message': 'Livestock added'})

@app.route("/api/get_livestock_records", methods=['GET'])
def get_livestock_records():
    livestock_id = request.args.get('livestock_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT * FROM livestock_records WHERE livestock_id=%s ORDER BY record_date DESC", (livestock_id,))
    records = cursor.fetchall(); connection.close()
    return jsonify(records)

@app.route("/api/add_livestock_record", methods=['POST'])
def add_livestock_record():
    livestock_id    = request.form['livestock_id']
    record_type     = request.form.get('record_type', 'other')
    description     = request.form.get('description', '')
    administered_by = request.form.get('administered_by', '')
    record_date     = request.form.get('record_date', None)
    next_due        = request.form.get('next_due', None)
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO livestock_records (livestock_id, record_type, description, administered_by, record_date, next_due) VALUES (%s,%s,%s,%s,%s,%s)",
        (livestock_id, record_type, description, administered_by, record_date, next_due)
    )
    connection.commit(); connection.close()
    return jsonify({'message': 'Record added'})


# ===================== CROP CALENDAR =====================

@app.route("/api/get_crop_calendar", methods=['GET'])
def get_crop_calendar():
    crop = request.args.get('crop', '')
    connection = get_connection(); cursor = connection.cursor()
    if crop:
        cursor.execute("SELECT * FROM crop_calendar WHERE crop_name LIKE %s", (f'%{crop}%',))
    else:
        cursor.execute("SELECT * FROM crop_calendar ORDER BY crop_name")
    crops = cursor.fetchall(); connection.close()
    return jsonify(crops)


# ===================== MARKET PRICES =====================

@app.route("/api/get_market_prices", methods=['GET'])
def get_market_prices():
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT * FROM market_prices ORDER BY product_name")
    prices = cursor.fetchall(); connection.close()
    return jsonify(prices)

@app.route("/api/update_market_price", methods=['POST'])
def update_market_price():
    product_name = request.form['product_name']
    wholesale    = request.form['wholesale']
    retail       = request.form['retail']
    market       = request.form.get('market', 'Nairobi')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        INSERT INTO market_prices (product_name, wholesale, retail, market)
        VALUES (%s,%s,%s,%s)
        ON DUPLICATE KEY UPDATE wholesale=%s, retail=%s, market=%s
    """, (product_name, wholesale, retail, market, wholesale, retail, market))
    connection.commit(); connection.close()
    return jsonify({'message': 'Price updated'})


# ===================== INPUT SHOP =====================

@app.route("/api/get_inputs", methods=['GET'])
def get_inputs():
    category = request.args.get('category', '')
    connection = get_connection(); cursor = connection.cursor()
    query = """
        SELECT i.*, u.username AS seller_name
        FROM inputs i JOIN users u ON u.id = i.seller_id
        WHERE i.is_approved=1
    """
    params = []
    if category: query += " AND i.category=%s"; params.append(category)
    query += " ORDER BY i.id DESC"
    cursor.execute(query, params)
    inputs = cursor.fetchall(); connection.close()
    return jsonify(inputs)

@app.route("/api/add_input", methods=['POST'])
def add_input():
    seller_id   = request.form['seller_id']
    name        = request.form['name']
    description = request.form.get('description', '')
    price       = request.form['price']
    unit        = request.form.get('unit', 'kg')
    category    = request.form.get('category', 'other')
    stock_qty   = request.form.get('stock_qty', 0)
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO inputs (seller_id, name, description, price, unit, category, stock_qty) VALUES (%s,%s,%s,%s,%s,%s,%s)",
        (seller_id, name, description, price, unit, category, stock_qty)
    )
    connection.commit(); connection.close()
    return jsonify({'message': 'Input listed. Awaiting approval.'})


# ===================== TRANSPORT MARKETPLACE =====================

@app.route("/api/get_transport_requests", methods=['GET'])
def get_transport_requests():
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        SELECT tr.*, u.username AS farmer_name,
               (SELECT COUNT(*) FROM transport_bids tb WHERE tb.request_id=tr.id) AS bid_count
        FROM transport_requests tr JOIN users u ON u.id=tr.farmer_id
        WHERE tr.status='open' ORDER BY tr.id DESC
    """)
    requests = cursor.fetchall(); connection.close()
    return jsonify(requests)

@app.route("/api/post_transport_request", methods=['POST'])
def post_transport_request():
    farmer_id   = request.form['farmer_id']
    pickup      = request.form['pickup']
    destination = request.form['destination']
    cargo       = request.form['cargo']
    weight_kg   = request.form.get('weight_kg', None)
    pickup_date = request.form.get('pickup_date', None)
    budget      = request.form.get('budget', None)
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO transport_requests (farmer_id, pickup, destination, cargo, weight_kg, pickup_date, budget) VALUES (%s,%s,%s,%s,%s,%s,%s)",
        (farmer_id, pickup, destination, cargo, weight_kg, pickup_date, budget)
    )
    connection.commit(); connection.close()
    return jsonify({'message': 'Transport request posted'})

@app.route("/api/bid_transport", methods=['POST'])
def bid_transport():
    request_id = request.form['request_id']
    driver_id  = request.form['driver_id']
    amount     = request.form['amount']
    message    = request.form.get('message', '')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO transport_bids (request_id, driver_id, amount, message) VALUES (%s,%s,%s,%s)",
        (request_id, driver_id, amount, message)
    )
    # notify farmer
    cursor.execute("SELECT farmer_id, cargo FROM transport_requests WHERE id=%s", (request_id,))
    tr = cursor.fetchone()
    if tr:
        cursor.execute(
            "INSERT INTO notifications (user_id, type, title, body) VALUES (%s,'Order','New Transport Bid',%s)",
            (tr['farmer_id'], f'A driver bid KES {amount} for your {tr["cargo"]} transport.')
        )
    connection.commit(); connection.close()
    return jsonify({'message': 'Bid submitted'})

@app.route("/api/get_transport_bids", methods=['GET'])
def get_transport_bids():
    request_id = request.args.get('request_id')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        SELECT tb.*, u.username AS driver_name, u.phone AS driver_phone
        FROM transport_bids tb JOIN users u ON u.id=tb.driver_id
        WHERE tb.request_id=%s ORDER BY tb.amount ASC
    """, (request_id,))
    bids = cursor.fetchall(); connection.close()
    return jsonify(bids)


# ===================== SEASONAL ALERTS =====================

@app.route("/api/get_seasonal_alerts", methods=['GET'])
def get_seasonal_alerts():
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("""
        SELECT sa.*, u.username AS admin_name
        FROM seasonal_alerts sa JOIN users u ON u.id=sa.admin_id
        ORDER BY sa.id DESC LIMIT 20
    """)
    alerts = cursor.fetchall(); connection.close()
    return jsonify(alerts)

@app.route("/api/post_seasonal_alert", methods=['POST'])
def post_seasonal_alert():
    admin_id  = request.form['admin_id']
    title     = request.form['title']
    body      = request.form['body']
    county    = request.form.get('county', 'All')
    severity  = request.form.get('severity', 'info')
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute(
        "INSERT INTO seasonal_alerts (admin_id, title, body, county, severity) VALUES (%s,%s,%s,%s,%s)",
        (admin_id, title, body, county, severity)
    )
    # broadcast as notification
    cursor.execute("SELECT id FROM users WHERE is_suspended=0")
    users = cursor.fetchall()
    for user in users:
        cursor.execute(
            "INSERT INTO notifications (user_id, type, title, body) VALUES (%s,'Alert',%s,%s)",
            (user['id'], f"🌾 {title}", body)
        )
    connection.commit(); connection.close()
    return jsonify({'message': f'Alert sent to {len(users)} users'})


# ===================== PROFIT CALCULATOR =====================

@app.route("/api/calculate_profit", methods=['POST'])
def calculate_profit():
    crop         = request.form['crop']
    area_acres   = float(request.form.get('area_acres', 1))
    seed_cost    = float(request.form.get('seed_cost', 0))
    fertilizer   = float(request.form.get('fertilizer_cost', 0))
    pesticide    = float(request.form.get('pesticide_cost', 0))
    labour       = float(request.form.get('labour_cost', 0))
    other        = float(request.form.get('other_cost', 0))
    yield_kg     = float(request.form.get('yield_kg', 0))

    total_cost   = seed_cost + fertilizer + pesticide + labour + other

    # get current market price
    connection = get_connection(); cursor = connection.cursor()
    cursor.execute("SELECT retail FROM market_prices WHERE product_name LIKE %s LIMIT 1", (f'%{crop}%',))
    price_row = cursor.fetchone()
    connection.close()

    price_per_kg  = float(price_row['retail']) if price_row else 0
    gross_revenue = yield_kg * price_per_kg
    net_profit    = gross_revenue - total_cost
    roi           = round((net_profit / total_cost * 100), 1) if total_cost > 0 else 0

    return jsonify({
        'total_cost':    total_cost,
        'gross_revenue': gross_revenue,
        'net_profit':    net_profit,
        'roi_percent':   roi,
        'price_per_kg':  price_per_kg,
        'break_even_kg': round(total_cost / price_per_kg, 1) if price_per_kg > 0 else 0
    })
# ==========================CAROUSEL=======================
    @app.route('/upload_image', methods=['POST'])
    def upload_image():
                    if 'file' not in request.files:
                        return jsonify({"error": "No file"}), 400
                    
                    file = request.files['file']
                    if file.filename == '':
                        return jsonify({"error": "No filename"}), 400

                    filename = secure_filename(file.filename)
                    file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
    
    return jsonify({"filename": filename}), 200

# ===================== RUN =====================

app.run(debug=True)