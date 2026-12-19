module.exports = {
  apps: [
    {
      name: 'melody-discord-bot',
      script: 'dist/index.js',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      node_args: '--max-old-space-size=384',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
