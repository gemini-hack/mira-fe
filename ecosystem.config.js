module.exports = {
    apps: [{
        name: 'mira-frontend',
        script: 'node_modules/next/dist/bin/next',
        args: 'start',
        instances: 1,
        exec_mode: 'fork',
        env: {
            NODE_ENV: 'production',
            PORT: 3000,
        },
        // Graceful shutdown settings
        kill_timeout: 5000,
        // Auto-restart on crash
        autorestart: true,
        max_restarts: 10,
        min_uptime: '10s',
    }]
};