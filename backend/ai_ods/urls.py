from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import HttpResponse

def home(request):
    html_content = """
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>AI-ODS | Backend Terminal</title>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Orbitron:wght@500;700;900&display=swap" rel="stylesheet">
        <style>
            :root {
                --bg: #030407;
                --primary: #1558C9;
                --accent: #D4FF24;
                --text: #E8ECF1;
                --muted: #8A93A6;
                --glass: rgba(3, 4, 7, 0.65);
            }
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
                background-color: var(--bg);
                color: var(--text);
                font-family: 'JetBrains Mono', monospace;
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
                position: relative;
            }
            /* Grid Background */
            body::before {
                content: '';
                position: absolute;
                inset: 0;
                background-image: 
                    linear-gradient(rgba(21, 88, 201, 0.05) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(21, 88, 201, 0.05) 1px, transparent 1px);
                background-size: 40px 40px;
                z-index: -1;
            }
            /* Scanline Effect */
            body::after {
                content: '';
                position: absolute;
                top: 0; left: 0; right: 0;
                height: 2px;
                background: var(--accent);
                box-shadow: 0 0 15px var(--accent);
                animation: scan 4s linear infinite;
                opacity: 0.3;
                z-index: 0;
            }
            @keyframes scan {
                0% { transform: translateY(-100vh); }
                100% { transform: translateY(100vh); }
            }
            .container {
                width: 100%;
                max-width: 800px;
                padding: 20px;
                z-index: 1;
            }
            .glass-card {
                background: var(--glass);
                backdrop-filter: blur(16px) saturate(180%);
                -webkit-backdrop-filter: blur(16px) saturate(180%);
                border: 1px solid rgba(21, 88, 201, 0.3);
                border-radius: 16px;
                padding: 40px;
                box-shadow: 0 20px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05);
                position: relative;
                overflow: hidden;
            }
            .glass-card::before {
                content: '[ SYSTEM ROOT ]';
                position: absolute;
                top: 15px; right: 20px;
                font-size: 10px;
                color: var(--muted);
                letter-spacing: 2px;
            }
            .header {
                display: flex;
                align-items: center;
                gap: 15px;
                margin-bottom: 30px;
                padding-bottom: 20px;
                border-bottom: 1px solid rgba(21, 88, 201, 0.2);
            }
            .logo {
                font-family: 'Orbitron', sans-serif;
                font-size: 28px;
                font-weight: 900;
                color: var(--text);
                letter-spacing: 2px;
            }
            .logo span { color: var(--accent); }
            .status-badge {
                display: flex;
                align-items: center;
                gap: 8px;
                background: rgba(212, 255, 36, 0.1);
                border: 1px solid rgba(212, 255, 36, 0.3);
                padding: 6px 12px;
                border-radius: 20px;
                font-size: 12px;
                color: var(--accent);
                margin-left: auto;
            }
            .pulse {
                width: 8px; height: 8px;
                background: var(--accent);
                border-radius: 50%;
                animation: pulse 1.5s infinite;
            }
            @keyframes pulse {
                0%, 100% { box-shadow: 0 0 0 0 rgba(212, 255, 36, 0.7); }
                50% { box-shadow: 0 0 0 8px rgba(212, 255, 36, 0); }
            }
            .welcome {
                font-family: 'Orbitron', sans-serif;
                font-size: 22px;
                font-weight: 700;
                margin-bottom: 10px;
            }
            .welcome span { color: var(--primary); }
            .subtitle {
                color: var(--muted);
                font-size: 13px;
                margin-bottom: 30px;
                line-height: 1.6;
            }
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 15px;
                margin-bottom: 30px;
            }
            .stat-box {
                background: rgba(21, 88, 201, 0.05);
                border: 1px solid rgba(21, 88, 201, 0.2);
                border-radius: 8px;
                padding: 15px;
                transition: all 0.3s ease;
            }
            .stat-box:hover {
                border-color: var(--accent);
                background: rgba(212, 255, 36, 0.05);
                transform: translateY(-2px);
            }
            .stat-label {
                font-size: 10px;
                color: var(--muted);
                text-transform: uppercase;
                letter-spacing: 1px;
                margin-bottom: 5px;
            }
            .stat-value {
                font-size: 16px;
                font-weight: 700;
                color: var(--text);
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .stat-value .dot {
                width: 6px; height: 6px;
                background: #00FF9C;
                border-radius: 50%;
            }
            .stat-value .dot.blue { background: var(--primary); }
            .stat-value .dot.acid { background: var(--accent); }
            
            .actions {
                display: flex;
                gap: 15px;
                flex-wrap: wrap;
            }
            .btn {
                flex: 1;
                min-width: 150px;
                padding: 12px 20px;
                border-radius: 8px;
                text-decoration: none;
                text-align: center;
                font-size: 13px;
                font-weight: 700;
                letter-spacing: 1px;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
            }
            .btn-primary {
                background: var(--accent);
                color: var(--bg);
                border: 1px solid var(--accent);
            }
            .btn-primary:hover {
                box-shadow: 0 0 20px rgba(212, 255, 36, 0.4);
                transform: translateY(-2px);
            }
            .btn-secondary {
                background: transparent;
                color: var(--text);
                border: 1px solid rgba(21, 88, 201, 0.4);
            }
            .btn-secondary:hover {
                border-color: var(--primary);
                background: rgba(21, 88, 201, 0.1);
            }
            .terminal-log {
                margin-top: 30px;
                background: rgba(0,0,0,0.4);
                border-radius: 8px;
                padding: 15px;
                font-size: 11px;
                color: var(--muted);
                border-left: 2px solid var(--primary);
            }
            .terminal-log p { margin-bottom: 5px; }
            .terminal-log .time { color: var(--primary); margin-right: 10px; }
            .terminal-log .success { color: #00FF9C; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="glass-card">
                <div class="header">
                    <div class="logo">AI-<span>ODS</span></div>
                    <div class="status-badge">
                        <div class="pulse"></div>
                        SYSTEM ONLINE
                    </div>
                </div>

                <h1 class="welcome">Welcome to the <span>Neural Core</span></h1>
                <p class="subtitle">
                    &gt; Backend API initialized successfully. Object detection engine is armed and ready.<br>
                    &gt; Waiting for frontend requests on port 5173...
                </p>

                <div class="stats-grid">
                    <div class="stat-box">
                        <div class="stat-label">Database</div>
                        <div class="stat-value"><span class="dot"></span> MSSQL Connected</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">AI Engine</div>
                        <div class="stat-value"><span class="dot acid"></span> YOLOv8 Ready</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">API Status</div>
                        <div class="stat-value"><span class="dot"></span> 200 OK</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Uptime</div>
                        <div class="stat-value"><span class="dot blue"></span> Active</div>
                    </div>
                </div>

                <div class="actions">
                    <a href="/admin/" class="btn btn-primary">⚡ OPEN ADMIN PANEL</a>
                    <a href="/api/users/login/" class="btn btn-secondary">🔐 TEST API</a>
                </div>

                <div class="terminal-log">
                    <p><span class="time">[19:42:01]</span> <span class="success">✓</span> Django 5.0 core loaded.</p>
                    <p><span class="time">[19:42:02]</span> <span class="success">✓</span> Database connection established (ai_ods).</p>
                    <p><span class="time">[19:42:03]</span> <span class="success">✓</span> YOLOv8n weights loaded into memory.</p>
                    <p><span class="time">[19:42:04]</span> <span class="success">✓</span> CORS policy configured for localhost:5173.</p>
                </div>
            </div>
        </div>
    </body>
    </html>
    """
    return HttpResponse(html_content)

urlpatterns = [
    path("", home),
    path("admin/", admin.site.urls),
    path("api/users/", include("users.urls")),
    path("api/detection/", include("detection.urls")),
    path("api/history/", include("history.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
