module.exports = {
    apps: [{
        name: 'mira-frontend',
        script: 'node_modules/next/dist/bin/next',
        args: 'start',
        cwd: '/home/brunosteel270/mira-fe',
        env: {
            NODE_ENV: 'production',
            PORT: 3000
        }
    }]
}