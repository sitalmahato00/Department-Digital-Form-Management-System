<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Department Digital Form Management System</title>
    <style>
        body { margin: 0; font-family: system-ui, Arial, sans-serif; background: #f7fafc; color: #1a202c; }
        .page { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 2rem; }
        .card { max-width: 720px; width: 100%; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 24px 80px rgba(15, 23, 42, 0.08); padding: 2rem; }
        h1 { margin: 0 0 1rem; font-size: 2rem; }
        p { margin: 0.75rem 0; line-height: 1.6; color: #4a5568; }
        a { color: #3182ce; text-decoration: none; }
        .links { margin-top: 1.5rem; display: flex; flex-wrap: wrap; gap: 1rem; }
        .badge { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem; border-radius: 9999px; background: #ebf8ff; color: #2c5282; border: 1px solid #bee3f8; }
    </style>
</head>
<body>
    <div class="page">
        <div class="card">
            <h1>Department Digital Form Management System</h1>
            <p>The application has been deployed successfully.</p>
            <p>If you want to use the web interface, build the frontend and configure the Laravel app to serve the SPA from the public directory.</p>
            <div class="links">
                <span class="badge">Backend URL: <strong>{{ config('app.url') }}</strong></span>
                <span class="badge">API root: <strong>{{ url('api/v1') }}</strong></span>
            </div>
            <p>To enable the React frontend, add a production build into <code>public/build</code> and update the root route to serve the SPA.</p>
        </div>
    </div>
</body>
</html>
