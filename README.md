🍔 Crunchy Point – Smart Food Feedback System

A web-based feedback management system designed for fast-food vendors to collect customer reviews, understand customer satisfaction, and improve their food and services.

🔗 Live Application: "Crunchy Point" (https://crunchy-point.vercel.app/)

📌 About the Project

Crunchy Point is a smart feedback platform developed to help small fast-food businesses collect and manage customer feedback digitally.

Customers can submit ratings and suggestions through a simple feedback interface. The collected feedback is organized and presented through a dedicated admin dashboard, allowing the business owner to understand customer experiences and identify areas for improvement.

The goal is to make customer feedback collection simple, accessible, and useful for small food businesses.

✨ Key Features

👨‍🍳 Customer Feedback

- Simple and user-friendly feedback interface.
- Food item selection.
- Star-based rating system.
- Separate ratings for different service aspects.
- Customer suggestions and improvement feedback.
- QR-code-friendly feedback experience.

🔐 Admin Authentication

- Dedicated admin registration and login.
- Protected admin access.
- Setup-key-based initial admin registration.
- Password hashing for improved security.
- Session-based admin authentication.

📊 Admin Dashboard

- Centralized feedback management.
- Overall feedback statistics.
- Customer satisfaction analysis.
- Rating visualizations and charts.
- Food and service quality insights.
- Customer suggestions overview.
- Feedback analysis over time.

🛠️ Tech Stack

Technology| Purpose
HTML5| Frontend structure
CSS3| Styling and responsive UI
JavaScript| Frontend interactions
Python| Backend programming
FastAPI| Backend framework and APIs
PostgreSQL| Database
Vercel| Application deployment
Git & GitHub| Version control

📸 Screenshots

Customer Feedback Interface

"Customer Feedback Interface" (docs/images/customer-feedback.png)

Admin Dashboard

"Admin Dashboard" (docs/images/admin-dashboard.png)

📂 Project Structure

Crunchy-Point/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   ├── index.html
│   ├── feedback.html
│   ├── ...
│   └── admin/
│
├── pyproject.toml
├── .gitignore
└── README.md

⚙️ Local Setup

1. Clone the Repository

git clone https://github.com/karansharma6369-cell/Crunchy-point.git

2. Navigate to the Project

cd Crunchy-point

3. Create a Virtual Environment

python -m venv venv

Activate it on Windows:

venv\Scripts\activate

4. Install Dependencies

pip install -r backend/requirements.txt

5. Configure Environment Variables

Create a ".env" file and configure the required environment variables:

DATABASE_URL=your_database_url
ADMIN_SETUP_KEY=your_admin_setup_key
ADMIN_SESSION_SECRET=your_session_secret

Use your own secure values. Never upload secret keys or database credentials to GitHub.

6. Run the Application

uvicorn backend.main:app --reload

Open your local application in the browser using the address shown by the development server.

🎯 Project Objective

The main objective of Crunchy Point is to help small food vendors understand their customers better through digital feedback collection and meaningful insights.

Instead of relying only on verbal reviews, businesses can collect structured feedback and use it to identify opportunities for improving food quality, service, and customer satisfaction.

👨‍💻 Developer

Karan Sharma

Developed as a practical project focused on solving a real-world problem using web development and backend technologies.

---

⭐ If you find this project interesting, feel free to explore the live application!
