module.exports = {
    apps: [{
        name: 'mira-frontend',
        script: 'node_modules/next/dist/bin/next',
        args: 'start',
        instances: 'max', // Use all cores for Cluster Mode
        exec_mode: 'cluster', // Enable Cluster Mode for zero-downtime reload
        env: {
            NODE_ENV: 'production',
            PORT: 3000,
        },
        // Graceful shutdown settings
        kill_timeout: 5000,
        wait_ready: true,
        listen_timeout: 10000,
        // Auto-restart on crash
        autorestart: true,
        max_restarts: 10,
        min_uptime: '10s',
    }]
};
